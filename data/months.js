/**
 * Esra & Alihan — Bir Yılın Hikayesi (Yılbaşı Özel 2D Oyun)
 *
 * Bu dosyadan karakter isimlerini, özelliklerini, 12 ayın 5'er tablosunu (toplam 60 tablo),
 * fotoğraf yollarını, her aya özel şarkıları ve her ay sonunda çıkan güzel sözleri kolayca düzenleyebilirsin.
 *
 * FOTOĞRAF EKLEME:
 * "photos/" klasörüne aşağıda yazan isimlerle fotoğraflarını koyman yeterli!
 * Örnek: photos/01-ocak-1.jpg ... photos/01-ocak-5.jpg (her ay 5 fotoğraf)
 * (.jpg, .jpeg, .png veya .webp kullanabilirsin — uzantısı farklıysa aşağıdaki `image` yolunu güncelle.)
 * Henüz fotoğraf koyulmayan tablolar için oyun otomatik olarak o aya özel el çizimi illüstrasyon gösterir.
 *
 * HER AYA FARKLI ŞARKI EKLEME:
 * "music/" klasörüne her ay için şarkını koyman yeterli!
 * Örnek: music/01-ocak.mp3, music/02-subat.mp3 ... music/12-aralik.mp3
 * İstersen `startAt` alanına saniye yazarak şarkının tam nakarattan başlamasını sağlayabilirsin (örn: startAt: 42).
 */

window.GAME_CONFIG = {
  title: "Bir Yılın Hikayesi",
  subtitle: "Esra & Alihan • Yılbaşı Özel",
  yearLabel: "2026 → 2027",
  couple: {
    upperSprite: "assets/couple-upper.png",
    fullSprite: "assets/couple-full.png",
    partner1: {
      name: "Esra",
      headSprite: "assets/esra-head.png",
      hairColor: "#4e3629",       // Sıcak kumral
      hairHighlight: "#755543",   // Kumral ışık yansıması
      hairStyle: "long_wavy",     // Ortadan ayrık uzun dalgalı saç
      eyeColor: "#6c8556",        // Yeşil gözler
      skinColor: "#f8dfd0",       // Açık sıcak ten
      lipColor: "#c95b6b",        // Gül kurusu dudaklar
      earrings: true,             // Gümüş halka küpe
      coatColor: "#b8435e",       // Bordo-gül şık kaban
      coatAccent: "#8c2c44",
      scarfColor: "#f7e2c6",      // Krem yumuşak atkı
      pantsColor: "#262836",
    },
    partner2: {
      name: "Alihan",
      headSprite: "assets/alihan-head.png",
      hairColor: "#15151a",       // Siyah saç
      hairHighlight: "#333642",
      hairStyle: "short_side",    // Yana taranmış hacimli siyah saç
      eyeColor: "#4b2c1a",        // Kahverengi gözler
      skinColor: "#e8bc9b",       // Buğday/sıcak ten
      glasses: true,              // İnce yuvarlak metal çerçeveli gözlük
      beard: true,                // Bakımlı kısa sakal & bıyık
      beardColor: "rgba(24, 20, 22, 0.58)",
      coatColor: "#242c3c",       // Şık koyu antrasit/lacivert palto
      coatAccent: "#181d29",
      shirtColor: "#f5f6fa",      // Beyaz gömlek yakası
      scarfColor: "#c85a53",      // Sıcak bordo-kiremit atkı
      pantsColor: "#1a1e29",
    },
  },
  finale: {
    heading: "Mutlu Yıllar Sevgilim!",
    subheading: "12 Ay, 60 Anı, Sonsuz Sevgi...",
    letter:
      "Seninle geçen her ay, hayatımın en güzel tablosu oldu. Karlı kış akşamlarından 8 Nisan'daki doğum gününe, yıldızlı yaz gecelerinden 29 Eylül'deki ilk yıl dönümümüze, 30 Ekim'den bu yılbaşı gecesine kadar elimi hiç bırakmadığın için teşekkür ederim. Yeni yılda da el ele, yan yana, nice güzel anılar biriktirmek dileğiyle... Seni çok seviyorum.",
    signature: "Daima el ele — Esra & Alihan ♥",
    music: {
      src: "music/finale.mp3",
      title: "Yılbaşı Finali",
      artist: "",
      volume: 0.7,
      startAt: 0,
    },
  },
};

