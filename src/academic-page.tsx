'use client';

import {useState,useEffect} from 'react';
import {Logo, Icon, External, metrics, saveText, type Lang} from './components';
import {conferences} from './profile';
import {refreshRadar} from './weekly';
import {Research} from './research';
import {Topography} from './topography';
import {Publications} from './publications';
import {Radar} from './radar';
import {readIssues,mergeIssues,type Issue} from './radar-data';
import papers from './papers.json';

const profile=[
  ['2026.08','至今','Present','福建师范大学 · 地理科学学院','Fujian Normal University','副教授','Associate Professor'],
  ['2022.09','2026.06','2026.06','北京大学 · 地球与空间科学学院','Peking University','博士','PhD'],
  ['2019.09','2022.06','2022.06','福建师范大学 · 地理科学学院','Fujian Normal University','硕士','MSc'],
  ['2015.09','2019.06','2019.06','杭州师范大学 · 理学院','Hangzhou Normal University','学士','BSc']
];
const journals=['Geophysical Research Letters','Water Resources Research','Journal of Geophysical Research: Atmospheres','Atmospheric Research','Journal of Hydrology'];
const links=[
  ['research','研究方向','Research','mountains'],
  ['publications','研究论文','Publications','papers'],
  ['journey','学术经历','Profile','cap'],
  ['radar','文献雷达','Literature radar','radar']
] as const;
const researchGate='https://www.researchgate.net/profile/Xiangyong-Lei/research';
const facultyPage='https://geo.fjnu.edu.cn/ec/06/c5054a453638/page.htm';
const archiveKey='xy-lei-radar-1';

