'use client'
import {usePathname} from 'next/navigation'
import {Header,Footer} from '@/components/Layout'
import {uiStringsFor} from '@/lib/ui-strings'
import type {NativeRouteProps} from '../native/registry'
type Props=Pick<NativeRouteProps,'config'|'route'> & {currentPath?:string}
export function SiteHeader({config,currentPath,route}:Props){
 const path=usePathname() || currentPath || route.path
 const t=uiStringsFor(config.language)
 return <><a className="skip" href="#main">{t.skip}</a><Header brand={<a className="brand" href="/"><img alt="" width="40" height="40" src={config.brandLogo || undefined}/>{config.brandName}</a>} links={config.nav.map(link=><a key={link.href} href={link.href} aria-current={link.href===path?'page':undefined}>{link.label}</a>)} actions={null}/></>
}
export function SiteFooter({config}:Props){return <Footer smallprint={config.footerNote}>{(config.footerGroups??[]).map(group=><div key={group.title}><h2>{group.title}</h2>{group.links.map(link=><a key={link.href} href={link.href}>{link.label}</a>)}</div>)}</Footer>}
