export type Chart=Record<string,{value:number;source:string;steps:string}>
export const ring='AFBGCHDI'.split('')
const digits=(n:number)=>Array.from(String(n),Number)
export function valid([d,m,y]:string[]){const year=Number(y),month=Number(m);return [d,m,y].every(x=>/^\d+$/.test(x)&&+x>0)&&Number.isSafeInteger(year)&& +d<=[31,year%4===0&&(year%100!==0||year%400===0)?29:28,31,30,31,30,31,31,30,31,30,31][month-1]}
export function calculate(day:number,month:number,year:number,pair?:Chart[]):Chart{
 const chart:Chart={};function put(k:string,source:string,...parts:number[]){let value=parts.reduce((a,b)=>a+b),steps=parts.join(' + ')+(parts.length>1?' = '+value:'');while(value>22){const next=digits(value);value=next.reduce((a,b)=>a+b);steps+=' → '+next.join(' + ')+' = '+value}chart[k]={source,value,steps}}
 if(pair)for(const k of 'ABC')put(k,`1:${k} + 2:${k}`,...pair.map(c=>c[k].value));else {put('A','Day',day);put('B','Month',month);put('C','Year',...digits(year))}
 function sum(k:string,...keys:string[]){put(k,keys.join(' + '),...keys.map(x=>chart[x].value))}
 for(const formula of ['DABC','EABCD','FAB','GBC','HCD','IDA'])sum(formula[0],...formula.slice(1));
 for(const k of ring){sum(k+'2',k,'E');sum(k+'1',k,k+'2')}
 sum('X','C2','D2');sum('M','X','C2');sum('L','X','D2');return chart
}
