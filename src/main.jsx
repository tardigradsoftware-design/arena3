import React, {useEffect, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Player} from '@remotion/player';
import {ChatVideo} from '../remotion-chat/src/video.jsx';
import activeStory from '../remotion-chat/src/santaj-story.json';
import './styles.css';

const FPS = activeStory.fps;
const VIDEO_DURATION = activeStory.durationInFrames;

const scenes = [
  {frame:0, stamp:'00:00', title:'Şantaj'},
  {frame:661, stamp:'00:22', title:'Karşı teklif'},
  {frame:1539, stamp:'00:51', title:'Benim, Seda!'},
  {frame:2190, stamp:'01:13', title:'Kapıcı Haydar abi'},
];

const ACTIVE_INPUT_PROPS = {dialogueSrc: null, storyData: activeStory, uiSounds: true, contactName: activeStory.contactName};

function Icon({name,size=20}) {
  if(name==='pause') return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="currentColor"><path d="M7 5h4v14H7zm6 0h4v14h-4z"/></svg>;
  if(name==='volume') return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9a4 4 0 0 1 0 6m2-9a8 8 0 0 1 0 12"/></svg>;
  if(name==='mute') return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 9v6h4l5 4V5L8 9zM17 9l5 6m0-6-5 6"/></svg>;
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="currentColor"><path d="m8 5 12 7-12 7z"/></svg>;
}
function formatClock(frame){const secs=Math.max(0,Math.floor(frame/FPS));return `${String(Math.floor(secs/60)).padStart(2,'0')}:${String(secs%60).padStart(2,'0')}`;}

function App(){
  const playerRef=useRef(null);
  const [frame,setFrame]=useState(0);
  const [playing,setPlaying]=useState(false);
  const [started,setStarted]=useState(false);
  const [muted,setMuted]=useState(false);
  const [error,setError]=useState('');

  useEffect(()=>{
    const player=playerRef.current;if(!player)return;
    const onFrame=e=>setFrame(e.detail.frame);
    const onPlay=()=>setPlaying(true),onPause=()=>setPlaying(false),onEnded=()=>setPlaying(false);
    const onError=e=>setError(e.detail.error?.message||'Önizleme yüklenemedi.');
    player.addEventListener('frameupdate',onFrame);player.addEventListener('seeked',onFrame);
    player.addEventListener('play',onPlay);player.addEventListener('pause',onPause);player.addEventListener('ended',onEnded);player.addEventListener('error',onError);
    return ()=>{player.removeEventListener('frameupdate',onFrame);player.removeEventListener('seeked',onFrame);player.removeEventListener('play',onPlay);player.removeEventListener('pause',onPause);player.removeEventListener('ended',onEnded);player.removeEventListener('error',onError);};
  },[]);

  function togglePlayback(){
    const player=playerRef.current;if(!player)return;
    if(player.isPlaying()){player.pause();return;}
    if(!started||player.getCurrentFrame()>=VIDEO_DURATION-2){player.seekTo(0);setFrame(0);}
    setStarted(true);player.play();
  }
  function seekTo(target){const player=playerRef.current;if(!player)return;const next=Math.max(0,Math.min(VIDEO_DURATION-1,Math.round(target)));setStarted(true);player.seekTo(next);setFrame(next);}
  function toggleSound(){const player=playerRef.current;if(!player)return;if(player.isMuted()){player.unmute();setMuted(false);}else{player.mute();setMuted(true);}}

  const sceneIndex=Math.max(0,scenes.findLastIndex(s=>frame>=s.frame));
  const progress=100*frame/(VIDEO_DURATION-1);
  return <div className="site">
    <header className="site-header">
      <div className="header-inner">
        <div className="brand"><span className="brand-mark">ms.</span><span>Mesaj Stüdyosu</span></div>
        <span className="project-label">Şantajcıya Ters Köşe <i/> 9:16 taslak</span>
        <span className="header-state"><span className="live-dot"/> Önizleme</span>
      </div>
    </header>

    <main className="layout">
      <section className="story-column">
        <div className="eyebrow"><span/> SESLİ SOHBET VİDEOSU</div>
        <h1>100 bin lira<br/><em>atmazsan…</em></h1>
        <p className="story-description">Tarık’a otel fotoğraflarıyla şantaj yapan bilinmeyen numara, hiç beklemediği bir karşı teklifle köşeye sıkışıyor.</p>
        <div className="meta-row"><span>9:16 DİKEY</span><i/>{activeStory.messages.length} MESAJ<i/>{formatClock(VIDEO_DURATION)}</div>
        <div className="scene-list" aria-label="Sahneye atla">
          {scenes.map((scene,index)=><button key={scene.stamp} className={`scene-link ${sceneIndex===index?'active':''}`} onClick={()=>seekTo(scene.frame)}>
            <span className="scene-time">{scene.stamp}</span><span className="scene-title">{scene.title}</span><span className="scene-arrow">↗</span>
          </button>)}
        </div>
        <p className="safe-note">Önizleme cihaz çerçevesizdir. Sohbet metinleri dikey videonun güvenli kenar boşluklarında kalır.</p>
      </section>

      <section className="preview-column" aria-label="Video önizlemesi">
        <div className="preview-heading"><span>CANLI ÖNİZLEME</span><span>720 × 1280</span></div>
        <div className="player-window">
          <Player ref={playerRef} component={ChatVideo} inputProps={ACTIVE_INPUT_PROPS} compositionWidth={720} compositionHeight={1280} durationInFrames={VIDEO_DURATION} fps={FPS} initialFrame={0} controls={false} autoPlay={false} clickToPlay={false} acknowledgeRemotionLicense style={{width:'100%',height:'100%'}}/>
          {!started&&<button className="poster-button" onClick={togglePlayback} aria-label="Videoyu baştan oynat"><span className="poster-play"><Icon name="play" size={20}/></span><span>Önizlemeyi oynat</span></button>}
        </div>
        <div className="player-controls">
          <button className="play-control" onClick={togglePlayback} aria-label={playing?'Duraklat':'Oynat'}><Icon name={playing?'pause':'play'}/></button>
          <span className="timecode">{formatClock(frame)}</span>
          <input className="seekbar" aria-label="Video zaman çizelgesi" type="range" min="0" max={VIDEO_DURATION-1} value={frame} style={{'--progress':`${progress}%`}} onChange={e=>seekTo(Number(e.target.value))}/>
          <span className="timecode muted-time">{formatClock(VIDEO_DURATION)}</span>
          <button className="sound-control" onClick={toggleSound} aria-label={muted?'Sesi aç':'Sesi kapat'}><Icon name={muted?'mute':'volume'}/></button>
        </div>
        {error&&<p className="player-error" role="alert">{error}</p>}
        <p className="preview-footnote">Hafif arayüz efektleri var; konuşmalar önde.</p>
      </section>
    </main>
    <footer className="site-footer"><span>MESAJ STÜDYOSU</span><span>MP4 HAZIR • out/santajciya-ters-kose.mp4</span></footer>
  </div>;
}

createRoot(document.getElementById('root')).render(<App/>);
