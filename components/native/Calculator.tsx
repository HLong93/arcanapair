'use client'
import {useState} from 'react'
import {ToolFrame,PrimaryAction} from '@/components/Layout'
import {Octagram,PointTable} from './Octagram'
import {calculate,valid,type Chart} from '@/lib/chart'
import type {UiStrings} from '@/lib/ui-strings'
import {track} from '@/lib/shipsite-events'
import {story} from '@/lib/story'
const sample='14/07/1992',demo=calculate(14,7,1992)
function parse(s:string){return s.split(/[./ -]/)}
function ok(s:string){return parse(s).length===3&&valid(parse(s))}
export default function Calculator({t}:{t:UiStrings}){
 const [dates,set]=useState(['']),[backup,save]=useState<string[]>(),[charts,show]=useState<Chart[]>([]),[point,pick]=useState('E'),[err,error]=useState(-1),[msg,message]=useState(''),[url,image]=useState(''),[index,view]=useState(0)
 const ready=dates.every(ok),chart=charts[index],pair=charts.length>1
 function draw(input:string[],example=false){
 const bad=input.findIndex(v=>!ok(v));if(!example)track('task_start',{tool:'matrix'})
 error(bad);if(bad>=0){document.getElementsByName(bad?'partner':'birth')[0]?.focus();track('task_error',{tool:'matrix',reason:'date'});return}
 const result=input.map(s=>{const [d,m,y]=parse(s).map(Number);return calculate(d,m,y)})
 if(result.length===2)result.push(calculate(0,0,0,result));show(result);view(result.length-1);pick('E');message('');image('');if(!example)track('task_complete',{tool:'matrix'})
 }
 const themes=t.names.split('|'),question=t.questions.split('|')[(chart?.E.value||1)-1]
 async function download(){try{const blob=await story(charts,themes[chart.E.value-1],question,t.signature);const src=URL.createObjectURL(blob);image(src);const a=document.createElement('a');a.href=src;a.download='ArcanaPair.png';a.click();message(t.fallback)}catch{message(t.failed)}}
 const lines=[[t.tail,'D','D1','D2'],[t.money,'C2','M','X'],[t.love,'D2','L','X']]
 return <div data-capability="matrix" data-operation="tool-spec" data-tool-id="matrix" data-state={err>=0?'error':chart?'result':'idle'} data-error={err>=0?'date':undefined} onKeyDown={e=>{if(e.key==='Escape')pick('')}}><ToolFrame id="matrix-chart" label={t.chart} state={err>=0?'error':chart?'result':'idle'} error="date">
 <div data-tool-output={chart&&err<0?true:undefined}><div className="matrix-layout"><form data-tool-form onSubmit={e=>{e.preventDefault();draw(dates)}}>
 {dates.map((date,i)=><label className="date-field" key={i}>{i?t.other:t.birth}<small>{t.day} / {t.month} / {t.year}</small><input type="text" name={i?'partner':'birth'} data-tool-input={i?'partner':'birth'} placeholder="DD/MM/YYYY" autoComplete="off" value={date} onChange={e=>{error(-1);set(dates.map((v,j)=>i===j?e.target.value:v))}}/><span data-tool-output={err===i?true:undefined} role="alert">{err===i&&<>{parse(date)[1]==='02'&&+parse(date)[0]>28&&!valid(['29','2',parse(date)[2]])?`${t.february} ${parse(date)[2]} ${t.days28}`:t.invalid}</>}</span></label>)}
 <button className="quiet" type="button" onClick={()=>{set(dates.length===1?[dates[0],'']:[dates[0]]);error(-1)}}>{dates.length===1?t.add:t.remove}</button>
 <PrimaryAction data-jtbd-action="matrix" type="submit" data-tool-primary="matrix">{ready?dates.length===1?t.draw:t.compare:t.missing}</PrimaryAction><small>{t.privateHint}</small>
 {backup&&<button className="quiet" type="button" onClick={()=>{set(backup);save(undefined);show([]);error(-1)}}>{t.undo}</button>}
 {chart&&<button type="button" className="quiet" onClick={download}>{t.download}</button>}{msg&&<p role="status">{msg}</p>}{url&&<img width={140} src={url} alt={t.download}/>}
 </form>
 {!chart?<figure data-shipsite-sample><Octagram chart={demo} t={t}/><figcaption>{t.example}: {sample} <button className="quiet" onClick={()=>{save(dates);set([sample]);draw([sample],true)}}>{t.use}</button></figcaption></figure>:<div className="reading"><h2>{pair?t.couple:t.chart}</h2>{pair&&[t.birth,t.other,t.shared].map((v,i)=><button className="quiet" key={v} aria-pressed={index===i} onClick={()=>view(i)}>{v}</button>)}<Octagram chart={chart} t={t} selected={point} select={pick}/><strong>{t.core}: {chart.E.value} — {themes[chart.E.value-1]}</strong>{point&&<p aria-live="polite">{point} ({chart[point].source}): {chart[point].steps} — {themes[chart[point].value-1]} ({t.version})</p>}<p>{question}</p></div>}
 </div>{chart&&<div className="ss-scroll">{!pair?lines.map(([label,...keys])=><p key={label}>{`${label}: ${keys.map(k=>chart[k].value).join(", ")}` }</p>):<table><thead><tr><th>{t.chart}</th>{(pair?[t.birth,t.other,t.shared]:[t.value]).map(v=><th key={v}>{v}</th>)}</tr></thead><tbody>{lines.map(([label,...keys])=><tr key={label}><th>{label}: {""}</th>{charts.map((c,i)=><td key={i}>{keys.map(k=>c[k].value).join(', ')}</td>)}</tr>)}</tbody></table>}<PointTable chart={chart} t={t} selected={point} select={pick}/></div>}
 </div></ToolFrame></div>
}
