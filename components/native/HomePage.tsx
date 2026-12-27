import type {NativeRouteProps} from './registry'
import {SiteHeader,SiteFooter} from '../site/SiteChrome'
import {HeroTool,Faq} from '../Layout'
import {uiStringsFor} from '@/lib/ui-strings'
import {links} from './links'
import Calculator from './Calculator'
import home from '@/content/home.json'
export default function HomePage(props:NativeRouteProps){return <><SiteHeader {...props}/><main id="main"><HeroTool title={home.h1}><Calculator t={uiStringsFor(props.config.language)}/></HeroTool>
<article className="inside"><p>{links(home.heroText)}</p>
{home.sections.map(section=><section key={section.id} id={section.id}>
<h2>{section.title}</h2><p>{links(section.body)}</p>
{(section.steps??section.items)?.map(x=><details key={x.title}><summary>{x.title}</summary><p>{links(x.body)}</p></details>)}
{section.id==='faq'&&<Faq items={home.faq.map(x=>({...x,answer:links(x.answer)}))}/>}
{section.id==='return'&&<a href="#tool">{home.ctas[0].label}</a>}
</section>)}</article></main><SiteFooter {...props}/></>}
