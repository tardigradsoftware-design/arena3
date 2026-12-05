import React from 'react';
import { AbsoluteFill, Audio, staticFile, spring, useCurrentFrame, useVideoConfig, interpolate } from 'remotion';
import timing from './cat-chat-timeline.json';

export const FPS = 30;
const starts = Object.fromEntries(timing.timeline.map(({id,startFrame})=>[id,startFrame]));
export const VIDEO_DURATION = timing.videoFrames;

const messages = [
  { id:'p01', start:starts.p01, side:'out', time:'11:00', text:'Mert, saat 11 oldu, ofiste yoksun. Hayırdır?' },
  { id:'m01', start:starts.m01, side:'in', time:'11:00', text:'Patron günaydın, çok özür dilerim, evden çıkamıyorum şu an.' },
  { id:'p02', start:starts.p02, side:'out', time:'11:01', text:'Neden, kapı mı kilitli kaldı?' },
  { id:'m02', start:starts.m02, side:'in', time:'11:01', text:'Hayır patron, kapının önünde bir kedi oturuyor.' },
  { id:'p03', start:starts.p03, side:'out', time:'11:01', text:'Kedi mi? Yanından geçip gitsene kardeşim!' },
  { id:'m03', start:starts.m03, side:'in', time:'11:02', text:'Geçemiyorum, göz göze geldik. Bana çok ciddi bakıyor, sanki apartman yöneticisi oymuş gibi.' },
  { id:'p04', start:starts.p04, side:'out', time:'11:02', text:'Mert şaka mı yapıyorsun? Kedi yüzünden işe mi gelmiyorsun?' },
  { id:'m04', start:starts.m04, side:'in', time:'11:03', text:'Patron, sen bu kediyi görmedin. Az önce ayakkabımın içine oturdu, sağ ayakkabımı resmen sahiplendi.' },
  { id:'p05', start:starts.p05, side:'out', time:'11:03', text:'Başka ayakkabı giy o zaman!' },
  { id:'m05', start:starts.m05, side:'in', time:'11:04', text:'Diğerinin üstünde de uyuyor. Az önce biraz peynir verdim, yedi ama kapıyı hâlâ bırakmıyor.' },
  { id:'p06', start:starts.p06, side:'out', time:'11:04', text:'Peki, ne zaman geleceksin ofise?' },
  { id:'m06', start:starts.m06, side:'in', time:'11:05', text:'Kedi ne zaman kalkarsa patron. Şu an gerindi, galiba öğle uykusuna geçiyor.' },
  { id:'p07', start:starts.p07, side:'out', time:'11:05', text:'Fotoğrafını at bakayım şunun.' },
  { id:'m07', start:starts.m07, side:'in', time:'11:05', text:'Attım patron, altındaki benim spor ayakkabım.', photo:true },
  { id:'p08', start:starts.p08, side:'out', time:'11:06', text:'Tamam, bu bakışla ben bile dışarı çıkamam. Bugün evden çalış. Paşaya da benden bir kutu yaş mama al.' },
  { id:'m08', start:starts.m08, side:'in', time:'11:06', text:'Çok sağ olun patron, kendisi de onayladı, şu an mırlıyor!' },
];

const doodleSvg = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="132" height="132" viewBox="0 0 132 132"><g fill="none" stroke="#8da69a" stroke-opacity=".08" stroke-width="2"><circle cx="22" cy="28" r="9"/><path d="M70 18l12 8-10 10-12-8zM106 71c-8-7-18 0-13 8 5 7 14 4 13-8zm-76 47c1-10 14-13 18-3M57 68l9 9 8-9M103 113l10-10m-7-30l11 8M31 79l9-6 4 10-9 6z"/><path d="M4 4l8 5m56 96l9 8m42-83l8 6M15 103l8 5"/></g></svg>`)}`;

