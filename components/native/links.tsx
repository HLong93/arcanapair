export function links(s:string){return s.split(/(\[[^\]]+\]\([^)]+\))/g).map((x,i)=>{const m=x.match(/^\[(.+)\]\((.+)\)$/);return m?<a key={i} href={m[2]}>{m[1]}</a>:x})}