window.MONTHS_DATA = [
  {
    "id": 1,
    "slug": "ocak",
    "name": "Ocak",
    "season": "winter",
    "seasonLabel": "Kışın İlk Işığı",
    "weather": "snow",
    "timeOfDay": "twilight",
    "palette": {
      "skyTop": "#0e1a36",
      "skyMid": "#1e355e",
      "skyBottom": "#5d7ba6",
      "hillFar": "#243b61",
      "hillNear": "#334f78",
      "groundTop": "#e6eef8",
      "groundBottom": "#b7c9e0",
      "accent": "#9fd3ff",
      "lampGlow": "rgba(255, 224, 150, 0.45)"
    },
    "quoteTitle": "Ocak Biterken...",
    "quote": "Dışarıda ne kadar kar yağarsa yağsın, elini tuttuğum an dünyanın en sıcak mevsimi başlıyor.",
    "music": {
      "src": "music/01-ocak.mp3",
      "title": "Sana Aşık Oluyorum",
      "artist": "",
      "volume": 0.65,
      "startAt": 0
    },
    "paintings": [
      {
        "id": "01-1",
        "image": "photos/01-ocak-1.jpg",
        "title": "Ocak • Şehir Işıkları ve Akşam Yemeği",
        "date": "Ocak",
        "caption": "Yemek yemek üstüne ne düşünürsünüz bilmem, ama seninle bir masada oturmanın mutlulukla bir ilgisi olmalı.",
        "artTheme": "snowy_cabin",
        "poet": "Cemal Süreya"
      },
      {
        "id": "01-2",
        "image": "photos/01-ocak-4.jpg",
        "title": "Ocak • Baş Başa Bir Kış Günü",
        "date": "Ocak",
        "caption": "Sana gitme demeyeceğim, üşüyorsun ceketimi al.",
        "artTheme": "warm_coffee",
        "poet": "Özdemir Asaf"
      },
      {
        "id": "01-3",
        "image": "photos/01-ocak-2.jpg",
        "title": "Ocak • Bembeyaz Dağlarda Yanak Yanağa",
        "date": "Ocak",
        "caption": "Kardır yağan üstümüze geceden, yağmurlu karanlık bir düşünceden.",
        "artTheme": "snow_walk",
        "poet": "Ahmet Muhip Dıranas"
      },
      {
        "id": "01-4",
        "image": "photos/01-ocak-3.jpg",
        "title": "Ocak • Donmuş Göl Kıyısında Göz Göze",
        "date": "Ocak",
        "caption": "Seni düşünmek güzel şey, ümitli şey; dünyanın en güzel sesinden en güzel şarkıyı dinlemek gibi.",
        "artTheme": "lantern_night",
        "poet": "Nazım Hikmet"
      },
      {
        "id": "01-5",
        "image": "photos/01-ocak-5.jpg",
        "title": "Ocak • Karda Közde Mısır & Sıcak Çay",
        "date": "Ocak",
        "caption": "Kalpten kalbe bir yol vardır, görülmez.",
        "artTheme": "snowy_cabin",
        "poet": "Neşet Ertaş"
      }
    ]
  },
  {
    "id": 2,
    "slug": "subat",
    "name": "Şubat",
    "season": "winter",
    "seasonLabel": "Sevgi & Sıcaklık",
    "weather": "snow_hearts",
    "timeOfDay": "dusk",
    "palette": {
      "skyTop": "#24163b",
      "skyMid": "#5b2a58",
      "skyBottom": "#d87a8a",
      "hillFar": "#44224b",
      "hillNear": "#5c2e5d",
      "groundTop": "#f3e3ec",
      "groundBottom": "#cfaec0",
      "accent": "#ff9ebb",
      "lampGlow": "rgba(255, 195, 210, 0.48)"
    },
    "quoteTitle": "Şubat Biterken...",
    "quote": "Yılın en kısa ayı olabilir ama seninle geçen tek bir gülüş, bütün bir ömre bedel.",
    "music": {
      "src": "music/02-subat.mp3",
      "title": "Sevdim Seni Bir Kere",
      "artist": "",
      "volume": 0.65,
      "startAt": 0
    },
    "paintings": [
      {
        "id": "02-1",
        "image": "photos/02-subat-1.jpg",
        "title": "Şubat • Yağmur Altında En Güzel Gülüş",
        "date": "Şubat",
        "caption": "Beni bu güzel havalar mahvetti; böyle havada aşık oldum.",
        "artTheme": "lantern_night",
        "poet": "Orhan Veli Kanık"
      },
      {
        "id": "02-2",
        "image": "photos/02-subat-2.jpg",
        "title": "Şubat • Nergis Kokulu Bir Gün",
        "date": "Şubat",
        "caption": "Çiçekli şiirler yazmak istiyorum bayım.",
        "artTheme": "roses",
        "poet": "Didem Madak"
      },
      {
        "id": "02-3",
        "image": "photos/02-subat-3.jpg",
        "title": "Şubat • En Tatlı Öpücük Karesi",
        "date": "Şubat",
        "caption": "Gül kokuyorsun, bir de amansız güzel.",
        "artTheme": "heart_moon",
        "poet": "Edip Cansever"
      },
      {
        "id": "02-4",
        "image": "photos/02-subat-4.jpg",
        "title": "Şubat • Sıcacık Işıkların Altında",
        "date": "Şubat",
        "caption": "İki kalp arasında en kısa yol: Birbirine uzanmış iki kol.",
        "artTheme": "warm_coffee",
        "poet": "Cemal Süreya"
      },
      {
        "id": "02-5",
        "image": "photos/02-subat-5.jpg",
        "title": "Şubat • Metro Camındaki Yansımamız",
        "date": "Şubat",
        "caption": "Ne içindeyim zamanın, ne de büsbütün dışında.",
        "artTheme": "snow_walk",
        "poet": "Ahmet Hamdi Tanpınar"
      }
    ]
  },
  {
    "id": 3,
    "slug": "mart",
    "name": "Mart",
    "season": "spring",
    "seasonLabel": "Baharın Uyanışı",
    "weather": "petals",
    "timeOfDay": "morning",
    "palette": {
      "skyTop": "#3a6ea5",
      "skyMid": "#7db2db",
      "skyBottom": "#f5d7c8",
      "hillFar": "#588782",
      "hillNear": "#6ba186",
      "groundTop": "#89bd88",
      "groundBottom": "#5d8e62",
      "accent": "#ffc7d9",
      "lampGlow": "rgba(255, 236, 180, 0.35)"
    },
    "quoteTitle": "Mart Biterken...",
    "quote": "Bahar dallara değil, ilk önce senin gözlerine ve gülüşüne geliyor.",
    "music": {
      "src": "music/03-mart.mp3",
      "title": "Kozmos",
      "artist": "Redd",
      "volume": 0.65,
      "startAt": 0
    },
    "paintings": [
      {
        "id": "03-1",
        "image": "photos/03-mart-1.jpg",
        "title": "Mart • Çiçekli Bahçede İlk Bahar",
        "date": "Mart",
        "caption": "Bütün çiçekleri koparabilirsiniz ama baharın gelişini engelleyemezsiniz.",
        "artTheme": "spring_branch",
        "poet": "Pablo Neruda"
      },
      {
        "id": "03-2",
        "image": "photos/03-mart-2.jpg",
        "title": "Mart • Meydanda Göz Göze",
        "date": "Mart",
        "caption": "Ben sana mecburum bilemezsin, adını mıh gibi aklımda tutuyorum.",
        "artTheme": "sunny_park",
        "poet": "Attila İlhan"
      },
      {
        "id": "03-3",
        "image": "photos/03-mart-3.jpg",
        "title": "Mart • Akşam Işıklarının Altında",
        "date": "Mart",
        "caption": "Sevmek ne uzun kelime, derin deniz mavisi.",
        "artTheme": "blossom_path",
        "poet": "Cemal Süreya"
      },
      {
        "id": "03-4",
        "image": "photos/03-mart-4.jpg",
        "title": "Mart • Kampüs Koridorlarında Biz",
        "date": "Mart",
        "caption": "Hayat kısa, kuşlar uçuyor.",
        "artTheme": "daisy_field",
        "poet": "Cemal Süreya"
      },
      {
        "id": "03-5",
        "image": "photos/03-mart-5.jpg",
        "title": "Mart • Çiçeklerin En Güzeli Yanımda",
        "date": "Mart",
        "caption": "Kuş koysunlar yoluna.",
        "artTheme": "butterflies",
        "poet": "Nilgün Marmara"
      }
    ]
  },
  {
    "id": 4,
    "slug": "nisan",
    "name": "Nisan",
    "season": "spring",
    "seasonLabel": "8 Nisan • Esra'nın Doğum Günü 🎂",
    "specialDay": {
      "date": "8 Nisan",
      "shortBadge": "🎂 8 Nisan",
      "bannerText": "★ 8 NİSAN • İYİ Kİ DOĞDUN ESRA ★",
      "toastText": "🎂 8 Nisan — İyi ki doğdun, iyi ki hayatımdasın sevgilim Esra!",
      "type": "birthday_esra"
    },
    "weather": "rain_petals",
    "timeOfDay": "day",
    "palette": {
      "skyTop": "#3d5e80",
      "skyMid": "#7ea8be",
      "skyBottom": "#d9e8ef",
      "hillFar": "#557d7d",
      "hillNear": "#659684",
      "groundTop": "#7bb57e",
      "groundBottom": "#4e805a",
      "accent": "#a8e6cf",
      "lampGlow": "rgba(255, 240, 190, 0.38)"
    },
    "quoteTitle": "Nisan & 8 Nisan'ın Mucizesi...",
    "quote": "8 Nisan'da sadece sen doğmadın sevgilim; benim hayatımın en güzel anlamı da o gün doğdu. İyi ki varsın, iyi ki benimsin.",
    "music": {
      "src": "music/04-nisan.mp3",
      "title": "Her Şey Senle",
      "artist": "",
      "volume": 0.65,
      "startAt": 0
    },
    "paintings": [
      {
        "id": "04-1",
        "image": "photos/04-nisan-1.jpg",
        "title": "Nisan • Taş Duvarların Işığında",
        "date": "Nisan",
        "caption": "Ne zaman seni düşünsem, bir ceylan su içmeye iner.",
        "artTheme": "umbrella_rain",
        "poet": "İlhan Berk"
      },
      {
        "id": "04-2",
        "image": "photos/04-nisan-2.jpg",
        "title": "8 Nisan • İyi ki Doğdun Esra!",
        "date": "8 Nisan • Esra'nın Doğum Günü",
        "caption": "Tesadüf seni önüme çıkarmasaydı, gene aynı şekilde fakat her şeyden habersiz yaşayıp gidecektim.",
        "artTheme": "birthday_cake",
        "isSpecial": true,
        "specialBadge": "🎂 8 Nisan",
        "poet": "Sabahattin Ali"
      },
      {
        "id": "04-3",
        "image": "photos/04-nisan-3.jpg",
        "title": "Nisan • Galata'da Göz Göze",
        "date": "Nisan",
        "caption": "İstanbul'u dinliyorum, gözlerim kapalı.",
        "artTheme": "rainbow_hills",
        "poet": "Orhan Veli Kanık"
      },
      {
        "id": "04-4",
        "image": "photos/04-nisan-4.jpg",
        "title": "Nisan • Renkli Sokaklarda Biz",
        "date": "Nisan",
        "caption": "Sana dün bir tepeden baktım aziz İstanbul.",
        "artTheme": "wildflowers",
        "poet": "Yahya Kemal Beyatlı"
      },
      {
        "id": "04-5",
        "image": "photos/04-nisan-5.jpg",
        "title": "Nisan • Kız Kulesi'nde Gün Batımı",
        "date": "Nisan",
        "caption": "En güzel deniz: henüz gidilmemiş olanıdır.",
        "artTheme": "blossom_path",
        "poet": "Nazım Hikmet"
      }
    ]
  },
  {
    "id": 5,
    "slug": "mayis",
    "name": "Mayıs",
    "season": "spring",
    "seasonLabel": "Çiçeklenen Günler",
    "weather": "dandelions",
    "timeOfDay": "afternoon",
    "palette": {
      "skyTop": "#2f80c2",
      "skyMid": "#75bce6",
      "skyBottom": "#fcebb6",
      "hillFar": "#5aa079",
      "hillNear": "#6db876",
      "groundTop": "#85c768",
      "groundBottom": "#559449",
      "accent": "#ffe680",
      "lampGlow": "rgba(255, 242, 165, 0.35)"
    },
    "quoteTitle": "Mayıs Biterken...",
    "quote": "Her papatyada 'seviyor' çıkmasına gerek yok; kalbim her gün yeniden seni seçiyor.",
    "music": {
      "src": "music/05-mayis.mp3",
      "title": "Aylardan Mayıs",
      "artist": "Göksel İpekçi",
      "volume": 0.65,
      "startAt": 0
    },
    "paintings": [
      {
        "id": "05-1",
        "image": "photos/05-mayis-1.jpg",
        "title": "Mayıs • Karaoke Gecesi & Şarkılarımız",
        "date": "Mayıs",
        "caption": "Seni saklayacağım inan; yazdıklarımda, çizdiklerimde, şarkılarımda, sözlerimde.",
        "artTheme": "daisy_field",
        "poet": "Özdemir Asaf"
      },
      {
        "id": "05-2",
        "image": "photos/05-mayis-2.jpg",
        "title": "Mayıs • Kumsalda Güneşli Bir Gün",
        "date": "Mayıs",
        "caption": "İkimiz birden sevinebiliriz, göğe bakalım.",
        "artTheme": "picnic_sun",
        "poet": "Turgut Uyar"
      },
      {
        "id": "05-3",
        "image": "photos/05-mayis-3.jpg",
        "title": "Mayıs • Deniz Kıyısında Piknik",
        "date": "Mayıs",
        "caption": "Gün eksilmesin penceremden.",
        "artTheme": "butterflies",
        "poet": "Cahit Sıtkı Tarancı"
      },
      {
        "id": "05-4",
        "image": "photos/05-mayis-4.jpg",
        "title": "Mayıs • Yemyeşil Tepelerde",
        "date": "Mayıs",
        "caption": "Gönül kimi severse, güzel odur.",
        "artTheme": "sunny_park",
        "poet": "Neşet Ertaş"
      },
      {
        "id": "05-5",
        "image": "photos/05-mayis-5.jpg",
        "title": "Mayıs • Sımsıkı Sarıldığımız O An",
        "date": "Mayıs",
        "caption": "Senin bu ellerinde ne var bilmiyorum, göğe bakalım.",
        "artTheme": "golden_hour",
        "poet": "Turgut Uyar"
      }
    ]
  },
  {
    "id": 6,
    "slug": "haziran",
    "name": "Haziran",
    "season": "summer",
    "seasonLabel": "Mezuniyet & Yazın Kapısı 🎓",
    "weather": "fireflies_light",
    "timeOfDay": "golden",
    "palette": {
      "skyTop": "#1f6f9f",
      "skyMid": "#57b2cf",
      "skyBottom": "#ffd39b",
      "hillFar": "#3c888c",
      "hillNear": "#4d9e89",
      "groundTop": "#91c46c",
      "groundBottom": "#619147",
      "accent": "#ffd57e",
      "lampGlow": "rgba(255, 224, 130, 0.42)"
    },
    "quoteTitle": "Haziran Biterken...",
    "quote": "Güneşin en uzun kaldığı günler bile seninle bana hep kısa geliyor.",
    "music": {
      "src": "music/06-haziran.mp3",
      "title": "Dilerim Ki",
      "artist": "Dolu Kadehi Ters Tut",
      "volume": 0.65,
      "startAt": 0
    },
    "paintings": [
      {
        "id": "06-1",
        "image": "photos/06-haziran-1.jpg",
        "title": "Haziran • Mezuniyet Gururumuz",
        "date": "Haziran",
        "caption": "Güzel günler göreceğiz çocuklar, güneşli günler göreceğiz.",
        "artTheme": "summer_sun",
        "poet": "Nazım Hikmet"
      },
      {
        "id": "06-2",
        "image": "photos/06-haziran-2.jpg",
        "title": "Haziran • Festivalde Göz Göze",
        "date": "Haziran",
        "caption": "Güzelliğin on par'etmez, bu bendeki aşk olmasa.",
        "artTheme": "golden_hour",
        "poet": "Aşık Veysel"
      },
      {
        "id": "06-3",
        "image": "photos/06-haziran-3.jpg",
        "title": "Haziran • Konserde Yağmur Altında",
        "date": "Haziran",
        "caption": "Sen kocaman çöllerde bir kalabalık gibisin, kocaman denizlerde ender bir balık gibisin.",
        "artTheme": "umbrella_rain",
        "poet": "Özdemir Asaf"
      },
      {
        "id": "06-4",
        "image": "photos/06-haziran-4.jpg",
        "title": "Haziran • Vahşi Batı'da İkimiz",
        "date": "Haziran",
        "caption": "Tuttukça güçleniyorum, kalabalık oluyorum.",
        "artTheme": "sunny_park",
        "poet": "Turgut Uyar"
      },
      {
        "id": "06-5",
        "image": "photos/06-haziran-5.jpg",
        "title": "Haziran • Sahilde Kızıl Gün Batımı",
        "date": "Haziran",
        "caption": "Bir yer var, biliyorum; her şeyi söylemek mümkün.",
        "artTheme": "beach_sunset",
        "poet": "Orhan Veli Kanık"
      },
      {
        "id": "06-6",
        "image": "photos/06-haziran-6.jpg",
        "title": "Haziran • Mezuniyet Balosu",
        "date": "Haziran",
        "caption": "Yeryüzü aşkın yüzü oluncaya dek.",
        "artTheme": "pier_evening",
        "poet": "Adnan Yücel"
      },
      {
        "id": "06-7",
        "image": "photos/06-haziran-7.jpg",
        "title": "Haziran • Sarı Çiçekli Yaylada El Ele",
        "date": "Haziran",
        "caption": "Memleket isterim; gök mavi, dal yeşil, tarla sarı olsun.",
        "artTheme": "daisy_field",
        "poet": "Cahit Sıtkı Tarancı"
      },
      {
        "id": "06-8",
        "image": "photos/06-haziran-8.jpg",
        "title": "Haziran • Diplomalar Havaya! 🎓",
        "date": "Haziran",
        "caption": "En güzel günlerimiz: henüz yaşamadıklarımız.",
        "artTheme": "summer_sun",
        "poet": "Nazım Hikmet"
      }
    ]
  },
  {
    "id": 7,
    "slug": "temmuz",
    "name": "Temmuz",
    "season": "summer",
    "seasonLabel": "Gün Batımı & Deniz",
    "weather": "fireflies",
    "timeOfDay": "sunset",
    "palette": {
      "skyTop": "#2b285c",
      "skyMid": "#c75b7a",
      "skyBottom": "#ffb26b",
      "hillFar": "#5d3b66",
      "hillNear": "#7d456b",
      "groundTop": "#d9a975",
      "groundBottom": "#a8774b",
      "accent": "#ffcf7d",
      "lampGlow": "rgba(255, 198, 120, 0.5)"
    },
    "quoteTitle": "Temmuz Biterken...",
    "quote": "Deniz kıyısındaki en güzel gün batımı bile, senin gözlerindeki ışıltıyla yarışamaz.",
    "music": {
      "src": "music/07-temmuz.mp3",
      "title": "Temmuz Şarkımız",
      "artist": "",
      "volume": 0.65,
      "startAt": 0
    },
    "paintings": [
      {
        "id": "07-1",
        "image": "photos/07-temmuz-1.jpg",
        "title": "Temmuz • Tablo I",
        "date": "Temmuz",
        "caption": "Karadutum, çatal karam, çingenem; daha nem olacaktın bir tanem.",
        "artTheme": "beach_sunset",
        "poet": "Bedri Rahmi Eyüboğlu"
      },
      {
        "id": "07-2",
        "image": "photos/07-temmuz-2.jpg",
        "title": "Temmuz • Tablo II",
        "date": "Temmuz",
        "caption": "Her şey sende gizli; yerin seni çektiği kadar ağırsın, kanatların çırpındığı kadar hafif.",
        "artTheme": "ice_cream",
        "poet": "Can Yücel"
      },
      {
        "id": "07-3",
        "image": "photos/07-temmuz-3.jpg",
        "title": "Temmuz • Tablo III",
        "date": "Temmuz",
        "caption": "Bütün mümkünlerin kıyısındayım.",
        "artTheme": "pier_evening",
        "poet": "Turgut Uyar"
      },
      {
        "id": "07-4",
        "image": "photos/07-temmuz-4.jpg",
        "title": "Temmuz • Tablo IV",
        "date": "Temmuz",
        "caption": "Ne kadar yaşarsan yaşa, sevdiğin kadardır ömrün.",
        "artTheme": "sailboat",
        "poet": "Can Yücel"
      },
      {
        "id": "07-5",
        "image": "photos/07-temmuz-5.jpg",
        "title": "Temmuz • Tablo V",
        "date": "Temmuz",
        "caption": "Denize bakan evler gibiydim seninle.",
        "artTheme": "golden_hour",
        "poet": "İlhan Berk"
      }
    ]
  },
  {
    "id": 8,
    "slug": "agustos",
    "name": "Ağustos",
    "season": "summer",
    "seasonLabel": "Yıldızlı Geceler",
    "weather": "stars",
    "timeOfDay": "night",
    "palette": {
      "skyTop": "#090e26",
      "skyMid": "#192654",
      "skyBottom": "#3a4c7d",
      "hillFar": "#162140",
      "hillNear": "#223157",
      "groundTop": "#364f5e",
      "groundBottom": "#203340",
      "accent": "#ffe89e",
      "lampGlow": "rgba(255, 232, 158, 0.52)"
    },
    "quoteTitle": "Ağustos Biterken...",
    "quote": "Gökyüzünden bir yıldız kaysa dileyeceğim tek şey belli: Her mevsimi seninle yaşamak.",
    "music": {
      "src": "music/08-agustos.mp3",
      "title": "Ağustos Şarkımız",
      "artist": "",
      "volume": 0.65,
      "startAt": 0
    },
    "paintings": [
      {
        "id": "08-1",
        "image": "photos/08-agustos-1.jpg",
        "title": "Ağustos • Tablo I",
        "date": "Ağustos",
        "caption": "Bir bozuk saattir yüreğim, hep sende durur.",
        "artTheme": "starry_sky",
        "poet": "Turgut Uyar"
      },
      {
        "id": "08-2",
        "image": "photos/08-agustos-2.jpg",
        "title": "Ağustos • Tablo II",
        "date": "Ağustos",
        "caption": "Sana söylemek istediğim en güzel söz: henüz söylememiş olduğum sözdür.",
        "artTheme": "moon_lake",
        "poet": "Nazım Hikmet"
      },
      {
        "id": "08-3",
        "image": "photos/08-agustos-3.jpg",
        "title": "Ağustos • Tablo III",
        "date": "Ağustos",
        "caption": "Büyüdükçe büyüyor gözlerin, ben sana mecburum bilemezsin.",
        "artTheme": "campfire",
        "poet": "Attila İlhan"
      },
      {
        "id": "08-4",
        "image": "photos/08-agustos-4.jpg",
        "title": "Ağustos • Tablo IV",
        "date": "Ağustos",
        "caption": "Gece yıldızlara bak; gülen bir yıldız görürsen bil ki sana gülümsüyorum.",
        "artTheme": "heart_moon",
        "poet": "Antoine de Saint-Exupéry"
      },
      {
        "id": "08-5",
        "image": "photos/08-agustos-5.jpg",
        "title": "Ağustos • Tablo V",
        "date": "Ağustos",
        "caption": "Tahir olmak da ayıp değil, Zühre olmak da.",
        "artTheme": "starry_sky",
        "poet": "Nazım Hikmet"
      }
    ]
  },
  {
    "id": 9,
    "slug": "eylul",
    "name": "Eylül",
    "season": "autumn",
    "seasonLabel": "29 Eylül • İlk Yıl Dönümümüz ♥",
    "specialDay": {
      "date": "29 Eylül",
      "shortBadge": "♥ 29 Eylül",
      "bannerText": "♥ 29 EYLÜL • 1. YIL DÖNÜMÜMÜZ ♥",
      "toastText": "♥ 29 Eylül — İlk yıl dönümümüz kutlu olsun sevgilim! Nice yıllarımıza...",
      "type": "anniversary"
    },
    "weather": "leaves",
    "timeOfDay": "golden",
    "palette": {
      "skyTop": "#3e4e7a",
      "skyMid": "#b57c6c",
      "skyBottom": "#f4c995",
      "hillFar": "#7a534c",
      "hillNear": "#9c6747",
      "groundTop": "#c98b4f",
      "groundBottom": "#8f592d",
      "accent": "#ffbd69",
      "lampGlow": "rgba(255, 206, 130, 0.45)"
    },
    "quoteTitle": "29 Eylül • İlk Yıl Dönümümüz...",
    "quote": "29 Eylül'de başlayan hikayemiz bir yılı geride bıraktı ama sana olan heyecanım ilk günkü gibi taze. İlk yıl dönümümüz kutlu olsun sevgilim, nice ömür boyu yıl dönümlerine...",
    "music": {
      "src": "music/09-eylul.mp3",
      "title": "Eylül Şarkımız",
      "artist": "",
      "volume": 0.65,
      "startAt": 0
    },
    "paintings": [
      {
        "id": "09-1",
        "image": "photos/09-eylul-1.jpg",
        "title": "Eylül • Tablo I",
        "date": "Eylül",
        "caption": "Mona Rosa, siyah güller, ak güller.",
        "artTheme": "autumn_lane",
        "poet": "Sezai Karakoç"
      },
      {
        "id": "09-2",
        "image": "photos/09-eylul-2.jpg",
        "title": "Eylül • Tablo II",
        "date": "Eylül",
        "caption": "Sevelim, sevilelim; dünya kimseye kalmaz.",
        "artTheme": "park_bench",
        "poet": "Yunus Emre"
      },
      {
        "id": "09-3",
        "image": "photos/09-eylul-3.jpg",
        "title": "Eylül • Tablo III",
        "date": "Eylül",
        "caption": "Gökyüzü gibi bir şey bu çocukluk, hiçbir yere gitmiyor.",
        "artTheme": "autumn_tea",
        "poet": "Edip Cansever"
      },
      {
        "id": "09-4",
        "image": "photos/09-eylul-4.jpg",
        "title": "Eylül • Tablo IV",
        "date": "Eylül",
        "caption": "Seni anlatabilmek seni; iyi çocuklara, kahramanlara.",
        "artTheme": "golden_hour",
        "poet": "Ahmed Arif"
      },
      {
        "id": "09-5",
        "image": "photos/09-eylul-5.jpg",
        "title": "29 Eylül • İlk Yıl Dönümümüz ♥",
        "date": "29 Eylül • 1. Yıl Dönümü",
        "caption": "Seninle olmak, bir ömrü aynı şarkıda yürümek gibi; nice yıllarımıza.",
        "artTheme": "anniversary_hearts",
        "isSpecial": true,
        "specialBadge": "♥ 29 Eylül",
        "poet": "Esra & Alihan • 29 Eylül"
      }
    ]
  },
  {
    "id": 10,
    "slug": "ekim",
    "name": "Ekim",
    "season": "autumn",
    "seasonLabel": "30 Ekim • Alihan'ın Doğum Günü 🎉",
    "specialDay": {
      "date": "30 Ekim",
      "shortBadge": "🎉 30 Ekim",
      "bannerText": "★ 30 EKİM • ALİHAN'IN DOĞUM GÜNÜ ★",
      "toastText": "🎉 30 Ekim — Doğum günümde yanımda olduğun için en büyük hediyem sensin!",
      "type": "birthday_alihan"
    },
    "weather": "leaves_heavy",
    "timeOfDay": "dusk",
    "palette": {
      "skyTop": "#2c1e38",
      "skyMid": "#8c3f49",
      "skyBottom": "#e88d5a",
      "hillFar": "#5e2b37",
      "hillNear": "#7d3c34",
      "groundTop": "#ba6536",
      "groundBottom": "#7a3b1d",
      "accent": "#ff9d5c",
      "lampGlow": "rgba(255, 185, 110, 0.5)"
    },
    "quoteTitle": "Ekim & 30 Ekim'in En Güzel Hediyesi...",
    "quote": "30 Ekim'de yeni bir yaşa girerken dilediğim tek şey, bundan sonraki bütün yaşlarımda elimi senin tutman. En güzel hediyem sensin.",
    "music": {
      "src": "music/10-ekim.mp3",
      "title": "Ekim Şarkımız",
      "artist": "",
      "volume": 0.65,
      "startAt": 0
    },
    "paintings": [
      {
        "id": "10-1",
        "image": "photos/10-ekim-1.jpg",
        "title": "Ekim • Tablo I",
        "date": "Ekim",
        "caption": "Ömür dediğin bir gündür, o da bugündür.",
        "artTheme": "maple_tree",
        "poet": "Can Yücel"
      },
      {
        "id": "10-2",
        "image": "photos/10-ekim-2.jpg",
        "title": "Ekim • Tablo II",
        "date": "Ekim",
        "caption": "İnsan sevdiğini gözlerinden tanır, karanlıkta bile.",
        "artTheme": "cozy_street",
        "poet": "Mevlana"
      },
      {
        "id": "10-3",
        "image": "photos/10-ekim-3.jpg",
        "title": "Ekim • Tablo III",
        "date": "Ekim",
        "caption": "Hayatta en büyük mutluluk, sevildiğimizi bilmektir.",
        "artTheme": "autumn_moon",
        "poet": "Victor Hugo"
      },
      {
        "id": "10-4",
        "image": "photos/10-ekim-4.jpg",
        "title": "Ekim • Tablo IV",
        "date": "Ekim",
        "caption": "Bir tek güle, bir tek gülüşe değer bazen bütün bir mevsim.",
        "artTheme": "warm_coffee",
        "poet": "Özdemir Asaf"
      },
      {
        "id": "10-5",
        "image": "photos/10-ekim-5.jpg",
        "title": "30 Ekim • Alihan'ın Doğum Günü 🎉",
        "date": "30 Ekim • Alihan'ın Doğum Günü",
        "caption": "Aşk, birbirine bakmak değil, birlikte aynı yöne bakmaktır.",
        "artTheme": "birthday_sparklers",
        "isSpecial": true,
        "specialBadge": "🎉 30 Ekim",
        "poet": "Antoine de Saint-Exupéry"
      }
    ]
  },
  {
    "id": 11,
    "slug": "kasim",
    "name": "Kasım",
    "season": "autumn",
    "seasonLabel": "Huzurlu Akşamlar",
    "weather": "mist_leaves",
    "timeOfDay": "twilight",
    "palette": {
      "skyTop": "#1a1b33",
      "skyMid": "#3c3b61",
      "skyBottom": "#8a6d7b",
      "hillFar": "#2f2e4d",
      "hillNear": "#453e59",
      "groundTop": "#6d5c63",
      "groundBottom": "#463a42",
      "accent": "#f5c28b",
      "lampGlow": "rgba(255, 209, 145, 0.52)"
    },
    "quoteTitle": "Kasım Biterken...",
    "quote": "Sisli ve serin Kasım akşamlarında bile kalbimin en parlak ışığı sensin.",
    "music": {
      "src": "music/11-kasim.mp3",
      "title": "Kasım Şarkımız",
      "artist": "",
      "volume": 0.65,
      "startAt": 0
    },
    "paintings": [
      {
        "id": "11-1",
        "image": "photos/11-kasim-1.jpg",
        "title": "Kasım • Tablo I",
        "date": "Kasım",
        "caption": "Aşkın gözleri kör değildir; aksine her şeyi daha güzel görür.",
        "artTheme": "rainy_window",
        "poet": "Mevlana"
      },
      {
        "id": "11-2",
        "image": "photos/11-kasim-2.jpg",
        "title": "Kasım • Tablo II",
        "date": "Kasım",
        "caption": "Yalnızlık paylaşılmaz, paylaşılırsa yalnızlık olmaz.",
        "artTheme": "lantern_bridge",
        "poet": "Özdemir Asaf"
      },
      {
        "id": "11-3",
        "image": "photos/11-kasim-3.jpg",
        "title": "Kasım • Tablo III",
        "date": "Kasım",
        "caption": "Hasretinden prangalar eskittim.",
        "artTheme": "cozy_books",
        "poet": "Ahmed Arif"
      },
      {
        "id": "11-4",
        "image": "photos/11-kasim-4.jpg",
        "title": "Kasım • Tablo IV",
        "date": "Kasım",
        "caption": "Kalp bir bahçedir; içinde yalnızca sevgi açar.",
        "artTheme": "warm_coffee",
        "poet": "Yunus Emre"
      },
      {
        "id": "11-5",
        "image": "photos/11-kasim-5.jpg",
        "title": "Kasım • Tablo V",
        "date": "Kasım",
        "caption": "Sevgi bir güneştir, karanlığı dağıtan.",
        "artTheme": "lantern_night",
        "poet": "Sabahattin Ali"
      }
    ]
  },
  {
    "id": 12,
    "slug": "aralik",
    "name": "Aralık",
    "season": "newyear",
    "seasonLabel": "Yılbaşı Büyüsü",
    "weather": "snow_magic",
    "timeOfDay": "night",
    "palette": {
      "skyTop": "#091229",
      "skyMid": "#142952",
      "skyBottom": "#2e4f7d",
      "hillFar": "#162d4f",
      "hillNear": "#213f69",
      "groundTop": "#eef5ff",
      "groundBottom": "#c3d5ec",
      "accent": "#ffd86b",
      "lampGlow": "rgba(255, 224, 128, 0.6)"
    },
    "quoteTitle": "Aralık & Yılbaşı Gecesi...",
    "quote": "Bir yılı daha el ele bitiriyoruz sevgilim. Yeni yılın bana verebileceği en büyük hediye zaten yanımda: Sensin.",
    "music": {
      "src": "music/12-aralik.mp3",
      "title": "Aralık Şarkımız",
      "artist": "",
      "volume": 0.65,
      "startAt": 0
    },
    "paintings": [
      {
        "id": "12-1",
        "image": "photos/12-aralik-1.jpg",
        "title": "Aralık • Tablo I",
        "date": "Aralık",
        "caption": "Seni sevmek, yaşamanın en güzel biçimidir.",
        "artTheme": "holiday_lights",
        "poet": "Nazım Hikmet"
      },
      {
        "id": "12-2",
        "image": "photos/12-aralik-2.jpg",
        "title": "Aralık • Tablo II",
        "date": "Aralık",
        "caption": "Bir gülüşün yeter, bütün kışı bahara çevirmeye.",
        "artTheme": "christmas_tree",
        "poet": "Cemal Süreya"
      },
      {
        "id": "12-3",
        "image": "photos/12-aralik-3.jpg",
        "title": "Aralık • Tablo III",
        "date": "Aralık",
        "caption": "Gözlerin diyorum, kalbimin en güzel sığınağı.",
        "artTheme": "snow_walk",
        "poet": "Özdemir Asaf"
      },
      {
        "id": "12-4",
        "image": "photos/12-aralik-4.jpg",
        "title": "Aralık • Tablo IV",
        "date": "Aralık",
        "caption": "Sen varsan, her yeni yıl bir mucizedir.",
        "artTheme": "warm_coffee",
        "poet": "Can Yücel"
      },
      {
        "id": "12-5",
        "image": "photos/12-aralik-5.jpg",
        "title": "Aralık • Tablo V",
        "date": "Aralık",
        "caption": "Ve en güzel şiir, henüz el ele yazacağımız yıllardır.",
        "artTheme": "newyear_fireworks",
        "poet": "Esra & Alihan • Yılbaşı"
      }
    ]
  }
];
