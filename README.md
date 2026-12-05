# Mert & Ali — sesli WhatsApp video önizlemesi

Açılış sayfası `index.html` üzerinden açılır. Oynatıcı, Remotion kompozisyonunu doğrudan gösterir. Metinler ve zamanlamalar `remotion-chat/src/phone-story.json` dosyasındadır.

```bash
npm install
npm run dev
npm run build
```

MP4 henüz alınmadı. Onay sonrasında `npm run render` ile `out/mert-ali-gece-mesaji.mp4` üretilir. İki uzun ses kaydı Whisper zaman damgalarıyla repliklere bölünüp tek WAV akışında birleştirildi; kısa 1–2 saniyelik replikler ayrı ayrı sentezlenmedi. WhatsApp benzeri arayüzde mesaj saatleri, okundu tikleri, yazıyor animasyonu ve hafif gönderim/bildirim sesleri bulunur.