function Header() {
  return <>
    <div style={{height:30,display:'flex',alignItems:'center',justifyContent:'space-between',padding:'0 26px',fontSize:15,fontWeight:700,color:'#fff',background:'#075e54'}}>
      <span>10:59</span><div style={{display:'flex',gap:7,alignItems:'center'}}><span style={{fontSize:13}}>● ● ●</span><span>▮▮▮</span><span style={{border:'1px solid #fff',borderRadius:3,width:22,height:11,display:'inline-flex',alignItems:'center',padding:1}}><i style={{display:'block',width:'72%',height:'100%',background:'#fff',borderRadius:1}} /></span></div>
    </div>
    <div style={{height:79,background:'#075e54',color:'white',display:'flex',alignItems:'center',padding:'0 19px',gap:14,boxShadow:'0 2px 4px #0002'}}>
      <span style={{fontSize:31,lineHeight:1,marginRight:1}}>‹</span>
      <div style={{width:48,height:48,borderRadius:'50%',background:'#d7e7e0',display:'grid',placeItems:'center',color:'#35655c',fontWeight:800,fontSize:21}}>M</div>
      <div style={{flex:1,minWidth:0}}><div style={{fontSize:23,fontWeight:650,letterSpacing:'-.3px'}}>Mert</div><div style={{fontSize:13,color:'#d5e7df',marginTop:2}}>çevrimiçi</div></div>
      <svg width="27" height="27" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/></svg>
      <svg width="27" height="27" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><path d="M5 4c0 8 7 15 15 15l2-4-5-3-2 2c-2-1-4-3-5-5l2-2-3-5-4 2z"/></svg>
      <span style={{fontSize:24,marginLeft:5}}>⋮</span>
    </div>
  </>;
}

function CatShoePhoto() {
  return <svg viewBox="0 0 640 390" style={{display:'block',width:'100%',height:250,borderRadius:10,background:'#e8d8c6'}} aria-label="Bir kedinin spor ayakkabının üstüne oturduğu fotoğraf">
    <defs>
      <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#e7d9c9"/><stop offset="1" stopColor="#c7b6a4"/></linearGradient>
      <linearGradient id="shoe" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#4e6f80"/><stop offset="1" stopColor="#233a4c"/></linearGradient>
      <linearGradient id="fur" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#d9c5a7"/><stop offset="1" stopColor="#a68f73"/></linearGradient>
    </defs>
    <rect width="640" height="390" fill="url(#wall)"/>
    <path d="M0 291 Q160 266 320 294 T640 278 V390 H0Z" fill="#b7a18c"/>
    <path d="M68 320 Q117 286 195 292 L265 303 Q313 306 357 332 L425 348 Q444 356 433 375 H104 Q73 369 68 350Z" fill="url(#shoe)" stroke="#192d3a" strokeWidth="7"/>
    <path d="M89 350 Q204 364 423 356 L432 374 Q429 384 404 384 H112 Q83 381 80 368Z" fill="#e9e5db" stroke="#394958" strokeWidth="5"/>
    <path d="M142 309 L205 325 M162 300 L228 320 M185 296 L249 318" stroke="#d7e0dd" strokeWidth="8" strokeLinecap="round"/>
    <path d="M252 199 Q272 143 339 150 Q402 160 418 216 Q436 265 383 297 Q342 319 273 292 Q230 273 252 199Z" fill="url(#fur)" stroke="#76614c" strokeWidth="7"/>
    <ellipse cx="333" cy="212" rx="80" ry="68" fill="#d8c4a8" stroke="#76614c" strokeWidth="7"/>
    <path d="M274 166 L278 115 Q281 99 295 113 L324 152 M348 151 L380 115 Q396 100 399 120 L394 170" fill="#c3aa89" stroke="#76614c" strokeWidth="7" strokeLinejoin="round"/>
    <path d="M281 129 Q291 122 303 148 M373 148 Q386 126 394 127" stroke="#e9b0a4" strokeWidth="8" strokeLinecap="round"/>
    <ellipse cx="309" cy="211" rx="8" ry="12" fill="#27352f"/><ellipse cx="359" cy="211" rx="8" ry="12" fill="#27352f"/>
    <path d="M328 231 Q334 224 341 231 Q338 239 334 240 Q330 239 328 231Z" fill="#8f5f63"/>
    <path d="M334 240 Q329 253 318 248 M335 240 Q340 253 350 248" fill="none" stroke="#684d45" strokeWidth="4" strokeLinecap="round"/>
    <path d="M278 234 L226 223 M282 247 L225 249 M385 234 L436 222 M384 248 L440 258" stroke="#fff7e9" strokeWidth="3" strokeLinecap="round"/>
    <ellipse cx="300" cy="274" rx="28" ry="12" fill="#c7ad8e"/><ellipse cx="366" cy="278" rx="28" ry="12" fill="#c7ad8e"/>
    <path d="M390 286 Q460 299 443 335 Q433 355 406 347" fill="none" stroke="#a58c6d" strokeWidth="13" strokeLinecap="round"/>
    <rect x="20" y="18" width="600" height="352" rx="12" fill="none" stroke="#ffffff" strokeOpacity=".55" strokeWidth="5"/>
    <text x="24" y="44" fontFamily="Arial" fontSize="18" fill="#fff" opacity=".9">11:05</text>
  </svg>;
}

