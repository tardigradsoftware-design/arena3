# Mesaj Stüdyosu — GitHub Pages & Telefondan MP4 Kaydetme

Site adresi (Pages açıldıktan sonra):
**https://tardigradsoftware-design.github.io/arena3/**

## Tek seferlik kurulum (1 dakika)
Sandbox bot token'ında `pages:write` izni olmadığı için Pages'i ilk kez GitHub arayüzünden açman gerekir:

1. Repoda **Settings → Pages** sayfasına git: https://github.com/tardigradsoftware-design/arena3/settings/pages
2. **Build and deployment → Source** altında **GitHub Actions** seç.
3. **Actions → Deploy Mesaj Stüdyosu to GitHub Pages → Run workflow** (veya son çalıştırmada **Re-run jobs**) de.

Bundan sonra `main` veya `arena/89d333db-arena3` branch'ine her push'ta site otomatik güncellenir.

## Telefonda kullanım
1. Telefonda siteyi **Chrome** (Android) veya **Safari / Chrome** (iPhone) ile aç.
2. Üstteki menüden videoyu seç (`?story=yatirim` gibi bağlantılar doğrudan o hikâyeyi açar).
3. **MP4 Oluştur**'a dokun:
   - **720p · Tam**: 720×1280 tam kalite.
   - **540p · Hızlı**: 540×960, telefonda daha hızlı üretilir.
4. İlerleme %100 olunca **Klasöre kaydet / Paylaş** (veya **MP4'ü indir**) butonuna dokun:
   - **Masaüstü Chrome/Edge**: Klasör seçme penceresi açılır (`showSaveFilePicker`).
   - **iPhone**: Paylaşım menüsü açılır → **Dosyalara Kaydet** → istediğin klasörü seç.
   - **Android**: Paylaşım menüsü (Dosyalar / Drive) destekleniyorsa menü açılır; desteklenmiyorsa MP4 doğrudan **İndirilenler (Downloads)** klasörüne kaydedilir ve **Doğrudan indir** her zaman kullanılabilir.
5. *Banka Sırrı* ve *Şantajcıya Ters Köşe* için önceden render edilmiş MP4'ler `public/videos/` altındadır; **Beklemeden hazır MP4'ü kaydet** ile sıfır bekleme süresiyle iner.

## Yerelde Pages paketini test etme
```bash
npm run build
npm run preview   # http://localhost:4173/arena3/
```

## Telefona uygulama gibi yükleme (PWA Manifest)
- `public/manifest.webmanifest` + `public/sw.js` + `public/icons/` eklidir.
- Sağ üstteki **Uygulamayı indir** butonu:
  - **Android / Masaüstü Chrome-Edge**: Yükleme penceresini açar (`beforeinstallprompt`).
  - **iPhone / iPad**: Safari **Paylaş → Ana Ekrana Ekle** adımlarını gösterir.
- Service worker yalnızca HTML kabuğunu ve hash'li JS/CSS/ikon dosyalarını önbelleğe alır; `audio/` ve `videos/` dosyaları önbelleğe alınmaz (yeni miksajlar asla eski sürümde kalmaz).

## Önemli: `github-pages` ortamına branch izni (404'ün sebebi)
`build` işi başarılı olup `deploy` işi şu hatayla duruyorsa:
`Branch "arena/89d333db-arena3" is not allowed to deploy to github-pages due to environment protection rules`

GitHub varsayılan olarak yalnızca `main` branch'inin Pages yayınlamasına izin verir. Bot token'ında ortam düzenleme yetkisi olmadığı için **tek seferlik**:
1. https://github.com/tardigradsoftware-design/arena3/settings/environments → **github-pages** ortamını aç.
2. **Deployment branches and tags** bölümünde **Add deployment branch or tag rule** → Branch: `arena/89d333db-arena3` ekle (veya **No restriction** seç).
3. Başarısız çalıştırmada **Re-run failed jobs** de (veya ajan "gh run rerun" ile tetikleyebilir).

Alternatif: değişiklikler `main` branch'ine merge edilirse ek kural gerekmeden otomatik yayınlanır.

## Tarayıcı şişmesi & klasör seçimi (güncel davranış)
- Tüm MP4'ler `render-videos.yml` ile GitHub sunucusunda üretilip `public/videos/` altına yayınlanır; telefonda render yapmak gerekmez.
- Ana buton hazır MP4'ü kullanır:
  - **Masaüstü Chrome/Edge**: `showSaveFilePicker` ile seçtiğin klasöre yazar.
  - **Android / iPhone**: `navigator.share({files})` ile sistem paylaşım menüsünü açar (iPhone: *Dosyalara Kaydet*, Android: *Drive* veya *Dosyalar → Kaydet*). Paylaşım başarısız olursa **asla sessizce İndirilenler'e düşmez**, hatayı gösterir.
  - *İndirilenler'e indir* yalnızca açıkça seçilirse Downloads klasörünü kullanır.
- Gelişmiş bölümde masaüstü **Klasör seç ve doğrudan diske yaz** modu `outputWritable` + `seek(position)` adaptörüyle MP4'ü RAM'de biriktirmeden doğrudan seçilen dosyaya akıtır.
- Mobil medya önbelleği 64 MB ile sınırlıdır; `Geçici dosyaları temizle` OPFS `__remotion_render:*` kalıntılarını siler ve kullanılan tarayıcı alanını MB olarak gösterir.
