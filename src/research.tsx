'use client';

import {useRef,useState} from 'react';
import {Icon, type Lang} from './components';
import {StudyArt} from './topography';
import papers from './papers.json';

type Text = [string,string];
function study(doi:string,cn:string,en=cn){
  const paper=papers.find(p=>p.url==='https://doi.org/'+doi);
  if(!paper)throw new Error('Missing paper '+doi);
  return {...paper,label:[cn,en]};
}
const hess1=study('10.5194/hess-30-5343-2026','HESS · Part 1');
const hess2=study('10.5194/hess-30-7121-2026','HESS · Part 2');
const jh=study('10.1016/j.jhydrol.2025.132686','Journal of Hydrology');
const csb=study('10.1360/TB-2023-0091','科学通报','Chinese Science Bulletin');
const frontiers=study('10.3389/fenvs.2022.921658','Frontiers in Environmental Science');
const ecology=study('10.13287/j.1001-9332.202109.017','应用生态学报','Chinese Journal of Applied Ecology');
const regional=study('10.1016/j.ejrh.2021.100920','Journal of Hydrology: Regional Studies');

type Paper=ReturnType<typeof study>;
type Panel={src:string;paper:Paper;number:number;topic:Text;caption:Text};
type Area={heading:Text;intro:Text;studies:Paper[];figures:Panel[]};
const areas:Area[]=[
  {
    heading:['融雪径流与流域异质性','Snowmelt and basin heterogeneity'],
    intro:['基于北半球 1,455 个积雪主导流域的观测资料，分析地形和植被的空间异质性与融雪期径流总量、峰值和径流质心时间模拟偏差的关系。','I examine how terrain and vegetation heterogeneity relate to errors in melt-season runoff volume, peak flow and the date by which half the runoff has occurred across 1,455 snow-dominated basins in the Northern Hemisphere.'],
    studies:[hess1,hess2],
    figures:[
      {src:'/assets/hess.webp',paper:hess1,number:3,topic:['流域特征','Basin attributes'],
        caption:['1,455 个流域的地形、植被与综合复杂度指数（CI）','Topography, vegetation and the integrated complexity index (CI) across 1,455 basins']},
      {src:'/assets/hess-seven.webp',paper:hess1,number:7,topic:['模拟偏差','Model biases'],
        caption:['不同流域复杂度下融雪期径流总量、峰值和径流质心时间的模拟偏差','Biases in melt-season runoff volume, peak flow and timing across levels of basin complexity']}
    ]
  },
  {
    heading:['陆面过程与模型不确定性','Land processes and model uncertainty'],
    intro:['结合多物理方案集合与径流观测，区分气象驱动和过程参数化对径流模拟不确定性的贡献，检验模型在不同流域的稳健性。','I combine multi-physics ensembles with observations to separate the contributions of forcing and parameterizations to runoff uncertainty and test model robustness across basins.'],
    studies:[jh,csb,hess2],
    figures:[
      {src:'/assets/jh.webp',paper:jh,number:4,topic:['敏感性分析','Sensitivity'],
        caption:['雅鲁藏布江流域 Noah-MP 径流模拟对气象驱动和过程参数化方案的敏感性','Sensitivity of Noah-MP runoff simulations to meteorological forcing and process parameterizations in the Upper Brahmaputra basin']},
      {src:'/assets/noah.webp',paper:csb,number:4,topic:['月径流对比','Monthly runoff'],
        caption:['雅鲁藏布江四个子流域的实测月径流与 Noah-MP 不同参数化方案的模拟结果','Observed and simulated monthly runoff under different Noah-MP parameterizations in four Yarlung Zangbo subbasins']}
    ]
  },
  {
    heading:['极端降水与洪水风险','Precipitation extremes and flood risk'],
    intro:['评估再分析资料对极端降水的刻画能力，研究极端降水的时空变化及流域对暴雨的响应，关注东南沿海台风暴雨与洪涝风险。','I evaluate how well reanalyses capture precipitation extremes and study how changes in heavy rainfall translate into flood risk, particularly during typhoons in southeastern China.'],
    studies:[frontiers,ecology,regional],
    figures:[
      {src:'/assets/frontiers.webp',paper:frontiers,number:3,topic:['ERA5 评估','ERA5 evaluation'],
        caption:['1979—2020 年 ERA5 对中国九项极端降水指数的综合误差（DISO）空间分布','Spatial distribution of DISO scores for nine ERA5 extreme precipitation indices across China, 1979–2020']},
      {src:'/assets/poyang.webp',paper:ecology,number:4,topic:['鄱阳湖流域','Poyang Lake'],
        caption:['1959—2019 年鄱阳湖流域汛期与非汛期最大 1 日和连续 5 日降水量的变化趋势','Trends in maximum 1-day and 5-day precipitation during flood and non-flood seasons in the Poyang Lake basin, 1959–2019']}
    ]
  }
];

