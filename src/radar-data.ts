export const topics = {
  ai:['AI 径流模拟','AI for runoff'],models:['水文与陆面模型','Hydrological models'],
  uncertainty:['模型不确定性','Uncertainty'],swot:['SWOT 卫星','SWOT'],
  flood:['风暴潮与洪涝','Storm surge & floods'],typhoon:['台风陆气耦合','Typhoon coupling']
};
export const priority=[['全部优先级','All priorities'],['优先精读','Read first'],['选择性阅读','Read selectively'],['跟踪即可','Follow up']];
export type Item={
  title:string; author:string; date:string; journal:string; doi:string; url?:string;
  priority:number; topics:string[]; preprint?:boolean; retrospective?:boolean;
  zh:string[]; en:string[]; resources?:string[][];
  figure?:{url:string;source:string;caption:string[];license:string};
};
export type Issue={start:string;end:string;items:Item[]};
export const itemId=(x:Item)=>x.doi?.toLowerCase()||x.url||x.title;
const isText=(s:unknown)=>typeof s==='string'&&s.trim().length>0;
const dateOK=(s:string)=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
const urlOK=(s:string)=>{try{return new URL(s).protocol==='https:'}catch{return false}};
const strings=(xs:string[],n:number)=>Array.isArray(xs)&&xs.length===n&&xs.every(isText);
export function readIssues(data:string):Issue[]{
  // Only parse the JSON payload, never evaluate imported HTML.
  const payload=data.match(/<script id="radar-data" type="application\/json">([\s\S]*?)<\/script>/)?.[1]??data;
  const raw=JSON.parse(payload);
  const issues:Issue[]=Array.isArray(raw)?raw:[raw];
  if(!issues.length||issues.length>520)throw Error('Invalid issue count');
  const ends=new Set<string>();
  for(const issue of issues){
    if(!dateOK(issue.start)||!dateOK(issue.end)||Date.parse(issue.end)-Date.parse(issue.start)!==518400000||
      ends.has(issue.end)||!Array.isArray(issue.items)||issue.items.length>50)throw Error('Invalid week');
    ends.add(issue.end);
    const keys=new Set<string>();
    for(const x of issue.items){
      const f=x.figure;
      if(![x.title,x.journal,x.author].every(isText)||!dateOK(x.date)||x.date>issue.end||(x.date<issue.start&&!x.retrospective)||
        ![1,2,3].includes(x.priority)||!Array.isArray(x.topics)||!x.topics.length||
        !x.topics.every(t=>Object.hasOwn(topics,t))||!strings(x.zh,4)||!strings(x.en,4)||
        !(x.doi?/^10\.\d{4,9}\/\S+$/.test(x.doi):x.url&&urlOK(x.url))||
        (x.url&&!urlOK(x.url))||keys.has(itemId(x))||
        (x.resources&&(!Array.isArray(x.resources)||!x.resources.every(r=>strings(r,3)&&urlOK(r[2]))))||
        (f&&(!urlOK(f.url)||!urlOK(f.source)||!strings(f.caption,2)||!isText(f.license))))throw Error('Invalid entry');
      keys.add(itemId(x));
    }
  }
  return issues.sort((a,b)=>b.end.localeCompare(a.end));
}
export function mergeIssues(current:Issue[],next:Issue[]){
  const map=new Map(current.map(i=>[i.end,i]));
  for(const i of next)map.set(i.end,i);
  return [...map.values()].sort((a,b)=>b.end.localeCompare(a.end));
}