function getHeight(message) {
  const lines = Math.max(1,Math.ceil(message.text.length/37));
  return 56 + lines*34 + (message.photo ? 274 : 0);
}

function Bubble({message,frame}) {
  const {fps}=useVideoConfig();
  const local=Math.max(0,frame-message.start);
  const scale=spring({frame:local,fps,config:{damping:16,stiffness:180,mass:.65}});
  const opacity=interpolate(local,[0,7],[0,1],{extrapolateRight:'clamp'});
  return <div style={{position:'absolute',top:message.top,left:message.side==='in'?17:'auto',right:message.side==='out'?16:'auto',width:'fit-content',maxWidth:'88%',minWidth:170,padding:'13px 14px 9px',borderRadius:message.side==='in'?'4px 16px 16px 16px':'16px 4px 16px 16px',background:message.side==='in'?'#fff':'#d9fdd3',color:'#172124',boxShadow:'0 1px 1.5px #0002',transform:`translateY(${(1-scale)*15}px) scale(${.975+scale*.025})`,transformOrigin:message.side==='in'?'left top':'right top',opacity,minHeight:getHeight(message),fontSize:24,lineHeight:1.24,fontWeight:430,letterSpacing:'-.2px'}}>
    {message.photo&&<div style={{marginBottom:10,overflow:'hidden',borderRadius:10}}><CatShoePhoto /></div>}
    <div>{message.text}</div>
    <div style={{display:'flex',justifyContent:'flex-end',alignItems:'center',gap:5,fontSize:13,color:'#778782',marginTop:8,lineHeight:1}}><span>{message.time}</span>{message.side==='out'&&<span style={{color:'#53a8e5',fontSize:15,fontWeight:800}}>✓✓</span>}</div>
  </div>;
}

function Composer() {
  return <div style={{position:'absolute',bottom:0,left:0,right:0,height:79,background:'#f0f2f3',display:'flex',alignItems:'center',gap:11,padding:'10px 13px'}}>
    <span style={{fontSize:28,color:'#64746e',fontWeight:300}}>＋</span><div style={{flex:1,height:49,borderRadius:25,background:'#fff',display:'flex',alignItems:'center',padding:'0 17px',color:'#8b9692',fontSize:18}}>Mesaj yaz</div>
    <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="#65766e" strokeWidth="1.7"><rect x="5" y="3" width="14" height="18" rx="3"/><circle cx="12" cy="10" r="3"/><path d="M8 18c1-3 7-3 8 0"/></svg><div style={{width:43,height:43,borderRadius:'50%',background:'#087e70',display:'grid',placeItems:'center',color:'#fff',fontSize:21}}>🎙</div>
  </div>;
}

export const ChatVideo = () => {
  const frame=useCurrentFrame();
  const visible=messages.filter(m=>frame>=m.start);
  const display=visible.slice(-4);
  const heights=display.map(m=>getHeight(m)+11);
  const total=heights.reduce((a,b)=>a+b,0);
  let cursor=Math.max(22,944-total);
  const placed=display.map((m,i)=>{const x={...m,top:cursor};cursor+=heights[i];return x;});
  const hookOpacity=interpolate(frame,[0,18,90,110],[1,1,0,0],{extrapolateRight:'clamp'});
  return <AbsoluteFill style={{background:'#e7e1d6',fontFamily:'Arial, Helvetica, sans-serif',overflow:'hidden'}}>
    <Header />
    <div style={{position:'absolute',top:109,bottom:79,left:0,right:0,backgroundColor:'#e7e1d6',backgroundImage:`url("${doodleSvg}")`,backgroundSize:'132px 132px',overflow:'hidden'}}>
      <div style={{position:'absolute',top:16,left:'50%',transform:'translateX(-50%)',padding:'8px 15px',borderRadius:12,background:'#fff9',fontSize:15,color:'#5c6861',fontWeight:700,letterSpacing:'.2px',whiteSpace:'nowrap',opacity:hookOpacity}}>SAAT 11. MERT HÂLÂ EVDE.</div>
      {placed.map(m=><Bubble key={m.id} message={m} frame={frame} />)}
    </div>
    <Composer />
    <Audio src={staticFile('audio/new-master.wav')} />
  </AbsoluteFill>;
};