export default function AcademicPage({lang:initialLang,initialIssues,offline=false}:{lang:Lang;initialIssues:Issue[];offline?:boolean}){
  const [lang,setLang]=useState(initialLang);
  const zh=lang==='zh', i=zh?0:1;
  const [active,setActive]=useState('top');
  const [issues,setIssues]=useState(initialIssues), [message,setMessage]=useState('');
  useEffect(()=>{
    try{
      const extra=localStorage.getItem(archiveKey);
      if(extra)setIssues(mergeIssues(readIssues(extra),initialIssues));
    }catch{ /* The bundled archive remains available without browser storage. */ }
    const controller=new AbortController();
    refreshRadar(initialIssues,controller.signal,updates=>{
      setIssues(current=>mergeIssues(current,updates));
    }).catch(error=>{if(!controller.signal.aborted)console.warn('Weekly archive unavailable',error)});
    function locate(){
      const current=links.filter(([id])=>(document.getElementById(id)?.getBoundingClientRect().top??999)<=140);
      setActive(current.at(-1)?.[0]??'top');
    }
    locate();
    window.addEventListener('scroll',locate,{passive:true});
    return ()=>{controller.abort();window.removeEventListener('scroll',locate)};
  },[initialIssues]);
  useEffect(()=>{
    document.documentElement.lang=zh?'zh-CN':'en';
    if(offline)document.title=zh?'雷享勇 | 水文与地球系统科学':'Xiangyong Lei | Hydrology & Earth System Science';
  },[zh,offline]);
  const otherLanguage=zh?'Switch to English':'切换为中文';
  const languageLabel=<><Icon name="globe" size={18}/>{zh?'EN':'中文'}</>;
  async function importIssues(file:File){
    try{
      if(file.size>16000000)throw Error('Oversized file');
      const added=readIssues(await file.text());
      const updated=mergeIssues(issues,added);
      setIssues(updated);
      try{
        localStorage.setItem(archiveKey,JSON.stringify(updated));
        setMessage(zh?'已在此浏览器更新周报。':'Archive updated in this browser.');
      }catch{setMessage(zh?'已导入，当前浏览器仅支持本次使用。':'Imported for this session only.')}
    }catch{setMessage(zh?'无法识别周报文件，已保留原有内容。':'Invalid digest. The previous archive is unchanged.')}
  }
  const published=papers.filter(p=>p.status!=='inpress').length;
  return <div className={'site '+lang} lang={zh?'zh-CN':'en'}>
    <a href="#publications" className="skip">{zh?'跳到论文列表':'Skip to publications'}</a>
    <header className="header">
      <div className="wrap head-inner">
        <a href="#top" className="brand" aria-label={zh?"雷享勇，回到首页":"Xiangyong Lei, home"}><Logo/><span>Xiangyong Lei</span></a>
        <nav id="navigation" aria-label={zh?'主要导航':'Main navigation'}>
          {links.map(([id,cn,en,icon])=><a key={id} href={'#'+id} aria-current={active===id?'location':undefined}>
            <Icon name={icon} size={18}/>{zh?cn:en}
          </a>)}
        </nav>
        {offline?<button className="language" onClick={()=>setLang(zh?'en':'zh')} aria-label={otherLanguage}>{languageLabel}</button>:
          <a className="language" href={(zh?'/en/':'/')+(active==='top'?'':'#'+active)} hrefLang={zh?'en':'zh-CN'} aria-label={otherLanguage}>{languageLabel}</a>}
      </div>
    </header>
    <main>
      <section className="hero" id="top">
        <Topography/>
        <div className="wrap hero-inner">
          <div className="bio">
            <div className="eyebrow"><i/>HYDROLOGY &amp; EARTH SYSTEM SCIENCE</div>
            <h1>{zh?'雷享勇':'Xiangyong Lei'}<span>{zh?'Xiangyong Lei':'雷享勇'}</span></h1>
            <p className="position">{zh?'副教授':'Associate Professor'}<i/>{zh?'福建师范大学地理科学学院':'School of Geographical Sciences, Fujian Normal University'}</p>
            <p className="about">{zh?'我研究全球变化下的陆面水文过程。通过对比流域观测与多模型模拟结果，我分析融雪期径流总量、峰值和时间分布的模拟偏差及其成因，并关注极端降水对洪水风险的影响。':'I study how global change affects land surface hydrology. I compare river observations with model simulations to understand why estimates of melt-season runoff volume, peak flow and timing differ. I also study how extreme rainfall affects flood risk.'}</p>
            <div className="contacts">
              <External to={facultyPage} cls="primary"><Icon name="campus"/>{zh?'学院个人主页':'Faculty profile'}</External>
              <External to={metrics.url} cls="secondary"><Icon name="cap" size={21}/>Google Scholar</External>
              <External to="https://orcid.org/0000-0002-9971-8615" cls="secondary"><span className="orcid">iD</span>ORCID</External>
              <External to={researchGate} cls="secondary"><span className="rg-mark" aria-hidden="true">R<sup>G</sup></span>ResearchGate</External>
            </div>
          </div>
          <div className="portrait"><div className="photo"><img src="/assets/portrait.webp" fetchPriority="high" width="1200" height="1548" alt={zh?'雷享勇个人近照':'Xiangyong Lei outdoors'}/></div></div>
        </div>
      </section>
      <section className="summary">
        <div className="wrap stat-row">
          <div className="source-note"><External to={metrics.url}><Icon name="cap" size={26}/> Google Scholar</External><small>{zh?'核验于 ':'Verified '}{metrics.date.replaceAll('-','.')}</small></div>
          {[[metrics.total,zh?'总引用次数':'Citations'],[metrics.h,zh?'h 指数':'h-index'],[metrics.i10,zh?'i10 指数':'i10-index']].map(([n,l])=><External key={l} to={metrics.url} cls="stat"><b>{n}</b><span>{l}</span></External>)}
          <a className="stat published" href="#publications"><b>{published}</b><span>{zh?'已发表论文':'Published works'}</span></a>
        </div>
      </section>
      <Research lang={lang}/>
      <Publications lang={lang} offline={offline}/>
      <section className="wrap block profile" id="journey">
        <div className="title-row"><h2>{zh?'学术经历':'Academic profile'}</h2></div>
        <div className="profile-grid">
          <div><h3>{zh?'工作与教育经历':'Appointments & education'}</h3>
            {profile.map(r=><div key={r[0]} className="event"><time>{r[0]} – {r[1+i]}</time><div>{r[3+i]}<b>{r[5+i]}</b></div></div>)}</div>
          <div id="service"><h3>{zh?'学术服务':'Peer review'}</h3>
            <p>{zh?'担任以下期刊的审稿人':'Reviewer for the following journals'}</p>
            <ul>{journals.map(s=><li key={s}>{s}</li>)}</ul>
          </div>
        </div>
        <details className="travels"><summary>{zh?'会议报告与学术交流':'Conference presentations'} <span>{conferences[lang].length}</span></summary>
          {conferences[lang].map(([date,name,place])=><div className="event" key={date+name}><time>{date}</time><div>{name}<b>{place}</b></div></div>)}
        </details>
        <p id="interests">{zh?'研究之外，我喜欢篮球、乒乓球、徒步和骑行。':'Away from research I enjoy basketball, table tennis, hiking and cycling.'}</p>
      </section>
      <Radar lang={lang} issues={issues} key={issues[0].end}/>
    </main>
    <footer id="contact"><div className="wrap">
      <div className="footer-inner"><div><h2>{zh?'联系与合作':'Contact'}</h2><External to={facultyPage} cls="email">{zh?'查看学院联系方式':'Contact via the faculty directory'}</External><p>{zh?'福建师范大学地理科学学院、碳中和未来技术学院 · 福州':'School of Geographical Sciences and School of Carbon Neutrality Future Technology, Fujian Normal University, Fuzhou'}</p></div>
      <div className="footer-links"><External to="https://orcid.org/0000-0002-9971-8615">ORCID</External><External to={metrics.url}>Google Scholar</External><External to={researchGate}>ResearchGate</External></div></div>
      <div className="footline"><small>© 2026 Xiangyong Lei</small>
        <div><label className="import">{zh?'导入雷达周报':'Import digest'}<input type="file" accept=".html,.json" onChange={e=>{const f=e.target.files?.[0];if(f)void importIssues(f);e.target.value=''}}/></label>
        <button onClick={()=>saveText('radar-'+issues[0].end+'.json',JSON.stringify(issues,null,2),'application/json')}>{zh?'导出周报':'Export digest'}</button><a href="#top">{zh?'回到顶部':'Back to top'}</a></div>
      </div>{message&&<p role="status">{message}</p>}
    </div></footer>
  </div>;
}
