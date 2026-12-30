import {test} from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import {createHash,generateKeyPairSync} from 'node:crypto'
import {WaffoPancake} from '@waffo/pancake-ts'
import {generateKeyPair,SignJWT} from 'jose'
import {payment} from './payment.mjs'
import {verify,client} from './account.mjs'
import {site,prices} from './catalog.mjs'

test('Google signature, audience, issuer, expiry, challenge and stable subject',async()=>{
 const {publicKey,privateKey}=await generateKeyPair('RS256')
 async function check(extra={}){
   const iat=Math.floor(Date.now()/1000)
   const jwt=await new SignJWT({sub:'123',iat,exp:iat+300,iss:'https://accounts.google.com',aud:client,nonce:'one',...extra})
    .setProtectedHeader({alg:'RS256'}).sign(privateKey)
   return verify(jwt,'one',publicKey)
 }
 const a=await check()
 assert.equal(a.owner,(await check({email:'other@example.org'})).owner)
 assert.notEqual(a.owner,(await check({sub:'456'})).owner)
 for(const bad of [{aud:'other'},{iss:'other'},{exp:1},{nonce:'other'},{azp:'other'}])await assert.rejects(check(bad))
})
test('guest, checkout gate, order isolation, cross-device recovery, refunds and logout',async()=>{
 const sql=new DatabaseSync(':memory:')
 sql.exec(readFileSync(new URL('./schema.sql',import.meta.url),'utf8'))
 const db={prepare(q){const s=sql.prepare(q);return {bind(...a){return {first:()=>s.get(...a),all:()=>({results:s.all(...a)}),run:()=>({meta:s.run(...a)})}}}}}
 const origin='https://'+site,sku=Object.keys(prices)[0],scope=site+'|prod|store'
 const env={DB:db,WAFFO_PRIVATE_KEY:'test',WAFFO_CHECKOUT:JSON.stringify({origin,mode:'prod',store:'store',merchant:'m',webhookVerified:true,open:true,products:{[sku]:'PROD_example'}})}
 const request=(route,cookie='',body,from=origin)=>payment(new Request(origin+'/api/pay/'+route,{headers:{origin:from,cookie,'Content-Type':'application/json'},method:body?'POST':'GET',body:JSON.stringify(body)}),env)
 const plan=async c=>(await request('plan',c)).json()
 for (const route of ['nested/plan','extra/status','unknown/checkout','extra/webhook']) {
   const miss=await request(route)
   assert.equal(miss.status,404)
   assert.equal(miss.headers.get('Cache-Control'),'private, no-store')
 }
 const guest=await plan()
 assert.equal(guest.ready,true)
 assert.equal(guest.account,null)
 const page=await request('account?sku='+sku)
 assert.equal(page.status,200)
 assert.equal(page.headers.get('Cache-Control'),'private, no-store')
 const privacy=await request('privacy')
 assert.equal(privacy.status,200)
 assert.equal(privacy.headers.get('Cache-Control'),'private, no-store')
 assert.match(await page.text(),/google.accounts.id.initialize/)
 assert.equal((await request('checkout','',{sku})).status,401)
 assert.equal((await request('login',page.headers.get('set-cookie').split(';')[0],{credential:'invalid'})).status,401)
 assert.equal((await request('login','',{},'https://example.net')).status,403)
 const session=(char,owner,age=3600000)=>{
   const token=char.repeat(64)
   sql.prepare('INSERT INTO purchase_sessions VALUES(?,?,?,?,?,?)').run(createHash('sha256').update(token).digest('hex'),owner,'masked',char,Date.now()+age,char)
   return '__Host-purchase='+token
 }
 const a=session('a','user1'),b=session('b','user1'),c=session('c','user2'),expired=session('d','user1',-1)
 assert.equal((await request('checkout',a,{sku,confirmation:'c'})).status,409)
 assert.equal((await request('checkout',expired,{sku})).status,401)
 assert.equal(sql.prepare('SELECT count(*) AS n FROM waffo_intents').get().n,0)
 sql.prepare('INSERT INTO waffo_intents VALUES(?,?,?,?,?,?,?,?)').run('ref',scope,'user1',sku,'p',100,1,null)
 const entry=kind=>sql.prepare('INSERT INTO waffo_entries VALUES(?,?,?,?,?,?,?)').run(scope,kind,'ev','ref','p',1,Date.now()+500000)
 assert.equal((await plan(a)).active,false)
 entry('order.completed')
 for(const who of [a,b])assert.equal((await plan(who)).active,true)
 for(const who of [c,expired,''])assert.equal((await plan(who)).active,false)
 assert.equal((await request('logout',a,{})).status,200)
 assert.equal((await plan(a)).account,null)
 assert.equal((await plan(b)).active,true)
 entry('refund.succeeded')
 assert.equal((await plan(b)).active,false)
})

