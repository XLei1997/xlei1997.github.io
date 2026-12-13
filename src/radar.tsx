import {useEffect, useState} from 'react';
import {External, Select, Finder, Icon, type Lang} from './components';
import {topics, priority, itemId, type Issue, type Item} from './radar-data';

function Detail({item:x,lang,saved,toggle}:{item:Item;lang:Lang;saved:boolean;toggle:()=>void}){
  const [failed,fail]=useState(false);
  const zh=lang==='zh',i=zh?0:1;
  const f=x.figure;
  return <article className="reader">
    <div className="reader-meta">
      <span className={'label p'+x.priority}>{priority[x.priority][i]}</span>
      {x.preprint&&<span className="label gray">{zh?'预印本':'Preprint'}</span>}
      {x.retrospective&&<span className="label gray">{zh?'回溯补充':'Earlier work'}</span>}
      <button className="keep" aria-pressed={saved} onClick={toggle}><Icon name="book" size={16}/>{saved?(zh?'已收藏':'Saved'):(zh?'收藏':'Save')}</button>
    </div>
    <h3>{x[lang][0]}</h3>
    <div className="original">{x.title}</div>
    <p className="source">{x.author} · {x.journal} · {x.date}</p>
    {[zh?'核心发现':'Findings',zh?'研究启发':'Research implications',zh?'证据局限':'Limitations'].map((label,k)=>
      <div className="reading" key={k}><h4>{label}</h4><p>{x[lang][k+1]}</p></div>)}
    {f&&<figure className="main-figure">
      {!failed&&<External to={f.url}><img loading="lazy" src={f.url} alt={f.caption[i]} onError={()=>fail(true)} referrerPolicy="no-referrer"/></External>}
      <figcaption>{f.caption[i]} <External to={f.source}>{x.author} ({x.date.slice(0,4)})</External> · {f.license}{failed&&<> · <External to={f.url}>{zh?'查看期刊原图':'View figure'}</External></>}</figcaption>
    </figure>}
    <div className="resources">
      <External cls="primary" to={x.doi?'https://doi.org/'+x.doi:x.url!}>{zh?'阅读原文':'Read article'}</External>
      {x.resources?.map(r=><External key={r[2]} to={r[2]}>{r[i]}</External>)}
    </div>
  </article>;
}
export function Radar({lang,issues}:{lang:Lang,issues:Issue[]}){
  const zh=lang==='zh',i=zh?0:1;
  const [week,setWeek]=useState('latest'),[topic,setTopic]=useState(''),[rank,setRank]=useState('0'),[query,setQuery]=useState('');
  const [choice,pick]=useState(''),[starred,star]=useState<string[]>([]),[savedOnly,filterSaved]=useState(false);
  const [temporary,warn]=useState(false);
  useEffect(()=>{try{
    const stored=JSON.parse(localStorage.getItem('lei-reading')||'[]');
    if(Array.isArray(stored))star(stored.filter(s=>typeof s==='string'));
  }catch{warn(true)}},[]);
  const reset=()=>{setWeek('latest');setTopic('');setRank('0');setQuery('');filterSaved(false);pick('')};
  const issue=week==='latest'?issues[0]:issues.find(d=>d.end===week);
  const entries=(issue?[issue]:issues).flatMap(w=>w.items);
  const filtered=entries.filter(x=>(!topic||x.topics.includes(topic))&&(!Number(rank)||x.priority===Number(rank))&&
    (!savedOnly||starred.includes(itemId(x)))&&query.trim().toLowerCase().split(/\s+/).every(q=>
    [x.title,x.author,x.journal,x.doi,...x.zh,...x.en].join(' ').toLowerCase().includes(q)));
  const selected=filtered.find(x=>itemId(x)===choice)??filtered[0];
  const toggle=(id:string)=>{
    const next=starred.includes(id)?starred.filter(k=>k!==id):[...starred,id];
    star(next);
    try{localStorage.setItem('lei-reading',JSON.stringify(next))}catch{warn(true)}
  };
  const range=(w:Issue)=>w.start.replaceAll('-','.')+' – '+w.end.slice(5).replace('-','.');
  const count=entries.filter(x=>x.priority===1).length;
  return <section id="radar" className="radar-bg"><div className="wrap block">
    <div className="title-row">
      <h2><Icon name="radar" size={32}/>{zh?'文献雷达':'Literature radar'}</h2>
      <div className="controls">
        <Select label={zh?'周报期次':'Weekly edition'} value={week} onChange={v=>{setWeek(v);pick('');filterSaved(false)}}>
          {issues.map((w,k)=><option key={w.end} value={k?w.end:'latest'}>{!k?(zh?'最新一期 · ':'Latest · '):''}{range(w)}</option>)}
          <option value="all">{zh?'全部期次':'All issues'}</option>
        </Select>
        <button className="secondary" aria-pressed={savedOnly} onClick={()=>{setWeek('all');filterSaved(!savedOnly);setQuery('');setTopic('');setRank('0');pick('')}}><Icon name="book" size={16}/>{zh?'我的收藏':'Saved'} {starred.length}</button>
      </div>
    </div>
    <p className="intro">{zh?'每周五筛选水文与极端灾害研究，关注方法创新、观测证据和模型适用条件。':'Friday reading on hydrology and extreme events, with a focus on methods, evidence and model limitations.'}</p>
    <div className="radar-toolbar">
      <div className="controls">
        <Finder value={query} set={s=>{setQuery(s);pick('')}} placeholder={zh?'搜索论文或研究内容':'Search the reading list'}/>
        <Select value={topic} label={zh?'研究主题':'Topic'} onChange={s=>{setTopic(s);pick('')}}>
          <option value="">{zh?'全部方向':'All topics'}</option>
          {Object.entries(topics).map(([k,v])=><option key={k} value={k}>{v[i]}</option>)}
        </Select>
        <Select label={zh?'阅读优先级':'Reading priority'} value={rank} onChange={s=>{setRank(s);pick('')}}>{priority.map((p,n)=><option key={n} value={n}>{p[i]}</option>)}</Select>
      </div>
      <span role="status">{filtered.length===entries.length?(zh?entries.length+' 篇入选 · '+count+' 篇优先精读':entries.length+' selected · '+count+' to read first'):(zh?'筛选结果 '+filtered.length+' 篇':filtered.length+' matches')}</span>
    </div>
    {temporary&&<small>{zh?'当前浏览器仅支持本次访问期间的收藏。':'Saved items are available for this visit only.'}</small>}
    {selected?<div className="reading-room">
      <div className="contents" aria-label={zh?'论文目录':'Reading list'}>{filtered.map(x=><button aria-pressed={itemId(x)===itemId(selected)} key={itemId(x)} onClick={()=>{
        pick(itemId(x));
        if(window.innerWidth<781)document.querySelector('.reader')?.scrollIntoView({block:'start'});
      }}><span><b>{x.author}</b> · {x.date.slice(5)}{starred.includes(itemId(x))&&<Icon name="book" size={15}/>}</span>
        <strong>{x[lang][0]}</strong><small>{x.journal}</small>
      </button>)}</div>
      <Detail key={itemId(selected)} item={selected} lang={lang} saved={starred.includes(itemId(selected))} toggle={()=>toggle(itemId(selected))}/>
    </div>:<div className="empty">{savedOnly&&!starred.length?(zh?'点击论文旁的“收藏”，即可保存在当前浏览器。':'Use Save on an article to bookmark it in this browser.'):zh?'当前条件下暂无入选文献。':'No papers match these filters. '}<button className="link" onClick={()=>{reset();setWeek('all')}}>{zh?'查看全部期次':'Browse all issues'}</button></div>}
    <details className="method"><summary>{zh?'筛选方法与日期说明':'Selection criteria and dates'}</summary>
      <p>{zh?'优先核对过去七天首次上线或有实质更新的论文，交叉检索主题、期刊目录、重点作者与学术索引。依据研究关联、方法或结论增量、验证严谨性及可复现性排序。同一研究优先收录正式版，近 30 天的回溯补充单独标记。':'The weekly review checks new papers and substantive updates across subject searches, journals, key authors and scholarly indexes. Ranking considers relevance, novelty, validation and reproducibility. Journal versions take precedence. Retrospective additions from the prior 30 days are labelled.'}</p>
      <p>{zh?'2026 年 11 月 27 日至 12 月 3 日为往期归档，其中两篇 SWOT 论文的日期沿用原周报，可能为卷期日期。收藏仅保存在当前浏览器中。':'The 27 Nov–3 Dec 2026 archive retains two SWOT dates from the original digest that may reflect issue dates. Bookmarks stay in this browser.'}</p>
    </details>
  </div></section>;
}
