'use client'
import {useState} from 'react'
import type {NativeRouteProps} from './registry'
import {SiteHeader,SiteFooter} from '../site/SiteChrome'
import {Faq,Section,PrimaryAction} from '../Layout'
import {uiStringsFor} from '@/lib/ui-strings'
import c from '@/content/contact.json'
import {links} from './links'
export default function ContactPage(props:NativeRouteProps){
const t=uiStringsFor(props.config.language)
const [status,set]=useState<string>('')
return <><SiteHeader {...props}/><main id="main" className="inside contact"><article><header><h1>{c.h1}</h1><p>{links(c.heroText)}</p></header>

<div className="matrix-layout"><form data-shipsite-contact onSubmit={async e=>{e.preventDefault();const f=e.currentTarget;set(t.sending);try{const r=await fetch('/api/_site/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(f)))});if(!r.ok||!(await r.json()).ok)throw Error();f.reset();set(t.sent)}catch{set(t.failedSend)}}}><label>{t.reply}<input type="email" name="email" required/></label><label>{t.messageLabel}<textarea name="message" rows={6} required maxLength={4000}/></label><PrimaryAction type="submit" disabled={status===t.sending}>{t.sendMessage}</PrimaryAction><p data-shipsite-status role="status" aria-live="polite">{status}</p></form><div>
{c.sections.map((s,i)=><Section key={s.id} id={s.id} title={s.title} lead={links(s.body)}>
{s.items?.map(x=><details key={x.title}><summary>{x.title}</summary><p>{x.body}</p></details>)}
</Section>)}</div></div>
<a href="/">{t.chart}</a></article></main><SiteFooter {...props}/></>}
