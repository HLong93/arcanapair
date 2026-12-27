import type {Chart} from './chart'
export async function story(charts:Chart[],theme:string,question:string,signature:string){
 const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1920
 try{
 const ctx=canvas.getContext('2d')!;ctx.fillStyle='#003c3c';ctx.fillRect(0,0,1080,1920);ctx.textAlign='center';ctx.textBaseline='middle';ctx.strokeStyle='#98dccc';ctx.lineWidth=4
 ctx.translate(540,640)
 for(let i=0;i<2;i++){ctx.save();ctx.rotate(i*Math.PI/4);ctx.strokeRect(-295,-295,590,590);ctx.restore()}
 ctx.beginPath();ctx.arc(0,0,417,0,Math.PI*2);ctx.stroke()
 ctx.fillStyle='#fff';ctx.font='bold 256px Georgia';ctx.fillText(String(charts[charts.length-1].E.value),0,0);ctx.resetTransform()
 if(charts.length===3){ctx.font='56px Arial';ctx.fillText(`A: ${charts[0].E.value}      B: ${charts[1].E.value}`,540,116)}
 ctx.font='bold 80px Georgia';ctx.fillText(theme,540,1190,960);ctx.font='52px Arial'
 let line='',y=1360;for(const word of question.split(' ')){if(ctx.measureText(line+' '+word).width>900){ctx.fillText(line,540,y);line='';y+=70}line+=(line?' ':'')+word}ctx.fillText(line,540,y)
 ctx.font='36px Arial';ctx.fillText(signature,540,1810)
 return await new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error()),'image/png'))
 }finally{canvas.width=canvas.height=0}
}
