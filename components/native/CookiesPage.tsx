
import type {NativeRouteProps} from './registry'
import {SiteHeader,SiteFooter} from '../site/SiteChrome'
import {Faq,Section,PrimaryAction} from '../Layout'
import {uiStringsFor} from '@/lib/ui-strings'
import c from '@/content/cookies.json'
import {links} from './links'
export default function CookiesPage(props:NativeRouteProps){
const t=uiStringsFor(props.config.language)

return <><SiteHeader {...props}/><main id="main" className="inside cookies"><article><header><h1>{c.h1}</h1><p>{links(c.heroText)}</p><time dateTime={c.schema.dateModified}>{c.schema.dateModified}</time></header>


{c.sections.map((s,i)=><Section key={s.id} id={s.id} title={s.title} lead={links(s.body)}>
{i===0&&<a href="/contact/">{t.contactLink}</a>}
</Section>)}
<a href="/">{t.chart}</a></article></main><SiteFooter {...props}/></>}