test('only a verified first provider handoff counts; measurement cannot grant access',async t=>{
 const sql=new DatabaseSync(':memory:')
 t.after(()=>sql.close())
 const install=file=>sql.exec(readFileSync(new URL(file,import.meta.url),'utf8'))
 install('./schema.sql')
 const db={prepare(q){const s=sql.prepare(q);return {bind(...a){return {first:()=>s.get(...a),all:()=>({results:s.all(...a)}),run:()=>({meta:s.run(...a)})}}}}}
 const origin='https://'+site, sku='couples', confirmation='test-only', target='https://checkout.waffo.ai/checkout?session=synthetic#token=mock%2Bvalue'
 const options={merchantId:'MER_'+'x'.repeat(22),environment:'prod',
   privateKey:generateKeyPairSync('rsa',{modulusLength:2048,privateKeyEncoding:{type:'pkcs8',format:'pem'}}).privateKey}
 const env={DB:db,WAFFO_PRIVATE_KEY:options.privateKey,WAFFO_CHECKOUT:JSON.stringify({origin,mode:'prod',store:'store',
   merchant:options.merchantId,webhookVerified:true,open:true,products:{couples:'PROD_mock',personal:'PROD_single'}})}
 const token='a'.repeat(64)
 sql.prepare('INSERT INTO purchase_sessions VALUES(?,?,?,?,?,?)').run(createHash('sha256').update(token).digest('hex'),'test-owner','masked',confirmation,Date.now()+60000,'seed')
 const headers={origin,cookie:'__Host-purchase='+token,'Sec-Fetch-Site':'same-origin','Sec-Fetch-Dest':'empty','Sec-Fetch-Mode':'cors'}
 const create=(values={},extra={})=>payment(new Request(origin+'/api/pay/checkout',{method:'POST',headers:{...headers,'Content-Type':'application/json',...extra},
   body:JSON.stringify({sku,confirmation,measure:true,...values})}),env)
 const submit=({ref,redirect},extra={},measure='yes')=>{
   const body=new URLSearchParams({ref,redirect,measure})
   return payment(new Request(origin+'/api/pay/checkout',{method:'POST',body,headers:{...headers,'Content-Length':String(body.toString().length),
     'Sec-Fetch-Mode':'navigate','Sec-Fetch-Dest':'document',...extra}}),env)
 }
 // Stub the SDK itself; never create an order, authenticate, or contact the provider.
 const checkout=new WaffoPancake(options).checkout
 const provider=t.mock.method(Object.getPrototypeOf(checkout),'createSession',async()=>({checkoutUrl:target}))
 assert.equal((await (await create()).json()).handoff,undefined) // migration not yet installed
 install('../migrations/0002_ap_funnel.sql')
 install('../migrations/0002_ap_funnel.sql') // safe on replay
 const count=name=>sql.prepare('SELECT SUM(hits) AS hits FROM ap_funnel_daily WHERE event=?').get(name).hits??0
 for(const [values,extra] of [[{measure:false},{}],[{sku:'personal'},{}],[{},{DNT:'1'}],[{},{'Sec-GPC':'1'}],[{},{'Sec-Fetch-Site':'none'}]]){
   const json=await (await create(values,extra)).json()
   assert.equal(json.redirect,target)
   assert.equal(json.handoff,undefined)
 }
 provider.mock.mockImplementationOnce(async()=>{throw Error('synthetic failure')})
 assert.equal((await create()).status,503)
 provider.mock.mockImplementationOnce(async()=>({checkoutUrl:'https://other.example/'}))
 assert.equal((await create()).status,502)
 assert.equal(count('checkout_started'),0)
 const session=await (await create()).json()
 assert.equal(session.handoff,true)
 assert.equal(session.redirect,target)
 assert.equal(count('checkout_started'),1)
 assert.equal((await submit(session,{cookie:''})).status,403)
 assert.equal((await submit(session,{origin:'https://other.example'})).status,403)
 assert.equal((await submit(session,{'Sec-Fetch-Mode':'cors'})).status,403)
 assert.equal((await submit(session,{'Sec-Fetch-Dest':'iframe'})).status,403)
 for(const size of ['0','16385','invalid'])assert.equal((await submit(session,{'Content-Length':size})).status,413)
 const other='b'.repeat(64)
 sql.prepare('INSERT INTO purchase_sessions VALUES(?,?,?,?,?,?)').run(createHash('sha256').update(other).digest('hex'),'other-owner','masked',confirmation,Date.now()+60000,'other')
 assert.equal((await submit(session,{cookie:'__Host-purchase='+other})).status,409)
 const config=env.WAFFO_CHECKOUT
 for(const [override,status] of [[{store:'different'},409],[{open:false},503],[{products:{personal:'PROD_single'}},503]]){
   env.WAFFO_CHECKOUT=JSON.stringify({...JSON.parse(config),...override})
   assert.equal((await submit(session)).status,status)
 }
 env.WAFFO_CHECKOUT=config
 assert.equal((await submit({...session,redirect:'https://other.example/'})).status,400)
 assert.equal((await submit({...session,redirect:target+'x'})).status,409)
 assert.equal(count('checkout_redirect'),0)
 for(let i=0;i<2;i++){
   const navigation=await submit(session)
   assert.equal(navigation.status,303)
   assert.equal(navigation.headers.get('Location'),target)
   assert.equal(navigation.headers.get('Referrer-Policy'),'no-referrer')
   assert.equal(count('checkout_redirect'),1)
 }
 const next=await (await create()).json()
 assert.equal((await submit(next,{DNT:'1'})).status,303)
 assert.equal((await submit(next)).status,303) // changed privacy state cannot backfill a redirect
 const withdrawn=await (await create()).json()
 assert.equal((await submit(withdrawn,{},'no')).status,303)
 assert.equal((await submit(withdrawn)).status,303)
 assert.equal(count('checkout_redirect'),1)
 sql.prepare('UPDATE waffo_handoffs SET expires=0 WHERE ref=?').run(next.ref)
 assert.equal((await submit(next)).status,409)
 const last=await (await create()).json()
 assert.equal(count('checkout_started'),4)
 assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM waffo_entries').get().n,0)
 sql.prepare("INSERT INTO waffo_entries SELECT scope,'refund.succeeded','refund',ref,'payment',1,1 FROM waffo_intents WHERE ref=?").run(session.ref)
 assert.equal((await submit(session)).status,409)
 assert.equal(count('checkout_redirect'),1)
 assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM waffo_handoffs WHERE ref=?').get(next.ref).n,0)
 sql.exec('DROP TABLE ap_funnel_daily')
 assert.equal((await submit(last)).status,303) // reporting trigger cannot block the verified handoff
 assert.equal((await (await create()).json()).handoff,undefined)
})