function AreaColumn({area,lang,order}:{area:Area;lang:Lang;order:number}){
  const zh=lang==='zh', i=zh?0:1;
  const [index,choose]=useState(0);
  const [viewing,setViewing]=useState(false);
  const [full,setFull]=useState(false);
  const dialog=useRef<HTMLDialogElement>(null);
  const {paper,src,number,caption}=area.figures[index];
  const source=paper.label[i]+' '+paper.year+' · '+(zh?'图 ':'Fig. ')+number;
  const author=paper===csb?(zh?'杨恒等':'Yang et al.'):(zh?'雷享勇等':'Lei et al.');
  const label=area.heading[i];
  const enlarge=()=>{setViewing(true);dialog.current?.showModal()};
  return <article className="area">
    <h3><StudyArt kind={order}/>{label}</h3>
    <p>{area.intro[i]}</p>
    <figure>
      <div className="figure-tabs" role="group" aria-label={label+(zh?'配图':' figures')}>
        {area.figures.map((fig,n)=><button key={fig.src} aria-pressed={index===n} onClick={()=>choose(n)}>{fig.topic[i]}</button>)}
        <button className="magnify" aria-haspopup="dialog" onClick={enlarge}><Icon name="zoom" size={16}/>{zh?'放大':'Zoom'}</button>
      </div>
      <button className="figure-view" aria-haspopup="dialog" aria-label={(zh?'放大查看':'Enlarge ')+caption[i]} onClick={enlarge}>
        <img loading="lazy" decoding="async" src={src} alt={caption[i]}/>
      </button>
      <figcaption aria-live="polite">{caption[i]}<small>{source}</small></figcaption>
    </figure>
    <div className="selected-papers">
      <h4>{zh?'代表论文':'Selected papers'}</h4>
      {area.studies.map(p=><a key={p.url} href={p.url} target="_blank" rel="noopener noreferrer" title={p.title}>
        <span>{p.label[i]}</span><time>{p.year}</time><Icon name="link" size={15}/>
      </a>)}
    </div>
    <dialog className="figure-dialog" ref={dialog} aria-label={caption[i]}
      onClick={e=>{if(e.target===e.currentTarget)e.currentTarget.close()}}
      onClose={()=>{setViewing(false);setFull(false)}}>
      <div className="viewer-tools">
        <button onClick={()=>dialog.current?.close()} aria-label={zh?'关闭':'Close'}><Icon name="close" size={22}/></button>
        <button aria-pressed={full} onClick={()=>setFull(!full)}><Icon name="zoom" size={16}/>{full?(zh?'适合窗口':'Fit to window'):(zh?'原始尺寸':'Actual size')}</button>
        <a href={paper.url} target="_blank" rel="noopener noreferrer">{zh?'论文原文':'Full article'}<Icon name="link" size={16}/></a>
      </div>
      {viewing&&<div className={'viewer-image'+(full?' actual':'')} tabIndex={0}>
        <img src={src} alt={caption[i]}/>
      </div>}
      <div className="viewer-credit">{caption[i]}<small>{author} · {source}
        {(paper===hess1||paper===frontiers)&&<> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a></>}
      </small></div>
    </dialog>
  </article>;
}

export function Research({lang}:{lang:Lang}){
  return <section id="research" className="wrap block focus">
    <div className="title-row"><h2>{lang==='zh'?'研究方向':'Research areas'}</h2></div>
    <div className="areas">{areas.map((area,order)=><AreaColumn key={area.heading[0]} area={area} lang={lang} order={order}/>)}</div>
  </section>;
}
