import React from 'react';
import { createRoot } from 'react-dom/client';
import { Player } from '@remotion/player';
import { ChatVideo, VIDEO_DURATION, FPS } from './video.jsx';
import './styles.css';

function App() {
  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand-mark">▶</div>
        <div>
          <div className="eyebrow">REMOTION TASLAĞI · DİKEY SHORTS</div>
          <h1>Baba ve oğul: araba testi</h1>
        </div>
        <div className="draft-badge"><span /> ÖNİZLEME</div>
      </header>
      <section className="workspace">
        <div className="preview-column">
          <div className="player-frame">
            <Player
              component={ChatVideo}
              durationInFrames={VIDEO_DURATION}
              compositionWidth={720}
              compositionHeight={1280}
              fps={FPS}
              controls
              clickToPlay
              doubleClickToFullscreen
              style={{ width: '100%', height: '100%' }}
              acknowledgeRemotionLicense
            />
          </div>
          <div className="player-caption">Dikey 9:16 · 30 fps · sesli mesajlar ve sohbet animasyonu</div>
        </div>
        <aside className="notes-panel">
          <div className="note-label">BU TASLAKTA</div>
          <h2>Yeni video taslağı hazır.</h2>
          <p>16 mesaj sırayla açılıyor. Babam’ın profil fotoğrafı, senkron saatler, okundu tikleri, hareketli üç nokta ve yazıyor efekti eklendi. Kısa mesaj sesleri konuşmanın altında düşük seviyede çalıyor.</p>
          <div className="voice-list">
            <div className="voice-row"><span className="voice-dot green" /> <div><b>Oğul · sağdaki mesajlar</b><small>İkinci seçtiğin ses</small></div></div>
            <div className="voice-row"><span className="voice-dot blue" /> <div><b>Baba · soldaki mesajlar</b><small>İlk seçtiğin ses</small></div></div>
          </div>
          <div className="note-divider" />
          <div className="note-label">SAHNE</div>
          <p className="script-title">“Hava yastığı test edildi”</p>
          <p className="small-copy">Canlı önizleme güncel; MP4 henüz render edilmedi. Açık sohbeti gerçek dışı bildirim afişleriyle örtmek yerine gelen mesaj göstergeleri ve ince ses uyarıları kullanıldı.</p>
        </aside>
      </section>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
