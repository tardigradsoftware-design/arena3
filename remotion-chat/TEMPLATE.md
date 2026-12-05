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
- **Üst (`y < 214`):** Instagram/TikTok üst çubuğu alanına hiçbir mesaj baloncuğu girmez.
- **Alt (`y > 944`):** Instagram profili, açıklama, ses adı ve Shorts alt barı için **336 px** boş bırakılır.
- **Sağ (`x > 606`):** Beğeni / yorum / paylaş ikonlarının rayı için **122 px** boşluk bırakılır; sağdaki yeşil baloncuklar ikonların altında kalmaz.
- Baloncuk sayısı/yüksekliği güvenli alanı aşarsa eski mesajlar otomatik ve yumuşak kayarak yukarı çıkar.
- Önizlemedeki **"Güvenli alan"** düğmesi bu bölgeleri kırmızı katmanla gösterir (`preset: "full"` eski tam ekran yerleşimdir).
