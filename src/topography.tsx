// A decorative contour field. The curves do not represent surveyed terrain.
function contour(cx:number,cy:number,rx:number,ry:number,turn:number,phase:number){
  const pts = Array.from({length:36},(_,i)=>{
    const t=i*Math.PI/18;
    const r=1+.129*Math.sin(3*t+phase)+.093*Math.cos(5*t+.8*phase)+.05*Math.sin(7*t+.18*phase);
    const a=rx*r*Math.cos(t),b=ry*r*Math.sin(t);
    return [cx+a*Math.cos(turn)-b*Math.sin(turn),cy+a*Math.sin(turn)+b*Math.cos(turn)];
  });
  const mid=(i:number)=>pts[i].map((x,k)=>((x+pts[(i+1)%pts.length][k])/2).toFixed(1)).join(' ');
  return 'M'+mid(35)+pts.map((pt,i)=>'Q'+pt.map(x=>x.toFixed(1)).join(' ')+' '+mid(i)).join('')+'Z';
}
export function Topography(){
  return <svg className="terrain" preserveAspectRatio="xMidYMid slice" viewBox="0 0 1060 540" aria-hidden="true" fill="none">
    <g stroke="#71a8be" opacity=".34">
      {[[870,40,27,-.62],[318,467,23,-.74],[1015,495,16,.32],[218,-46,14,-.3]].map(([x,y,n,t],k)=>
        <g key={x}>{Array.from({length:n},(_,j)=><path key={j} strokeWidth={j%5===0?1.28:.8} d={contour(x-j*1.25,y+j*1.35,30+14*j,16+8.3*j,t,k*2.7+j*.09)}/>)}</g>)}
    </g>
    <path d="M492 -45C498 61 388 91 464 158S575 180 569 270 778 272 845 304 841 390 904 396 1018 329 1082 378" stroke="#a2d7e8" strokeWidth="12" strokeLinecap="round"/>
    <path d="M452 144C385 146 403 240 316 245S220 334 94 289M803 293C899 291 871 225 964 235S1003 268 1083 187M903 395Q945 416 957 481T1068 553" stroke="#add9e7" strokeWidth="4"/>
  </svg>;
}
export function StudyArt({kind}:{kind:number}){
  return <svg className="study-art" viewBox="0 0 112 70" stroke="currentColor" fill="none" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
    {kind===0?<><path d="m5 49 26-29 10 8L57 6l23 33 7-9 20 21M22 48l20-21M66 46l14-8"/><path fill="#b8e4ef" d="m42 27 15-21 16 23-12-6-5 8-4-9z"/><path d="M9 55h38c10 0 11-6 20-6h31M25 61h25c13 0 11-6 24-6h8M55 66c9-2 9-5 19-5"/></>:kind===1?<><path fill="#c9e8f0" d="m10 27 46-20 46 20-46 20z"/><path d="m10 36 46 20 46-20M10 45l46 20 46-20M24 21l46 20m-30-27 46 20M42 41l46-20M26 34l46-20"/><path strokeWidth="3" d="M29 27q6-7 17-2t15-1 21-1"/></>:<><path d="M13 43c-6-9 3-19 14-18 2-16 26-19 34-5q19-8 24 12c14-2 18 15 9 18H68"/><path d="M11 51q9-7 20 0t20 0 20 0M11 60q9-7 20 0t20 0 20 0 19 0"/><path strokeWidth="3" stroke="#0986a9" d="m32 33-4 7m17-7-4 7m17-7-4 7m17-7-4 7"/></>}
  </svg>;
}

