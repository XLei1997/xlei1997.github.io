import {useState} from 'react';
import papers from './papers.json';
import {External, Icon, Finder, Select, saveText, metrics, type Lang} from './components';

type Paper = (typeof papers)[number];
const roles = {first:['第一作者','First author'], cofirst:['共同第一作者','Co-first author'],coauthor:['合作作者','Co-author']};
const years=Array.from(new Set(papers.map(x=>x.year)));
const lead = papers.filter(p=>p.role!=='coauthor').length;
const accepted = papers.filter(p=>p.status==='inpress').length;
const published = papers.length-accepted;
const matches=(p:Paper,role:string)=> role==='all'||(role==='lead' ? p.role!=='coauthor' : p.role===role);
function toRIS(p:Paper){
  const authors=p.authors.replace(/，等$/, '').replace(/, et al\.$/,'').split(/, |，/);
  const fields=['TY  - JOUR','TI  - '+p.title,...authors.map(a=>{
    const parts=a.split(' ');
    return 'AU  - '+(parts.length>1 ? parts.pop()+', '+parts.join(' ') : a);
  }),'JO  - '+p.journal];
  const vol=p.pages.match(/^(\d+)(?:\(([\d–]+)\))?, (.+)$/);
  if(vol){
    fields.push('VL  - '+vol[1]);
    if(vol[2])fields.push('IS  - '+vol[2]);
    const [sp,ep]=vol[3].split('–');
    fields.push('SP  - '+sp);
    if(ep)fields.push('EP  - '+ep);
  }
  if(p.status==='inpress')fields.push('N1  - Accepted for publication. Author list abbreviated.');
  else fields.push('PY  - '+(p.status==='online' ? '2027':p.year));
  if(p.url)fields.push('UR  - '+p.url);
  if(p.url.startsWith('https://doi.org/'))fields.push('DO  - '+p.url.slice(16));
  return [...fields,'ER  - ',''].join('\r\n');
}
function Names({names}:{names:string}){
  return <p className="authors">{names.split(/(Xiangyong Lei|雷享勇)/g).map((s,i)=>i%2 ? <b key={i}>{s}</b>:s)}</p>;
}
export function Publications({lang,offline=false}:{lang:Lang,offline?:boolean}){
  const zh=lang==='zh';
  const [role,setRole]=useState('all'),[year,setYear]=useState(''),[term,setTerm]=useState(''),[limit,setLimit]=useState(5);
  const [sort,setSort]=useState('recent');
  const list=papers.filter(p=>matches(p,role)&&(!year||year===String(p.year))&&
    term.toLowerCase().trim().split(/\s+/).every(word=>[p.title,p.authors,p.journal,p.url,p.year,p.journal.startsWith('Hydrology and Earth')?'HESS':'',p.journal.startsWith('Geophysical Research')?'GRL':'',p.journal.startsWith('Journal of Geophysical')?'JGR':''].join(' ').toLowerCase().includes(word)));
  if(sort==='cited')list.sort((a,b)=>(b.citations??-1)-(a.citations??-1));
  const clear=()=>{setTerm('');setRole('all');setYear('');setLimit(5);setSort('recent')};
  return <section className="wrap block" id="publications">
    <div className="title-row">
      <div className="pub-heading">
        <h2>{zh?'研究论文':'Publications'}</h2>
        <p>{zh?published+' 篇已发表':published+' published'}{accepted>0&&(zh?' · '+accepted+' 篇录用待刊':' · '+accepted+' in press')}</p>
      </div>
      <button className="link" disabled={!list.length} onClick={()=>saveText('Xiangyong-Lei.ris',list.map(toRIS).join('\r\n'),'application/x-research-info-systems')}><Icon name="download" size={17}/>{zh?'导出题录':'Export'} RIS ({list.length})</button>
    </div>
    <div className="filters">
      <div className="tabs">{[['all',zh?'全部':'All',papers.length],['lead',zh?'一作及共同一作':'First & co-first',lead],['coauthor',zh?'合作论文':'Co-authored',papers.length-lead]].map(([id,label,num])=>
        <button key={id} aria-pressed={role===id} onClick={()=>{setRole(String(id));setLimit(5)}}>{label} <span>{num}</span></button>)}</div>
      <div className="controls">
        <Finder value={term} set={s=>{setTerm(s);setLimit(5)}} placeholder={zh?'搜索题名、作者、期刊或 DOI':'Title, author, journal or DOI'}/>
        <Select label={zh?'年份':'Year'} value={year} onChange={s=>{setYear(s);setLimit(5)}}><option value="">{zh?'全部年份':'All years'}</option>{years.map(y=><option key={y}>{y}</option>)}</Select>
        <Select label={zh?'排列顺序':'Order'} value={sort} onChange={s=>{setSort(s);setLimit(5)}}><option value="recent">{zh?'最新优先':'Newest'}</option><option value="cited">{zh?'引用最多':'Most cited'}</option></Select>
      </div>
    </div>
    {!list.length&&<div className="empty">{zh?'未找到匹配的论文。':'No matching publications. '}<button className="link" onClick={clear}>{zh?'重置筛选':'Reset filters'}</button></div>}
    {list.slice(0,limit).map(p=><article className="pub" key={p.title}>
      <div className="year">{p.status==='inpress'?(zh?'已录用':'In press'):p.year}</div>
      <div className="pub-text">
        <div className="paper-top"><span className={p.role==='coauthor'?'label gray':'label'}>{roles[p.role as keyof typeof roles][zh?0:1]}</span>
        {p.status==='online'&&<span className="label gray">{zh?'在线发表 · 2027 年卷期':'Online · 2027 issue'}</span>}
        <span>{p.journal}{p.pages?' · '+p.pages:''}</span></div>
        <h3>{p.url?<External to={p.url}>{p.title}</External>:p.title}</h3>
        <Names names={p.authors}/>
        <div className="pub-links">
          {p.url&&<External to={p.url}><Icon name="link" size={16}/>{p.url.includes('doi.org')?'DOI':zh?'期刊原文':'Journal'}</External>}
          {p.pdf&&(!offline||p.pdf.startsWith('https://'))&&<External to={p.pdf}>PDF</External>}
          {p.scholarId&&<External to={'https://scholar.google.com/scholar?oi=bibs&hl=en&cites='+p.scholarId}>{zh?'被引 '+p.citations+' 次':'Cited by '+p.citations}</External>}
        </div>
      </div>
    </article>)}
    <div className="list-end">
      <small>{zh?'单篇被引仅列出 Google Scholar 中可匹配的期刊版本。':'Citation counts refer to matched journal versions on Google Scholar. '}{metrics.date}</small>
      {list.length>5&&<button className="secondary" onClick={()=>{
        if(limit>5)document.getElementById('publications')?.scrollIntoView();
        setLimit(limit>5?5:papers.length)
      }}>{limit>5?(zh?'收起列表':'Show less'):(zh?'查看全部 '+list.length+' 篇':'Show all '+list.length)}<Icon name="down" size={16}/></button>}
    </div>
  </section>;
}
