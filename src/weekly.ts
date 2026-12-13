import {readIssues,type Issue} from './radar-data';

// The page includes a recent edition even if the archive is temporarily unavailable.
export async function refreshRadar(seed:Issue[],signal:AbortSignal,accept:(issues:Issue[])=>void){
  async function read(path:string){
    const response=await fetch('/radar/'+path+'.json',{cache:'no-cache',signal});
    if(!response.ok)throw Error('Archive response '+response.status);
    return response.text();
  }
  const index:unknown=JSON.parse(await read('index'));
  if(!Array.isArray(index)||index.length>520||!index.every(s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)))
    throw Error('Invalid archive index');
  const dates=[...new Set<string>(index)].sort().reverse();
  const load=async (end:string)=>{
    const items=readIssues(await read(end));
    if(items.length!==1||items[0].end!==end)throw Error('Mismatched issue');
    return items[0];
  };
  for(let k=0;k<dates.length&&!signal.aborted;k+=5){
    const settled=await Promise.allSettled(dates.slice(k,k+5).map(load));
    const found=settled.flatMap(x=>x.status==='fulfilled'?[x.value]:[]);
    if(found.length&&!signal.aborted)accept(found);
  }
}
