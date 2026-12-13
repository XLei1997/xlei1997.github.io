import type { ReactNode } from 'react';

export type Lang = 'zh' | 'en';
export const metrics = {date: '2026-12-13', total: 406, h: 9, i10: 9, url: 'https://scholar.google.com/citations?user=69GoNdYAAAAJ&hl=en'};
const symbols = {
  campus: <path d="m2 8 10-6 10 6H2Zm3 3v7m5-7v7m4-7v7m5-7v7M2 21h20"/>,
  mountains: <path d="m2 19 8-15 5 9 3-5 5 11H2Zm5-9 3 1 2-2"/> ,
  papers: <><path d="M6 2h10l5 5v13H6zM16 2v5h5M10 11h7m-7 4h5M2 6v17h15"/></>,
  zoom: <><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M10 7v6m-3-3h6"/></>,
  mail: <><rect x="2.5" y="4.5" width="19" height="15" rx="2.5"/><path d="m4 6 8 6 8-6"/></>,
  cap: <><path d="M1 8.8 12 3l11 5.8L12 14zM5 11v6q7 5 14 0v-6M22 9v7"/></>,
  search: <><circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/></>,
  download: <path d="M12 3v12m-4-4 4 4 4-4M4 15v5h16v-5"/>,
  radar: <><path d="M15 3a9.4 9.4 0 1 0 6 6m-8-1.9A5 5 0 1 0 17 11M12 12l9-9"/><circle cx="12" cy="12" r="1"/></>,
  menu: <path d="M3 5h18M3 12h18M3 19h18"/>,
  close: <path d="m5 5 14 14M5 19 19 5"/>,
  tick: <path d="m5 12 5 5L20 6"/>,
  down: <path d="m6 9 6 6 6-6"/>,
  book: <><path d="M4 5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v16l-8-5-8 5z"/></>,
  link: <path d="M9 7H7a5 5 0 0 0 0 10h2m6 0h2a5 5 0 0 0 0-10h-2M7 12h10"/>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/></>,
  globe: <><circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4" ry="9.5"/><path d="M2.5 12h19"/></>,
  location: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/></>,
};
export function Icon({name,size=19}:{name:keyof typeof symbols, size?:number}){
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{symbols[name]}</svg>;
}
export function Select({value,label,onChange,children}:{value:string,label:string,onChange:(v:string)=>void,children:ReactNode}){
  return <div className="select"><select aria-label={label} value={value} onChange={e=>onChange(e.target.value)}>{children}</select><Icon name="down" size={16}/></div>;
}
export function External({to,children,cls=''}:{to:string,children:ReactNode,cls?:string}){
  return <a className={cls} href={to} target="_blank" rel="noopener noreferrer">{children}</a>;
}
export function Finder({value,set,placeholder}:{value:string,set:(q:string)=>void,placeholder:string}){
  return <label className="search"><Icon name="search"/><input type="search" aria-label={placeholder} placeholder={placeholder} value={value} onChange={e=>set(e.target.value)}/></label>;
}
export function saveText(file:string,text:string,mime='text/plain'){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([text],{type:mime+';charset=utf-8'}));
  a.download=file;
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),5000);
}
export function Logo(){
  return <svg className="logo" width="47" height="40" viewBox="0 0 48 40" aria-hidden="true" fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d="m3 22 14-19 9 12 6-8 13 15" stroke="#124571" strokeWidth="3.3"/>
    <path d="m10 13 6 1 4-4 2.5.5M28.5 12l4 2 4-1" stroke="#124571" strokeWidth="2.2"/>
    <path d="M3 26q9-6 21 0t21 0M6 32q8-5 18 0t18 0" stroke="#0389ac" strokeWidth="3.4"/>
  </svg>;
}

