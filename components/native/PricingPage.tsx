
import type {NativeRouteProps} from './registry'
import {SiteHeader,SiteFooter} from '../site/SiteChrome'
import {Faq,Section,PrimaryAction} from '../Layout'
import {uiStringsFor} from '@/lib/ui-strings'
import c from '@/content/pricing.json'
import {links} from './links'
export default function PricingPage(props:NativeRouteProps){
const t=uiStringsFor(props.config.language)

return <><SiteHeader {...props}/><main id="main" className="inside pricing"><header><h1>{c.h1}</h1><p>{links(c.heroText)}</p></header>


{c.sections.map((s,i)=><Section key={s.id} id={s.id} title={s.title} lead={links(s.body)}>
{s.items&&<div className="matrix-layout">{s.items.map(x=><article key={x.title}><h3>{x.title}</h3><strong>{x.body.split(' once.')[0]}</strong><p>{x.body.slice(x.body.indexOf(' once.'))}</p></article>)}</div>}
{s.table&&<div className="ss-scroll"><table><caption>{s.table.caption}</caption><thead><tr>{s.table.columns.map(x=><th key={x}>{x}</th>)}</tr></thead><tbody>{s.table.rows.map(r=><tr key={r.recordKey}>{r.cells.map(x=><td key={x}>{x}</td>)}</tr>)}</tbody></table></div>}
{s.id==='faq'&&<Faq items={c.faq.map(x=>({...x,answer:links(x.answer)}))}/>}
</Section>)}
<p>{t.paused}</p></main><SiteFooter {...props}/></>}
