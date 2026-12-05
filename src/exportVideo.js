import {canRenderMediaOnWeb, renderMediaOnWeb} from '@remotion/web-renderer';
import {ChatVideo} from '../remotion-chat/src/video.jsx';

export const EXPORT_QUALITIES = [
  {id: '720p', label: '720p · Tam', scale: 1},
  {id: '540p', label: '540p · Hızlı', scale: 0.75},
];

export function fileNameFor(storyKey) {
  const names = {
    yatirim: 'kanka-yatirimciyim.mp4',
    dugun: 'eski-sevgilim-evleniyormus.mp4',
    maas: 'maas-ve-birikim.mp4',
    santaj: 'santajciya-ters-kose.mp4',
    banka: 'banka-sirri.mp4',
  };
  return names[storyKey] || `mesaj-${storyKey}.mp4`;
}

export function getSaveMode() {
  if (typeof window !== 'undefined' && typeof window.showSaveFilePicker === 'function') return 'picker';
  if (
    typeof navigator !== 'undefined' &&
    typeof navigator.canShare === 'function' &&
    typeof navigator.share === 'function' &&
    typeof File === 'function' &&
    navigator.canShare({files: [new File(['x'], 'test.mp4', {type: 'video/mp4'})]})
  ) {
    return 'share';
  }
  return 'download';
}

export async function checkMp4Support({scale = 1} = {}) {
  if (typeof window === 'undefined') return {canRender: false, reason: 'Tarayıcı ortamı gerekli.'};
  const local = ['localhost', '127.0.0.1'].includes(window.location.hostname);
  if (!window.isSecureContext && !local) {
    return {canRender: false, reason: 'MP4 üretimi için sayfayı HTTPS ile açmalısın.'};
  }
  try {
    const res = await canRenderMediaOnWeb({width: 720, height: 1280, scale, container: 'mp4'});
    if (res.canRender) return {canRender: true, res};
    const err = res.issues.find(i => i.severity === 'error');
    return {
      canRender: false,
      reason: 'Bu tarayıcı MP4 kodlamayı desteklemiyor. Sayfayı Chrome veya güncel Safari’de aç.',
      detail: err?.message || '',
    };
  } catch (e) {
    return {canRender: false, reason: e?.message || 'MP4 desteği kontrol edilemedi.'};
  }
}

export async function renderStoryMp4({storyKey, story, scale = 1, signal = null, frameRange = null, onProgress}) {
  const result = await renderMediaOnWeb({
    composition: {
      id: `mesaj-${storyKey}`,
      component: ChatVideo,
      width: 720,
      height: 1280,
      fps: story.fps,
      durationInFrames: story.durationInFrames,
    },
    inputProps: {
      dialogueSrc: null,
      storyData: story,
      uiSounds: true,
      contactName: story.contactName,
      showSafeGuides: false,
      useMediaAudio: true,
    },
    container: 'mp4',
    scale,
    frameRange,
    licenseKey: 'free-license',
    logLevel: 'error',
    hardwareAcceleration: 'no-preference',
    mediaCacheSizeInBytes: 256 * 1024 * 1024,
    signal,
    onProgress: ({progress, renderedFrames, encodedFrames}) => {
      onProgress?.({progress, renderedFrames, encodedFrames});
    },
  });
  return await result.getBlob();
}

/**
 * Must be called directly from a click/tap handler so mobile user activation is intact.
 * Order: native folder picker -> native phone share sheet ("Dosyalara Kaydet") -> Downloads.
 */
export async function saveMp4File(blob, filename) {
  const file = new File([blob], filename, {type: 'video/mp4'});

  if (typeof window.showSaveFilePicker === 'function') {
    try {
      const handle = await window.showSaveFilePicker({
        suggestedName: filename,
        types: [{description: 'MP4 Video', accept: {'video/mp4': ['.mp4']}}],
      });
      const writable = await handle.createWritable();
      await writable.write(blob);
      await writable.close();
      return 'picker';
    } catch (err) {
      if (err?.name === 'AbortError') return 'cancelled';
    }
  }

  if (typeof navigator.canShare === 'function' && typeof navigator.share === 'function' && navigator.canShare({files: [file]})) {
    try {
      await navigator.share({files: [file], title: filename.replace(/\.mp4$/i, '')});
      return 'share';
    } catch (err) {
      if (err?.name === 'AbortError') return 'cancelled';
    }
  }

  return downloadBlob(blob, filename);
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
  return 'download';
}
