# Mert & Ali — WhatsApp sohbet videosu

720 × 1280 dikey Remotion önizlemesi. Kompozisyon ID: `MertAliPhoneShort`.

- 11 repliklik Mert/Ali mesajlaşması.
- Mert ve Ali için tam konuşma kayıtları üretildi; Whisper sözcük zaman damgalarıyla replik sınırları bulundu, kısa aralarla tek `phone-master.wav` akışına alındı.
- WhatsApp benzeri durum çubuğu, Ali profil fotoğrafı, saatler, okundu tikleri, yazıyor animasyonu ve hafif ses efektleri.
- Metinler ve kare zamanları `src/phone-story.json`; kesim/başlangıç zamanları `src/phone-chat-timeline.json` içinde.
- Mesajlar güvenli kenar boşluklarında; dış telefon çerçevesi yok.

Önizleme ana sayfası `/home/user/index.html` üzerinden açılır. MP4 henüz render edilmedi.

Onay sonrası:

```bash
npm run render
```
