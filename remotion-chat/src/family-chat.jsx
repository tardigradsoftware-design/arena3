import React from 'react';
import { AbsoluteFill, Audio, staticFile, spring, useCurrentFrame, useVideoConfig, interpolate } from 'remotion';

export const FPS = 30;
export const VIDEO_DURATION = 1080; // 36 seconds

const messages = [
  { start: 45, file: 'a1.mp3', side: 'out', time: '14:02', text: 'Babam aile grubuna sadece “Tamam.” yazdı. Evde bir şey olacak.' },
  { start: 225, file: 'b1.mp3', side: 'in', time: '14:03', text: 'Tamam yazmış işte, ne olabilir ki? Bu kadar korkmana gerek yok.' },
  { start: 345, file: 'a2.mp3', side: 'out', time: '14:04', text: 'Annem üç dakikadır cevap vermiyor. Dur, yazıyor… Üç nokta çıktı!' },
  { start: 555, file: 'b2.mp3', side: 'in', time: '14:04', text: 'Kanka, bu sessizlik normal değil. Telefonu bırak, evden çık!' },
  { start: 690, file: 'a3.mp3', side: 'out', time: '14:05', text: 'Mesaj geldi: “Bu akşam brokoli var.” Babam da yazdı: “Ben pizza söyledim.” Brokolili pizza demiş…' },
  { start: 945, file: 'b3.mp3', side: 'in', time: '14:05', text: 'Kaç, daha vaktin var! Bir de aile grubundan çıkabiliyor muyuz?' },
];

const doodleSvg = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="132" height="132" viewBox="0 0 132 132"><g fill="none" stroke="#8da69a" stroke-opacity=".08" stroke-width="2"><circle cx="22" cy="28" r="9"/><path d="M70 18l12 8-10 10-12-8zM106 71c-8-7-18 0-13 8 5 7 14 4 13-8zm-76 47c1-10 14-13 18-3M57 68l9 9 8-9M103 113l10-10m-7-30l11 8M31 79l9-6 4 10-9 6z"/><path d="M4 4l8 5m56 96l9 8m42-83l8 6M15 103l8 5"/></g></svg>`)}`;

function Header() {
  return <>
    <div style={{height:30, display:'flex', alignItems:'center', justifyContent:'space-between', padding:'0 26px', fontSize:15, fontWeight:700, color:'#fff', background:'#075e54'}}>
      <span>14:05</span><div style={{display:'flex', gap:7, alignItems:'center'}}><span style={{fontSize:13}}>● ● ●</span><span>▮▮▮</span><span style={{border:'1px solid #fff', borderRadius:3, width:22, height:11, display:'inline-flex', alignItems:'center', padding:1}}><i style={{display:'block',width:'72%',height:'100%',background:'#fff',borderRadius:1}} /></span></div>
    </div>
    <div style={{height:79, background:'#075e54', color:'white', display:'flex', alignItems:'center', padding:'0 19px', gap:14, boxShadow:'0 2px 4px #0002'}}>
      <span style={{fontSize:31, lineHeight:1, marginRight:1}}>‹</span>
      <div style={{width:48,height:48,borderRadius:'50%',background:'#d9e8e1',display:'grid',placeItems:'center',color:'#35655c',fontWeight:800,fontSize:17,position:'relative'}}>
        <span style={{position:'absolute',top:10,left:11,fontSize:12}}>●</span><span style={{position:'absolute',top:10,right:11,fontSize:12}}>●</span><span style={{position:'absolute',bottom:8,fontSize:17}}>●</span>
      </div>
      <div style={{flex:1,minWidth:0}}><div style={{fontSize:23,fontWeight:650,letterSpacing:'-.3px'}}>Mert</div><div style={{fontSize:13,color:'#d5e7df',marginTop:2}}>çevrimiçi</div></div>
      <svg width="27" height="27" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/></svg>
      <svg width="27" height="27" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><path d="M5 4c0 8 7 15 15 15l2-4-5-3-2 2c-2-1-4-3-5-5l2-2-3-5-4 2z"/></svg>
      <span style={{fontSize:24,marginLeft:5}}>⋮</span>
    </div>
  </>;
}

