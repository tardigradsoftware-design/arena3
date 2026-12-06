import React, {useEffect, useMemo, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Player} from '@remotion/player';
import {ChatVideo} from '../remotion-chat/src/video.jsx';
import santajStory from '../remotion-chat/src/santaj-story.json';
import bankaStory from '../remotion-chat/src/banka-story.json';
import maasStory from '../remotion-chat/src/maas-story.json';
import dugunStory from '../remotion-chat/src/dugun-story.json';
import yatirimStory from '../remotion-chat/src/yatirim-story.json';
import patronStory from '../remotion-chat/src/patron-story.json';
import yapayzekaStory from '../remotion-chat/src/yapayzeka-story.json';
import WALLPAPERS from '../remotion-chat/src/wallpapers.json';
import WALLPAPER_CATALOG from '../remotion-chat/src/wallpapers.catalog.json';
import {PLATFORMS, getSkin} from '../remotion-chat/src/skins.js';
import {EXPORT_QUALITIES, checkMp4Support, downloadMp4File, fileNameFor, getBrowserStorageMb, purgeRenderTempFiles, renderStoryMp4, shareMp4File, toFileSystemWritable, supportsFolderPicker, supportsNativeShare} from './exportVideo.js';
import './styles.css';

const STORIES = {
  yapayzeka: {
    data: yapayzekaStory,
    headline: <>Yapay zekâ sevgilimi<br/><em>benden iyi tanıyor!</em></>,
    description: 'Merto sevgilisini analiz ettirdiğini sanıyor; Aga ise yapay zekânın aslında kimi çözdüğünü fark ediyor.',
    out: 'out/yapay-zeka-sevgili.mp4',
    sceneDefs: [[0, 'Yapay zekâ analizi'], ['z09', 'Mesafe koy'], ['z15', 'Daha az telefon'], ['z20', 'Kendi fotoğrafın mı?'], ['z21', 'LAN! 💀']],
  },
  patron: {
    data: patronStory,
    headline: <>Patron beni<br/><em>işten çıkaramaz!</em></>,
    description: 'Merto patrona meydan okuyup toplantıyı terk ettiğini anlatıyor; Aga ise devrimin tam mesai bitimine denk geldiğini fark ediyor.',
    out: 'out/patron-isten-cikaramaz.mp4',
    sceneDefs: [[0, 'Patronla papaz oldum'], ['p09', 'Toplantı bitmişti'], ['p13', 'Çıkışımı vermişler'], ['p14', 'Erken kutlama']],
  },
  yatirim: {
    data: yatirimStory,
    headline: <>Ben artık<br/><em>yatırımcıyım!</em></>,
    description: 'Merto 300 liralık dev sermayesiyle yatırım dünyasına giriş yapıyor; Kankiş ise portföyün gerçek getirisini sorguluyor.',
    out: 'out/ben-artik-yatirmciyim.mp4',
    sceneDefs: [[0, '300 lira sermaye'], ['y06', 'Deneme sürümü'], ['y13', 'Zarar tablosu'], ['y16', 'Sponsorluk']],
  },
  dugun: {
    data: dugunStory,
    headline: <>Eski sevgilim<br/><em>evleniyormuş!</em></>,
    description: 'Burak artık onu hiç düşünmüyor; sadece gece üçte düğün fotoğraflarına, gelinlik fiyatına ve salon konumuna bakmış.',
    out: 'out/eski-sevgilim-evleniyormus.mp4',
    sceneDefs: [[0, 'Evleniyormuş'], ['d08', 'Gece üçte'], ['d13', 'Nereden biliyorsun?'], ['d16', 'Organizasyon takibi']],
  },
  maas: {
    data: maasStory,
    headline: <>Oğlum maaşım<br/><em>nihayet yattı!</em></>,
    description: 'Mert bu ay kesinlikle para biriktirmeye başlıyor; Emre ise planın küçük bir açığını yakalıyor.',
    out: 'out/maas-ve-birikim.mp4',
    sceneDefs: [[0, 'Maaş yattı'], ['m07', 'Kredi kartı planı'], ['m12', 'Maaşı beslemek'], ['m15', 'Beş yüz lira']],
  },
  santaj: {
    data: santajStory,
    headline: <>100 bin lira<br/><em>atmazsan…</em></>,
    description: 'Tarık’a otel fotoğraflarıyla şantaj yapan bilinmeyen numara, hiç beklemediği bir karşı teklifle köşeye sıkışıyor.',
    out: 'out/santajciya-ters-kose.mp4',
    readyVideo: 'videos/santajciya-ters-kose.mp4',
    sceneDefs: [[0, 'Şantaj'], ['s04', 'Karşı teklif'], ['s07', 'Benim, Seda!'], ['s10', 'Kapıcı Haydar abi']],
  },
  banka: {
    data: bankaStory,
    headline: <>Ben aslında<br/><em>çok zenginim.</em></>,
    description: 'Ali, Mert’e kimseye söylememesi gereken bir sır veriyor: bankalar onunla özel ilgileniyor.',
    out: 'out/banka-sirri.mp4',
    readyVideo: 'videos/banka-sirri.mp4',
    sceneDefs: [[0, 'Sır'], ['b04', 'Nasıl yani?'], ['b07', 'Hepsi.'], ['b09', 'Gerçek ortaya çıkıyor']],
  },
};

