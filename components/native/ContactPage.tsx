'use client'
import {useState,useRef,type FormEvent} from 'react'
import type {NativeRouteProps} from './registry'
import {SiteHeader,SiteFooter} from '../site/SiteChrome'
import {Faq,Section,PrimaryAction} from '../Layout'
import {uiStringsFor} from '@/lib/ui-strings'
import c from '@/content/contact.json'
import {links} from './links'
export default function ContactPage(props:NativeRouteProps){
const t=uiStringsFor(props.config.language)
const [status,set]=useState<string>('')
const pending=useRef(false)
const sending=status===t.sending
async function submit(event:FormEvent<HTMLFormElement>){
  event.preventDefault()
  if(pending.current)return
  const form=event.currentTarget
  const fields=new FormData(form)
  pending.current=true
  set(t.sending)
  try{
    const response=await fetch('/api/_site/contact',{
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({...Object.fromEntries(fields),path:'/contact/'}),
      signal:AbortSignal.timeout(30000)
    })
    const receipt=response.ok && await response.json()
    if(receipt?.ok!==true || !/^msg_[a-f0-9]{16}$/.test(receipt.id))throw Error()
    form.reset()
    set(t.sent)
  }catch{
    set(t.failedSend)
  }finally{
    pending.current=false
  }
}
return <><SiteHeader {...props}/><main id="main" className="inside contact"><article><header><h1>{c.h1}</h1><p>{links(c.heroText)}</p></header>

<div className="matrix-layout">
<form data-shipsite-contact method="post" onSubmit={submit} onInput={()=>set('')}>
  <label>Name (optional)<input type="text" name="name" autoComplete="name" maxLength={120} readOnly={sending}/></label>
  <label>{t.reply}<input type="email" name="email" autoComplete="email" required readOnly={sending}/></label>
  <label>{t.messageLabel}<textarea name="message" rows={6} required maxLength={4000} readOnly={sending}/></label>
  <PrimaryAction type="submit" disabled={sending}>{t.sendMessage}</PrimaryAction>
  <p data-shipsite-status role="status" aria-live="polite">{status}</p>
</form><div>
{c.sections.map((s,i)=><Section key={s.id} id={s.id} title={s.title} lead={links(s.body)}>
{s.items?.map(x=><details key={x.title}><summary>{x.title}</summary><p>{x.body}</p></details>)}
</Section>)}</div></div>
<a href="/">{t.chart}</a></article></main><SiteFooter {...props}/></>}