function getHeight(text) {
  const lines = Math.max(2, Math.ceil(text.length / 31));
  return Math.max(98, 53 + lines * 37);
}

function Bubble({message, frame, index}) {
  const {fps} = useVideoConfig();
  const local = Math.max(0, frame - message.start);
  const scale = spring({frame: local, fps, config:{damping:16, stiffness:180, mass:.65}});
  const opacity = interpolate(local,[0,7],[0,1],{extrapolateRight:'clamp'});
  const h = getHeight(message.text);
  return <div style={{
    position:'absolute', top:message.top, left:message.side==='in'?17:'auto', right:message.side==='out'?16:'auto',
    width:'fit-content', maxWidth:'86%', minWidth:160,
    padding:'15px 16px 10px', borderRadius:message.side==='in'?'4px 17px 17px 17px':'17px 4px 17px 17px',
    background:message.side==='in'?'#fff':'#d9fdd3', color:'#172124',
    boxShadow:'0 1px 1.5px #0002', transform:`translateY(${(1-scale)*15}px) scale(${0.975+scale*.025})`, transformOrigin:message.side==='in'?'left top':'right top', opacity,
    minHeight:h, fontSize:26, lineHeight:1.24, fontWeight:430, letterSpacing:'-.25px',
  }}>
    <div>{message.text}</div>
    <div style={{display:'flex',justifyContent:'flex-end',alignItems:'center',gap:5,fontSize:13,color:'#778782',marginTop:8,lineHeight:1}}>
      <span>{message.time}</span>{message.side==='out'&&<span style={{color:'#53a8e5',fontSize:15,fontWeight:800}}>✓✓</span>}
    </div>
  </div>;
}

function Composer() {
  return <div style={{position:'absolute',bottom:0,left:0,right:0,height:79,background:'#f0f2f3',display:'flex',alignItems:'center',gap:11,padding:'10px 13px'}}>
    <span style={{fontSize:28,color:'#64746e',fontWeight:300}}>＋</span>
    <div style={{flex:1,height:49,borderRadius:25,background:'#fff',display:'flex',alignItems:'center',padding:'0 17px',color:'#8b9692',fontSize:18}}>Mesaj yaz</div>
    <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="#65766e" strokeWidth="1.7"><rect x="5" y="3" width="14" height="18" rx="3"/><circle cx="12" cy="10" r="3"/><path d="M8 18c1-3 7-3 8 0"/></svg>
    <div style={{width:43,height:43,borderRadius:'50%',background:'#087e70',display:'grid',placeItems:'center',color:'#fff',fontSize:21}}>🎙</div>
  </div>;
}

export const ChatVideo = () => {
  const frame = useCurrentFrame();
  const visible = messages.filter((m)=>frame >= m.start);
  const display = visible.slice(-4);
  const heights = display.map((m)=>getHeight(m.text)+12);
  const total = heights.reduce((a,b)=>a+b,0);
  let cursor = Math.max(22, 944-total);
  const placed = display.map((m,i)=>{
    const item = {...m,top:cursor};
    cursor += heights[i];
    return item;
  });
  const hookOpacity = interpolate(frame,[0,20,90,115],[1,1,0,0],{extrapolateRight:'clamp'});
  return <AbsoluteFill style={{background:'#e7e1d6',fontFamily:'Arial, Helvetica, sans-serif',overflow:'hidden'}}>
    <Header />
    <div style={{position:'absolute',top:109,bottom:79,left:0,right:0,backgroundColor:'#e7e1d6',backgroundImage:`url("${doodleSvg}")`,backgroundSize:'132px 132px',overflow:'hidden'}}>
      <div style={{position:'absolute',top:16,left:'50%',transform:'translateX(-50%)',padding:'8px 15px',borderRadius:12,background:'#fff9',fontSize:14,color:'#5c6861',fontWeight:700,letterSpacing:'.2px',whiteSpace:'nowrap',opacity:hookOpacity}}>AİLE GRUBUNDA TEHLİKELİ SESSİZLİK</div>
      {placed.map((m,i)=><Bubble key={m.file} message={m} frame={frame} index={i} />)}
    </div>
    <Composer />
    <Audio src={staticFile('audio/master.wav')} />
  </AbsoluteFill>;
};
