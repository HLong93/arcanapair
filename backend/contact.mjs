const visits=new Map()
export async function contact(request,env){
 const fail=status=>Response.json({ok:false},{status})
 if(request.method!=='POST')return fail(405)
 const data=await request.json().catch(()=>null)
 if(typeof data?.email!=='string'||!/^\S+@\S+\.\S+$/.test(data.email)||typeof data.message!=='string'||!data.message.trim()||JSON.stringify(data).length>12000)return fail(400)
 const key=(env.SHIPSITE_ENVIRONMENT==='preview'&&request.headers.get('x-shipsite-qa-visit'))||request.headers.get('cf-connecting-ip')||'unknown'
 const now=Date.now();for(const [k,v] of visits)if(now-v.time>60000)visits.delete(k)
 const v=visits.get(key)||{time:now,count:0};visits.set(key,v);if(++v.count>5)return fail(429)
 const id='msg_'+crypto.randomUUID().replaceAll('-','').slice(0,16)
 try{await env.DB.prepare('INSERT INTO shipsite_contact_messages(id,path,payload,created_at) VALUES(?,?,?,?)').bind(id,'/contact/',JSON.stringify({name:'',...data}),new Date().toISOString()).run()}catch{return fail(503)}
 return Response.json({ok:true,id})
}
