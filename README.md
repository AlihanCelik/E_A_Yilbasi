# Esra & Alihan — Bir Yılın Hikayesi (Yılbaşı Özel 2D Web Oyunu)

Sevgilinle yılbaşına özel hazırlanmış, internet üzerinden hem bilgisayarda hem telefonda oynanabilen 2D etkileşimli hikaye oyunu.

## Özellikler
- **El ele tutuşmuş 2 karakter**: 12 ay boyunca mevsime göre değişen atmosferde (kar, bahar çiçekleri, Nisan yağmuru, yaz gün batımı, yıldızlı Ağustos gecesi, sonbahar yaprakları, yılbaşı ışıkları) yan yana yürürler.
- **Her ayda 5 özel tablo (Toplam 60 tablo)**: Kendi fotoğraflarını koymaya hazır altın çerçeveli galeri tabloları. Fotoğraf koyulmayan alanlarda o aya özel el çizimi illüstrasyonlar otomatik görünür.
- **Özel günler**: 8 Nisan (Esra'nın Doğum Günü), 29 Eylül (1. Yıl Dönümü) ve 30 Ekim (Alihan'ın Doğum Günü) özel süslemeler ve tablolarla kutlanır.
- **Her ay sonunda güzel sözler**: Ayın 5 tablosunu gezip ay kapısından geçince o aya özel romantik söz ekrana gelir.
- **Her aya özel farklı şarkı**: `music/` klasörüne her ay için kendi şarkınızı koyabilirsin; ay geçişlerinde şarkılar yumuşakça (fade-out / fade-in) değişir ve üstte çalan şarkı görünür.
- **Yılbaşı Finali & Anılar Albümü**: Aralık ayı bittiğinde havai fişekler eşliğinde yılbaşı mektubu açılır ve tüm 60 tablo + 12 söz tek albümde gezilebilir.
- **Müzik kutusu & Dokunmatik kontrol**: Harici kurulum gerektirmez, telefonda ve bilgisayarda direkt çalışır.

---

## Her Aya Farklı Şarkı Nasıl Eklersin?

1. Şarkılarını `music/` klasörünün içine kopyala.
2. Dosya adlarını `music/SARKI_ISIMLERI.txt` listesindeki gibi ver:
   - `music/01-ocak.mp3`, `music/02-subat.mp3`, ..., `music/12-aralik.mp3`
   - İstersen final ekranı için opsiyonel `music/finale.mp3`
3. `data/months.js` dosyasından her ayın `music` bölümünde:
   - `title` ve `artist` alanına şarkı adını/sanatçıyı yazabilirsin (ekranın üstünde `♪` ile görünür),
   - `startAt` alanına saniye yazarak şarkıyı doğrudan nakarattan başlatabilirsin (ör. `startAt: 35`),
   - `volume` alanıyla her şarkının ses seviyesini (`0.0` – `1.0`) ayrı ayrı ayarlayabilirsin.

---

## Kendi Fotoğraflarını (Tabloları) Nasıl Eklersin?

1. Fotoğraflarını `photos/` klasörünün içine kopyala.
2. Dosya adlarını `photos/FOTO_ISIMLERI.txt` listesindeki gibi ver:
   - `photos/01-ocak-1.jpg` ... `photos/01-ocak-5.jpg`
   - `photos/02-subat-1.jpg` ... `photos/12-aralik-5.jpg`
3. Her tablonun başlığını, alt yazısını, ay sonu güzel sözlerini ve karakter renklerini (saç, mont, atkı rengi) `data/months.js` dosyasından istediğin gibi düzenleyebilirsin.

---

## Bilgisayarda Çalıştırma

Klasörün içinde bir yerel sunucu başlatabilir veya direkt `index.html` dosyasını tarayıcıda açabilirsin:

```bash
python3 -m http.server 8080
```

Ardından tarayıcıda `http://localhost:8080` adresini aç.

---

## İnternet Üzerinde Ücretsiz Yayınlama (Linkle Oynama)

Hiçbir derleme (build) gerektirmediği için saniyeler içinde yayınlayabilirsin:

### 1. En Kolay Yol: Netlify Drop (30 saniye)
1. [https://app.netlify.com/drop](https://app.netlify.com/drop) adresine gir.
2. `esra_alihan_yilbasi` klasörünü sayfaya sürükleyip bırak.
3. Sana anında bir link (`https://....netlify.app`) verecek — o linki sevgiline gönderdiğinde telefondan veya bilgisayardan direkt oynayabilir!

### 2. GitHub Pages
1. Bu klasörü bir GitHub reposuna yükle.
2. Repo ayarlarından **Settings → Pages → Branch: main** seçeneğini aktif et.
3. Bir dakika içinde `https://<kullanici-adin>.github.io/<repo-adin>/` adresinden yayına girer.

### 3. Vercel
1. [https://vercel.com](https://vercel.com) üzerinden projeyi yükle veya `npx vercel` çalıştır.
# E_A_Yilbasi
