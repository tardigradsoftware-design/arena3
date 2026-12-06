# Kilitli Video Şablonu

Tasarım her videoda aynıdır: `src/template.config.js` + `src/video.jsx`. Yeni senaryoda görsel tasarım yeniden yapılmaz.

## Yeni video akışı
1. `src/story.template.json` dosyasını `src/<konu>-story.json` olarak kopyala; sadece `contactName`, `contactAvatar`, `audioDir`, `startClock` ve `messages` alanlarını doldur.
   - `side: "in"` → karşı taraf (solda beyaz), `side: "out"` → telefon sahibi (sağda yeşil).
   - `gapAfterSec` → bu replikten sonraki ekstra bekleme (ör. şaşırma sessizliği `2.0`).
   - `revealContact: {"name": "Seda", "avatar": "assets/seda-avatar.jpg"}` → o mesaj geldiğinde üst bar adı/fotoğrafı değişir.
2. Replik seslerini `public/<audioDir>/` altına üret.
3. Tek ana sesi üret ve kare zamanlarını otomatik yaz:
   `python remotion-chat/tools/build_dialogue_master.py remotion-chat/src/<konu>-story.json`
4. `Root.jsx` içine aynı `ChatVideo` bileşeniyle bir `<Composition>` ekle. Önizlemede kontrol et, onay sonrası tek kez MP4 al.

## Güvenli bölge (`preset: "reels"`, varsayılan) — 720×1280
- **Üst (`y < 206`):** Mesajlar BUGÜN rozetinin hemen altına kadar dolar; dolduktan sonra WhatsApp gibi yumuşakça yukarı kayar, başlık ve üst arayüz alanına girmez.
- **Alt (`y > 944`):** Instagram profili, açıklama, ses adı ve Shorts alt barı için **336 px** boş bırakılır.
- **Sağ (`x > 606`):** Beğeni / yorum / paylaş ikonlarının rayı için **122 px** boşluk bırakılır; sağdaki yeşil baloncuklar ikonların altında kalmaz.
- Baloncuk sayısı/yüksekliği güvenli alanı aşarsa tüm sohbet gerçek scroll gibi yumuşakça yukarı kayar (5 baloncuk sınırı yoktur); tek sabit sınır alttır.
- Önizlemedeki **"Güvenli alan"** düğmesi bu bölgeleri kırmızı katmanla gösterir (`preset: "full"` eski tam ekran yerleşimdir).

## Sabit profil fotoğrafı
- Yeni senaryolarda görsel üretme; `contactAvatar: "assets/default-avatar.jpg"` kullan.

## Tarayıcıdan MP4 üretimi (`@remotion/web-renderer`) notları
- `ChatVideo` props: `useMediaAudio: true` verildiğinde `<Audio>` `@remotion/media`'dan gelir (`src/exportVideo.js` otomatik geçer). CLI render'da `remotion` `<Audio>` kullanılmaya devam eder.
- CSS `background-image` SVG olamaz; duvar kâğıdı `assets/wa-pattern.png` raster dosyasıdır.
- Yeni emoji eklenirse `python3 remotion-chat/tools/sync_emojis.py` çalıştır (baloncuk içi `<Img>` SVG desteklenir).
- Profil fotoğrafı üretme: `assets/default-avatar.jpg` kullan.

## Otomatik MP4 üretimi (sıfır manuel iş)
- Her senaryo JSON'unda `"outFile": "dosya-adi.mp4"` alanı bulunur (`story.template.json`).
- `remotion-chat/src/*-story.json`, `Root.jsx` veya `public/audio/*/master.wav` değiştiğinde `render-videos.yml` otomatik çalışır:
  1. `discover` (`tools/list_pending_renders.mjs`): `Root.jsx`'i okur, yalnızca MP4'ü eksik veya ses/senaryosu MP4'ten yeni olan hikâyeleri seçer.
  2. `render`: GitHub sunucusunda paralel H.264 MP4 üretir (~1 dk, public repoda ücretsiz).
  3. `publish`: `public/videos/` klasörüne commit'ler ve `deploy-pages.yml`'i otomatik tetikler.