function formatClock(frame, fps) {
  const secs = Math.max(0, Math.floor(frame / fps));
  return `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;
}

function Icon({name,size=20}) {
  if(name==='pause') return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="currentColor"><path d="M7 5h4v14H7zm6 0h4v14h-4z"/></svg>;
  if(name==='volume') return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9a4 4 0 0 1 0 6m2-9a8 8 0 0 1 0 12"/></svg>;
  if(name==='mute') return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 9v6h4l5 4V5L8 9zM17 9l5 6m0-6-5 6"/></svg>;
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="currentColor"><path d="m8 5 12 7-12 7z"/></svg>;
}


function formatMb(bytes) {
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function ExportPanel({storyKey, story, look, onBeforeRender}) {
  const defLook = storyDefaultLook(story);
  const isCustomLook = look.platform !== defLook.platform
    || look.theme !== defLook.theme
    || look.wallpaper !== defLook.wallpaper
    || (look.wallpaperDim ?? null) !== (defLook.wallpaperDim ?? null);
  const lookKey = `${look.platform}|${look.theme}|${look.wallpaper}|${look.wallpaperDim ?? ''}`;
  const [renderedLookKey, setRenderedLookKey] = useState(null);
  const [mp4Support, setMp4Support] = useState(null);
  const [quality, setQuality] = useState('540p');
  const [phase, setPhase] = useState('idle'); // idle | rendering | ready | error
  const [progress, setProgress] = useState(0);
  const [blob, setBlob] = useState(null);
  const [message, setMessage] = useState('');
  const [savedNote, setSavedNote] = useState('');
  const [readyState, setReadyState] = useState('checking'); // checking | loading | available | missing
  const [readyBlob, setReadyBlob] = useState(null);
  const [storageMb, setStorageMb] = useState(null);
  const abortRef = useRef(null);
  const filename = fileNameFor(storyKey, story);
  const canPickFolder = useMemo(() => supportsFolderPicker(), []);
  const canShare = useMemo(() => supportsNativeShare(), []);
  const scale = EXPORT_QUALITIES.find(q => q.id === quality)?.scale ?? 0.75;

  const refreshStorage = async () => setStorageMb(await getBrowserStorageMb());

  useEffect(() => {
    abortRef.current?.abort();
    purgeRenderTempFiles().then(refreshStorage);
    setPhase('idle'); setProgress(0); setBlob(null); setMessage(''); setSavedNote('');
    setReadyBlob(null); setReadyState('checking');
    const ctrl = new AbortController();
    const url = `${import.meta.env.BASE_URL}videos/${filename}`;
    (async () => {
      try {
        const head = await fetch(url, {method: 'HEAD', signal: ctrl.signal, cache: 'no-store'});
        if (!head.ok) { setReadyState('missing'); return; }
        setReadyState('loading');
        const res = await fetch(url, {signal: ctrl.signal});
        if (!res.ok) { setReadyState('missing'); return; }
        const b = await res.blob();
        if (!ctrl.signal.aborted) { setReadyBlob(b); setReadyState('available'); }
      } catch (err) {
        if (!ctrl.signal.aborted) setReadyState('missing');
      }
    })();
    return () => ctrl.abort();
  }, [storyKey, filename]);

  useEffect(() => () => abortRef.current?.abort(), []);

  useEffect(() => {
    if (renderedLookKey !== null && renderedLookKey !== lookKey) {
      setBlob(null); setPhase('idle'); setProgress(0); setRenderedLookKey(null);
      purgeRenderTempFiles().then(refreshStorage);
    }
  }, [lookKey, renderedLookKey]);

  useEffect(() => {
    if (!isCustomLook) { setMp4Support(null); return; }
    let alive = true;
    checkMp4Support({scale}).then(s => { if (alive) setMp4Support(s); }).catch(() => {});
    return () => { alive = false; };
  }, [isCustomLook, scale, lookKey]);

  function runGuarded(fn) {
    return async () => {
      setMessage(''); setSavedNote('');
      try { await fn(); } catch (err) { setMessage(err?.message || 'İşlem tamamlanamadı.'); }
      refreshStorage();
    };
  }

  async function writeBlobWithPicker(b) {
    const handle = await window.showSaveFilePicker({
      suggestedName: filename,
      types: [{description: 'MP4 Video', accept: {'video/mp4': ['.mp4']}}],
    });
    const writable = await handle.createWritable();
    await writable.write(b);
    await writable.close();
    setSavedNote('Seçtiğin klasöre kaydedildi ✓');
  }

  const saveReady = runGuarded(async () => {
    if (!readyBlob) return;
    if (canPickFolder) await writeBlobWithPicker(readyBlob);
    else if (canShare) {
      const r = await shareMp4File(readyBlob, filename);
      if (r === 'share') setSavedNote('Menü açıldı: iPhone’da “Dosyalara Kaydet”, Android’de “Drive” veya “Dosyalar” ile klasör seç.');
    } else {
      downloadMp4File(readyBlob, filename);
      setSavedNote('İndirilenler klasörüne gönderildi ✓');
    }
  });

  const downloadReady = runGuarded(async () => {
    if (!readyBlob) return;
    downloadMp4File(readyBlob, filename);
    setSavedNote('İndirilenler klasörüne gönderildi ✓');
  });

  async function startRender(directToFolder = false) {
    onBeforeRender?.();
    setSavedNote(''); setMessage('');
    const support = await checkMp4Support({scale});
    if (!support.canRender) { setPhase('error'); setMessage(support.reason); return; }

    let ctrl;
    if (directToFolder) {
      try {
        // Open folder picker while user activation is fresh, before any long await.
        const handle = await window.showSaveFilePicker({
          suggestedName: filename,
          types: [{description: 'MP4 Video', accept: {'video/mp4': ['.mp4']}}],
        });
        ctrl = new AbortController();
        abortRef.current = ctrl;
        setPhase('rendering'); setProgress(0);
        const writable = await handle.createWritable();
        try {
          await renderStoryMp4({
            storyKey, story, look, scale, signal: ctrl.signal, outputWritable: toFileSystemWritable(writable),
            onProgress: ({progress: p}) => setProgress(Math.max(0, Math.min(1, p || 0))),
          });
        } finally {
          try { await writable.close(); } catch { /* closed by muxer */ }
        }
        setPhase('idle'); setProgress(0);
        setRenderedLookKey(lookKey);
        setSavedNote(`Seçtiğin klasöre doğrudan yazıldı ✓ (${handle.name || filename})`);
      } catch (err) {
        if (err?.name === 'AbortError' && !ctrl) setPhase('idle');
        else if (ctrl?.signal.aborted || err?.name === 'AbortError') setPhase('idle');
        else { setPhase('error'); setMessage(err?.message || 'Dosyaya yazılamadı.'); }
      }
      refreshStorage();
      return;
    }

    ctrl = new AbortController();
    abortRef.current = ctrl;
    setPhase('rendering'); setProgress(0);
    try {
      const outBlob = await renderStoryMp4({
        storyKey, story, look, scale, signal: ctrl.signal,
        onProgress: ({progress: p}) => setProgress(Math.max(0, Math.min(1, p || 0))),
      });
      setBlob(outBlob); setRenderedLookKey(lookKey); setProgress(1); setPhase('ready');
    } catch (err) {
      if (err?.name === 'AbortError' || ctrl.signal.aborted) setPhase('idle');
      else { setPhase('error'); setMessage(err?.message || 'MP4 oluşturulamadı. 540p kaliteyi dene.'); }
    }
    refreshStorage();
  }

  const saveRendered = runGuarded(async () => {
    if (!blob) return;
    if (canPickFolder) await writeBlobWithPicker(blob);
    else if (canShare) {
      const r = await shareMp4File(blob, filename);
      if (r === 'share') setSavedNote('Menü açıldı: “Dosyalara Kaydet” / “Drive” / “Dosyalar” ile klasör seç.');
      setBlob(null);
      await purgeRenderTempFiles();
      setPhase('idle');
    } else {
      downloadMp4File(blob, filename);
      setSavedNote('İndirilenler klasörüne gönderildi ✓');
    }
  });

  const clearTemp = runGuarded(async () => {
    abortRef.current?.abort();
    setBlob(null); setPhase('idle');
    const removed = await purgeRenderTempFiles();
    await refreshStorage();
    setSavedNote(`Geçici dosyalar temizlendi ✓${removed ? ` (${removed} dosya)` : ''}`);
  });

  const platLabel = PLATFORMS.find(p => p.id === look.platform)?.label || look.platform;
  const wpLabel = WALLPAPERS.find(w => w.id === look.wallpaper)?.title || (look.wallpaper === 'default' ? 'Varsayılan arka plan' : look.wallpaper);
  const dimOut = Math.round((look.wallpaperDim ?? (look.theme === 'dark' ? 0.55 : getSkin(look.platform, look.theme).defaultDim)) * 100);

  const copyLookCode = runGuarded(async () => {
    const code = `${storyKey}: ${look.platform} | ${look.theme} | ${look.wallpaper} | ${dimOut}`;
    try {
      await navigator.clipboard.writeText(code);
      setSavedNote(`Ayar kodu kopyalandı ✓ Sohbete yapıştır: ${code}`);
    } catch {
      setSavedNote(`Şu satırı sohbete yaz: ${code}`);
    }
  });

  const qualitySelect = (
    <div className="export-top" style={{marginBottom: 0}}>
      <span style={{fontSize: 10.5, color: '#53675a', fontWeight: 700}}>Kalite</span>
      <select className="export-quality" aria-label="Video kalitesi" value={quality} disabled={phase === 'rendering'} onChange={e => setQuality(e.target.value)}>
        {EXPORT_QUALITIES.map(q => <option key={q.id} value={q.id}>{q.label}</option>)}
      </select>
    </div>
  );

  const renderBody = <>
    {phase !== 'rendering' && phase !== 'ready' && <div style={{display: 'grid', gap: 7}}>
      {(isCustomLook && mp4Support && !mp4Support.canRender) ? (
        <>
          <p className="export-hint" style={{margin: 0, color: '#9a3412'}}>Bu tarayıcı MP4 kodlayamıyor. Ayar kodunu kopyalayıp sohbete yapıştır; MP4’ü seçtiğin görünümle sunucuda ~1 dk’da hazırlayayım.</p>
          <button type="button" className="export-primary" onClick={copyLookCode}>Ayar kodunu kopyala (sunucuda MP4)</button>
        </>
      ) : (
        <>
          {canPickFolder && (
            <button type="button" className="export-primary" onClick={() => startRender(true)}>
              {isCustomLook ? 'Seçili görünümle klasöre yaz' : 'Klasör seç ve doğrudan diske yaz'}
            </button>
          )}
          <button type="button" className={canPickFolder ? 'export-ready-btn' : 'export-primary'} style={canPickFolder ? {marginTop: 0} : undefined} onClick={() => startRender(false)}>
            {isCustomLook ? 'Seçili görünümle MP4 oluştur' : 'Tarayıcı belleğinde oluştur'}
          </button>
        </>
      )}
    </div>}

    {phase === 'rendering' && (
      <div className="export-progress-wrap">
        <div className="export-progress-info">
          <span>Seçili görünümle MP4 hazırlanıyor… %{Math.round(progress * 100)}</span>
          <button type="button" className="export-cancel" onClick={() => abortRef.current?.abort()}>İptal</button>
        </div>
        <div className="export-bar"><div style={{width: `${Math.max(2, progress * 100)}%`}} /></div>
        <span className="export-hint">{canPickFolder ? 'Parçalar seçtiğin dosyaya akıyor; sekme açık kalsın.' : 'Telefonda 540p seçmek bellek kullanımını düşürür.'}</span>
      </div>
    )}

    {phase === 'ready' && (
      <div className="export-ready">
        <div className="export-file-line"><span>✓ {filename}</span><span>{blob ? formatMb(blob.size) : ''}</span></div>
        <button type="button" className="export-primary" onClick={saveRendered}>
          {canPickFolder ? 'Seçili görünümü klasöre kaydet' : canShare ? 'Seçili görünümü kaydet / Paylaş' : 'Seçili görünümü indir'}
        </button>
        {!canPickFolder && <button type="button" className="export-ready-btn" style={{marginTop: 0}} onClick={() => { downloadMp4File(blob, filename); setSavedNote('İndirilenler klasörüne gönderildi ✓'); }}>İndirilenler’e indir</button>}
      </div>
    )}
  </>;

  return <div className="export-card" aria-label="MP4 kaydet">
    <div className="export-top">
      <span className="export-title">{isCustomLook ? `Seçili görünüm: ${platLabel} · ${look.theme === 'dark' ? 'Koyu' : 'Açık'} · ${wpLabel}` : 'MP4 kaydet · telefonu yormaz'}</span>
      <span className="export-badge">{isCustomLook ? 'Özel' : '720p'}</span>
    </div>

    {isCustomLook ? (
      <div style={{marginTop: 8, display: 'grid', gap: 8}}>
        {qualitySelect}
        {renderBody}
        <div style={{display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center'}}>
          {(!mp4Support || mp4Support.canRender) && <button type="button" className="export-inline-link" onClick={copyLookCode}>Sunucuda ürettir (ayar kodu)</button>}
          {readyState === 'available' && <button type="button" className="export-inline-link" onClick={saveReady}>Hazır WhatsApp MP4’ünü indir</button>}
        </div>
      </div>
    ) : <>
      {readyState === 'available' && <>
        <button type="button" className="export-primary" onClick={saveReady}>
          {canPickFolder ? 'Klasör seçerek kaydet' : canShare ? 'Klasöre kaydet / Paylaş' : 'Hazır MP4’ü indir'}
        </button>
        <div className="export-file-line" style={{marginTop: 7}}>
          <span>✓ Hazır MP4 ({formatMb(readyBlob.size)})</span>
          <button type="button" className="export-inline-link" onClick={downloadReady}>İndirilenler’e indir</button>
        </div>
        <p className="export-hint">
          {canPickFolder
            ? 'Açılan pencereden istediğin klasörü seç; dosya doğrudan oraya yazılır.'
            : canShare
              ? 'Buton telefonun paylaşım menüsünü açar: iPhone’da “Dosyalara Kaydet”, Android’de “Drive” veya “Dosyalar → Kaydet” ile klasörü sen seçersin.'
              : 'Bu tarayıcı klasör menüsünü desteklemiyor; sayfayı Chrome veya Safari’de aç.'}
        </p>
      </>}
      {readyState === 'loading' && <p className="export-hint">Hazır MP4 yükleniyor…</p>}
      {(readyState === 'checking' || readyState === 'missing') && (
        <p className="export-hint">Hazır MP4 kontrol ediliyor{readyState === 'missing' ? ': bu video için aşağıdan oluşturabilirsin' : '…'}</p>
      )}
      <details className="export-advanced">
        <summary>Tarayıcıda yeniden MP4 oluştur (gelişmiş)</summary>
        <div className="export-advanced-body" style={{display: 'grid', gap: 8}}>
          {qualitySelect}
          {renderBody}
        </div>
      </details>
    </>}

    {message && <p className="export-error" role="alert">{message}</p>}
    {savedNote && <p className="export-saved">{savedNote}</p>}
    <div className="export-storage-row">
      <span>Tarayıcı alanı: {storageMb === null ? '—' : `${storageMb.toFixed(1)} MB`}</span>
      <button type="button" onClick={clearTemp}>Geçici dosyaları temizle</button>
    </div>
  </div>;
}


const WP_CATS = [
  ['all', 'Tümü'], ['erkek', 'Erkek'], ['manzara', 'Manzara'], ['kadin', 'Kadın'], ['uzay', 'Uzay'], ['genel', 'Genel'],
];

function storyDefaultLook(story) {
  return {
    platform: story.platform || 'whatsapp',
    theme: story.theme || 'light',
    wallpaper: story.wallpaper || 'default',
    wallpaperDim: typeof story.wallpaperDim === 'number' ? story.wallpaperDim : null,
  };
}

function readStoredLooks() {
  try { return JSON.parse(localStorage.getItem('mesaj-looks') || '{}'); } catch { return {}; }
}

function readUrlLook(storyKey, story) {
  const p = new URLSearchParams(window.location.search);
  if ((p.get('story') || storyKey) !== storyKey) return null;
  if (!p.has('platform') && !p.has('theme') && !p.has('wp')) return null;
  const def = storyDefaultLook(story);
  const dim = p.has('dim') ? Number(p.get('dim')) : NaN;
  return {
    platform: PLATFORMS.some(x => x.id === p.get('platform')) ? p.get('platform') : def.platform,
    theme: p.get('theme') === 'dark' ? 'dark' : (p.get('theme') === 'light' ? 'light' : def.theme),
    wallpaper: p.get('wp') || def.wallpaper,
    wallpaperDim: Number.isFinite(dim) ? Math.max(0, Math.min(80, dim)) / 100 : def.wallpaperDim,
  };
}

function LookSettings({storyKey, story, look, onChange, onReset}) {
  const [cat, setCat] = useState('all');
  const [note, setNote] = useState('');
  const skin = getSkin(look.platform, look.theme);
  const shown = WALLPAPERS.filter(w => cat === 'all' || w.cat === cat);
  const dimPct = Math.round((look.wallpaperDim ?? (look.theme === 'dark' ? 0.55 : skin.defaultDim)) * 100);

  useEffect(() => setNote(''), [storyKey]);

  function downloadJson() {
    const updated = {
      ...story,
      platform: look.platform,
      theme: look.theme,
      wallpaper: look.wallpaper,
      wallpaperDim: Number((dimPct / 100).toFixed(2)),
    };
    const blob = new Blob([JSON.stringify(updated, null, 2) + '\n'], {type: 'application/json'});
    downloadMp4File(blob, `${storyKey}-story.json`);
    setNote(`${storyKey}-story.json indirildi ✓`);
  }

  async function copyCode() {
    const code = `${storyKey}: ${look.platform} | ${look.theme} | ${look.wallpaper} | ${dimPct}`;
    try {
      await navigator.clipboard.writeText(code);
      setNote(`Kopyalandı ✓ Buraya yapıştır: ${code}`);
    } catch {
      setNote(`Şu satırı buraya yaz: ${code}`);
    }
  }
  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setNote('Bu görünümün bağlantısı kopyalandı ✓');
    } catch {
      setNote('Bağlantı adres çubuğunda hazır.');
    }
  }

  return <div className="look-card" aria-label="Görünüm ayarları">
    <div className="look-row">
      <div className="look-seg" role="group" aria-label="Uygulama arayüzü">
        {PLATFORMS.map(p => (
          <button key={p.id} type="button" className={look.platform === p.id ? 'active' : ''} onClick={() => onChange({...look, platform: p.id})}>{p.label}</button>
        ))}
      </div>
      <div className="look-seg look-seg-sm" role="group" aria-label="Tema">
        <button type="button" className={look.theme === 'light' ? 'active' : ''} onClick={() => onChange({...look, theme: 'light'})}>Açık</button>
        <button type="button" className={look.theme === 'dark' ? 'active' : ''} onClick={() => onChange({...look, theme: 'dark'})}>Koyu</button>
      </div>
    </div>

    <details className="look-details">
      <summary>Arka plan seç <span>({WALLPAPERS.length}/{WALLPAPER_CATALOG.length} AI)</span></summary>
      <div className="look-cats">
        {WP_CATS.map(([id, label]) => <button key={id} type="button" className={cat === id ? 'active' : ''} onClick={() => setCat(id)}>{label}</button>)}
      </div>
      <div className="wp-grid">
        <button type="button" className={`wp-tile ${look.wallpaper === 'default' ? 'active' : ''}`} onClick={() => onChange({...look, wallpaper: 'default'})}>
          <span className="wp-default" style={{background: skin.paper, backgroundImage: skin.defaultWallpaper ? `url(${import.meta.env.BASE_URL}${skin.defaultWallpaper})` : 'none', backgroundSize: '54px 54px', color: skin.nameInk}}>Varsayılan</span>
        </button>
        {shown.map(w => (
          <button key={w.id} type="button" className={`wp-tile ${look.wallpaper === w.id ? 'active' : ''}`} title={w.title} onClick={() => onChange({...look, wallpaper: w.id})}>
            <img src={`${import.meta.env.BASE_URL}${w.thumb}`} alt={w.title} loading="lazy" width="108" height="192"/>
            <span>{w.title}</span>
          </button>
        ))}
      </div>
      {look.wallpaper !== 'default' && (
        <label className="look-dim">
          <span>Okunabilirlik perdesi: %{dimPct}</span>
          <input type="range" min="0" max="80" value={dimPct} onChange={e => onChange({...look, wallpaperDim: Number(e.target.value) / 100})}/>
        </label>
      )}
    </details>

    <div className="look-actions">
      <button type="button" className="look-save" onClick={copyCode}>Ayar kodunu kopyala</button>
      <button type="button" onClick={copyLink}>Link</button>
      <button type="button" onClick={downloadJson}>JSON</button>
      <button type="button" onClick={onReset}>Sıfırla</button>
    </div>
    {note && <p className="look-note">{note}</p>}
  </div>;
}

function InstallAppButton() {
  const [deferred, setDeferred] = useState(null);
  const [installed, setInstalled] = useState(() => window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true);
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => {
    const onPrompt = e => { e.preventDefault(); setDeferred(() => e); };
    const onInstalled = () => { setInstalled(true); setDeferred(null); setShowHelp(false); };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  if (installed) return <span className="header-state"><span className="live-dot"/> Uygulama</span>;
  const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);

  async function handleClick() {
    if (deferred) {
      deferred.prompt();
      const choice = await deferred.userChoice;
      if (choice?.outcome === 'accepted') { setDeferred(null); setShowHelp(false); return; }
    }
    setShowHelp(v => !v);
  }

  return <div className="install-wrap">
    <button type="button" className="install-btn" onClick={handleClick} aria-expanded={showHelp}>
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3v12m0 0 4-4m-4 4-4-4M5 17v2a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-2"/></svg>
      <span>Uygulamayı indir</span>
    </button>
    {showHelp && <div className="install-popover" role="dialog" aria-label="Uygulamayı yükleme">
      {isIos ? <>
        <strong>iPhone / iPad’e yükle</strong>
        <ol>
          <li>Safari’de <b>Paylaş</b> (kare içinde yukarı ok) simgesine dokun.</li>
          <li><b>Ana Ekrana Ekle</b> seçeneğini bul.</li>
          <li><b>Ekle</b> de; ana ekrandan uygulama gibi tam ekran açılır.</li>
        </ol>
      </> : <>
        <strong>Ana ekrana / bilgisayara yükle</strong>
        <p>Tarayıcı menüsünde (⋮) <b>Uygulamayı yükle</b> veya <b>Ana ekrana ekle</b> seçeneğine dokun. Yayınlandıktan sonra burada tek dokunuşla yükleme penceresi de açılır.</p>
      </>}
      <button type="button" className="install-close" onClick={() => setShowHelp(false)}>Kapat</button>
    </div>}
  </div>;
}

function App(){
  const playerRef=useRef(null);
  const [storyKey,setStoryKey]=useState(()=>{const q=new URLSearchParams(window.location.search).get('story');return STORIES[q]?q:'yapayzeka';});
  const [showGuides,setShowGuides]=useState(false);
  const [frame,setFrame]=useState(0);
  const [playing,setPlaying]=useState(false);
  const [started,setStarted]=useState(false);
  const [muted,setMuted]=useState(false);
  const [error,setError]=useState('');
  const [sessionLooks,setSessionLooks]=useState({});
  const [storedLooks,setStoredLooks]=useState(readStoredLooks);

  const entry=STORIES[storyKey];
  const story=entry.data;
  const FPS=story.fps;
  const VIDEO_DURATION=story.durationInFrames;
  const scenes=useMemo(()=>entry.sceneDefs.map(([ref,title])=>{
    const f=typeof ref==='number'?ref:(story.messages.find(m=>m.id===ref)?.startFrame??0);
    return {frame:f,stamp:formatClock(f,FPS),title};
  }),[entry,story,FPS]);
  const look=sessionLooks[storyKey]||readUrlLook(storyKey,story)||storedLooks[storyKey]||storyDefaultLook(story);
  const inputProps=useMemo(()=>({dialogueSrc:null,storyData:story,uiSounds:true,contactName:story.contactName,showSafeGuides:showGuides,...look}),[story,showGuides,look]);

  function syncLookUrl(key,next){
    const u=new URL(window.location.href);
    u.searchParams.set('story',key);
    u.searchParams.set('platform',next.platform);
    u.searchParams.set('theme',next.theme);
    u.searchParams.set('wp',next.wallpaper);
    if(next.wallpaperDim!=null) u.searchParams.set('dim',String(Math.round(next.wallpaperDim*100))); else u.searchParams.delete('dim');
    window.history.replaceState(null,'',u);
  }
  function updateLook(next){
    setSessionLooks(m=>({...m,[storyKey]:next}));
    setStoredLooks(m=>{const n={...m,[storyKey]:next};try{localStorage.setItem('mesaj-looks',JSON.stringify(n));}catch{}return n;});
    syncLookUrl(storyKey,next);
  }
  function resetLook(){
    const def=storyDefaultLook(story);
    setSessionLooks(m=>({...m,[storyKey]:def}));
    setStoredLooks(m=>{const n={...m};delete n[storyKey];try{localStorage.setItem('mesaj-looks',JSON.stringify(n));}catch{}return n;});
    syncLookUrl(storyKey,def);
  }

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
  function changeStory(key){
    const player=playerRef.current;
    if(player){player.pause();player.seekTo(0);}
    setPlaying(false);setStarted(false);setFrame(0);setError('');setStoryKey(key);const nextStory=STORIES[key].data;const nextLook=storedLooks[key]||storyDefaultLook(nextStory);syncLookUrl(key,nextLook);
  }

  const sceneIndex=Math.max(0,scenes.findLastIndex(s=>frame>=s.frame));
  const progress=100*frame/(VIDEO_DURATION-1);
  return <div className="site">
    <header className="site-header">
      <div className="header-inner">
        <div className="brand"><span className="brand-mark">ms.</span><span>Mesaj Stüdyosu</span></div>
        <span className="project-label">{story.title} <i/> Reels şablonu</span>
        <InstallAppButton/>
      </div>
    </header>

    <main className="layout">
      <section className="story-column">
        <div className="eyebrow"><span/> SESLİ SOHBET VİDEOSU</div>
        <h1>{entry.headline}</h1>
        <p className="story-description">{entry.description}</p>
        <div className="meta-row"><span>9:16 DİKEY</span><i/>{story.messages.length} MESAJ<i/>{formatClock(VIDEO_DURATION,FPS)}</div>
        <div className="scene-list" aria-label="Sahneye atla">
          {scenes.map((scene,index)=><button key={scene.title} className={`scene-link ${sceneIndex===index?'active':''}`} onClick={()=>seekTo(scene.frame)}>
            <span className="scene-time">{scene.stamp}</span><span className="scene-title">{scene.title}</span><span className="scene-arrow">↗</span>
          </button>)}
        </div>
        <p className="safe-note">Kilitli Reels şablonu: mesajlar üst arayüzün altında (y 206+, BUGÜN altına kadar kayar), açıklama bandının üstünde (y ≤ 944 sabit) ve sağ ikon rayının solunda (x ≤ 598) kalır.</p>
      </section>

      <section className="preview-column" aria-label="Video önizlemesi">
        <div className="preview-heading" style={{gap:8}}>
          <select aria-label="Hikâye seç" value={storyKey} onChange={e=>changeStory(e.target.value)} style={{fontSize:10,fontWeight:700,padding:'4px 6px',borderRadius:6,border:'1px solid #d5e2d6',background:'#fbfcfa',color:'#355343',maxWidth:145}}>
            {Object.entries(STORIES).map(([k,v])=><option key={k} value={k}>{v.data.title}</option>)}
          </select>
          <button onClick={()=>setShowGuides(g=>!g)} style={{fontSize:10,fontWeight:800,padding:'4px 8px',borderRadius:6,border:`1px solid ${showGuides?'#ef4444':'#d5e2d6'}`,background:showGuides?'#fef2f2':'#fbfcfa',color:showGuides?'#b91c1c':'#355343'}}>
            Güvenli alan: {showGuides?'Açık':'Kapalı'}
          </button>
        </div>
        <div className="player-window">
          <Player ref={playerRef} component={ChatVideo} inputProps={inputProps} compositionWidth={720} compositionHeight={1280} durationInFrames={VIDEO_DURATION} fps={FPS} initialFrame={0} controls={false} autoPlay={false} clickToPlay={false} acknowledgeRemotionLicense style={{width:'100%',height:'100%'}}/>
          {!started&&<button className="poster-button" onClick={togglePlayback} aria-label="Videoyu baştan oynat"><span className="poster-play"><Icon name="play" size={20}/></span><span>Önizlemeyi oynat</span></button>}
        </div>
        <div className="player-controls">
          <button className="play-control" onClick={togglePlayback} aria-label={playing?'Duraklat':'Oynat'}><Icon name={playing?'pause':'play'}/></button>
          <span className="timecode">{formatClock(frame,FPS)}</span>
          <input className="seekbar" aria-label="Video zaman çizelgesi" type="range" min="0" max={VIDEO_DURATION-1} value={frame} style={{'--progress':`${progress}%`}} onChange={e=>seekTo(Number(e.target.value))}/>
          <span className="timecode muted-time">{formatClock(VIDEO_DURATION,FPS)}</span>
          <button className="sound-control" onClick={toggleSound} aria-label={muted?'Sesi aç':'Sesi kapat'}><Icon name={muted?'mute':'volume'}/></button>
        </div>
        <LookSettings storyKey={storyKey} story={story} look={look} onChange={updateLook} onReset={resetLook}/>
        <ExportPanel storyKey={storyKey} story={story} look={look} onBeforeRender={()=>playerRef.current?.pause()} />
        {error&&<p className="player-error" role="alert">{error}</p>}
        <p className="preview-footnote">Kırmızı alanlar Instagram/TikTok arayüzüdür; MP4’e katman eklenmez.</p>
      </section>
    </main>
    <footer className="site-footer"><span>MESAJ STÜDYOSU</span><span>MP4 • {fileNameFor(storyKey, story)}</span></footer>
  </div>;
}

if (import.meta.env.DEV || new URLSearchParams(window.location.search).has('qa')) {
  window.__mesajStudio = {STORIES, renderStoryMp4, checkMp4Support};
}

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {});
  });
}

createRoot(document.getElementById('root')).render(<App/>);
