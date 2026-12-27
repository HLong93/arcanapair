
import type {NativeRouteProps} from './registry'
import {SiteHeader,SiteFooter} from '../site/SiteChrome'
import {Faq,Section,PrimaryAction} from '../Layout'
import {uiStringsFor} from '@/lib/ui-strings'
import c from '@/content/terms.json'
import {links} from './links'
export default function TermsPage(props:NativeRouteProps){
const t=uiStringsFor(props.config.language)

return <><SiteHeader {...props}/><main id="main" className="inside terms"><article><header><h1>{c.h1}</h1><p>{links(c.heroText)}</p><time dateTime={c.schema.dateModified}>{c.schema.dateModified}</time></header>
<nav>{c.sections.map(s=><a key={s.id} href={'#'+s.id}>{s.title}</a>)}</nav>

{c.sections.map((s,i)=><Section key={s.id} id={s.id} title={s.title} lead={links(s.body)}>
{i===0&&<a href="/contact/">{t.contactLink}</a>}
</Section>)}
<a href="/">{t.chart}</a></article></main><SiteFooter {...props}/></>}
