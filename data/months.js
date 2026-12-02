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
    upperSprite: "assets/couple-upper.png?v=2",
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
    eyebrow: "2026 → 2027 • YILBAŞI MEKTUBUM",
    heading: "Mutlu Yıllar, Esra’m",
    subheading: "12 Ay • 76 Anı • Tek Bir Hikaye",
    salutation: "Canım Sevgilim Esra,",
    paragraphs: [
      "Az önce el ele yürüdüğümüz bu on iki ayın her bir karesine baktığımda, içimde kelimelere sığmayan kocaman bir şükür büyüyor. Ocak ayının karlı dağlarından ve buz tutmuş göl kıyısındaki o sıcacık bakışından, Şubat ve Mart’ın huzurlu akşamlarına kadar seninle geçirdiğim her gün, hayatıma bambaşka bir anlam kattı.",
      "8 Nisan’da doğum gününü kutlarken yüzündeki o çocuksu ışıltı, Galata’nın ve Kuzguncuk’un sokaklarında elini sımsıkı tutarak yürümek, Mayıs’ın bahar kokusunu seninle içine çekmek... Hepsi dün gibi aklımda. Haziran’da mezuniyet gururumuzu paylaşmak, yağmurun altında sırılsıklam ıslanırken bile kahkahalarla şarkılara eşlik etmek, Temmuz ve Ağustos’un güneşli yollarında, çimenlerin üzerinde, boyalı ellerle ve bitmeyen sohbetlerle yazı yaşamak bana seninle her mevsimin ayrı güzel olduğunu öğretti.",
      "Ve 29 Eylül... Birlikte ilk yılımızı geride bıraktığımız o akşam, sana bakarken kalbim hâlâ ilk günkü gibi hızlı atıyordu. 30 Ekim’de yeni yaşıma girerken yanımda gülümseyişini gördüğümde bir kez daha anladım: Hayatta alabileceğim en büyük hediye hiçbir pakete sığmaz, çünkü o zaten elimi tutan sensin.",
      "Ama bu yılı benim için eşsiz kılan sadece büyük günler ya da özel kutlamalar değil; evde en doğal halimizle güldüğümüz akşamlar, anlamsız şakalaşmalarımız, karşılıklı içtiğimiz çaylar, yolda yürürken göz göze gelip durduk yere gülümsemelerimiz... Seninle en sıradan an bile ömür boyu saklamak isteyeceğim bir tabloya dönüşüyor.",
      "Şimdi koca bir yılı anı defterimize sığdırıp yeni bir yıla adım atıyoruz. Önümüzdeki yılda da yeni şehirler görelim, yeni şarkılar biriktirelim, bazen yağmurda ıslanalım, bazen sıcacık bir odada sessizce birbirimize sarılalım. Nereye gidersek gidelim, hangi mevsimde olursak olalım, yürümek istediğim tek yol seninle el ele yürüdüğüm yol.",
      "Hayatıma kattığın her renk, yüzüme kondurduğun her gülüş ve kalbime verdiğin bu eşsiz huzur için sana binlerce kez teşekkür ederim. İyi ki varsın, iyi ki benimsin, iyi ki her yeni yıla seninle giriyorum. Mutlu yıllar sevgilim; seni her geçen gün daha da çok seviyorum."
    ],
    signature: "Daima el ele, sonsuza dek senin",
    signatureName: "Alihan ♥",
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
        "caption": "Gözlerin diyorum, dünyaya açılan en güzel pencere.",
        "artTheme": "snowy_cabin",
        "poet": "Cemal Süreya"
      },
      {
        "id": "01-2",
        "image": "photos/01-ocak-4.jpg",
        "title": "Ocak • Baş Başa Bir Kış Günü",
        "date": "Ocak",
        "caption": "Ellerini tuttuğum an içimdeki bütün soğuklar eriyip bahara dönüyor.",
        "artTheme": "warm_coffee",
        "poet": "Özdemir Asaf"
      },
      {
        "id": "01-3",
        "image": "photos/01-ocak-2.jpg",
        "title": "Ocak • Bembeyaz Dağlarda Yanak Yanağa",
        "date": "Ocak",
        "caption": "İçimi ısıtan bir güneş gibisin, bütün kışlarıma inat.",
        "artTheme": "snow_walk",
        "poet": "Attila İlhan"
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
        "caption": "Bir gülüşünle dünyanın bütün karanlığı dağılır.",
        "artTheme": "lantern_night",
        "poet": "Edip Cansever"
      },
      {
        "id": "02-2",
        "image": "photos/02-subat-2.jpg",
        "title": "Şubat • Nergis Kokulu Bir Gün",
        "date": "Şubat",
        "caption": "Gül kokuyorsun, bir de amansız güzel.",
        "artTheme": "roses",
        "poet": "Edip Cansever"
      },
      {
        "id": "02-3",
        "image": "photos/02-subat-3.jpg",
        "title": "Şubat • En Tatlı Öpücük Karesi",
        "date": "Şubat",
        "caption": "Beni öp, sonra doğur beni.",
        "artTheme": "heart_moon",
        "poet": "Cemal Süreya"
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
        "caption": "Başını göğsüme yasladığında bütün dünya susuyor, sadece kalbimiz konuşuyor.",
        "artTheme": "snow_walk",
        "poet": "Sabahattin Ali"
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
        "caption": "Sen çıkardın karşıma, bütün mevsimler bahar oldu.",
        "artTheme": "spring_branch",
        "poet": "Edip Cansever"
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
        "caption": "Öyle güzelsin ki, kuş koysunlar yoluna.",
        "artTheme": "daisy_field",
        "poet": "Nilgün Marmara"
      },
      {
        "id": "03-5",
        "image": "photos/03-mart-5.jpg",
        "title": "Mart • Çiçeklerin En Güzeli Yanımda",
        "date": "Mart",
        "caption": "Kalbimde açan en güzel çiçek hep senin adınla anılır.",
        "artTheme": "butterflies",
        "poet": "Edip Cansever"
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
        "caption": "Bana dünyada en büyük iyiliği sen yaptın: Var oldun.",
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
        "caption": "Dünyada hiçbir şey, senin yüzündeki bir tebessüm kadar değerli değildir.",
        "artTheme": "rainbow_hills",
        "poet": "Sabahattin Ali"
      },
      {
        "id": "04-4",
        "image": "photos/04-nisan-4.jpg",
        "title": "Nisan • Renkli Sokaklarda Biz",
        "date": "Nisan",
        "caption": "Büyüdükçe büyüyor gözlerin, ben sana mecburum bilemezsin.",
        "artTheme": "wildflowers",
        "poet": "Attila İlhan"
      },
      {
        "id": "04-5",
        "image": "photos/04-nisan-5.jpg",
        "title": "Nisan • Kız Kulesi'nde Gün Batımı",
        "date": "Nisan",
        "caption": "Gözlerine baktıkça bütün güzel yarınlarımı orada görüyorum.",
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
        "caption": "Bir incecik tebessümün, bütün yorgunluğumu alır gider.",
        "artTheme": "butterflies",
        "poet": "Cahit Zarifoğlu"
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
        "caption": "En güzel günlerimiz: henüz birlikte yaşamadıklarımız.",
        "artTheme": "summer_sun",
        "poet": "Nazım Hikmet"
      },
      {
        "id": "06-2",
        "image": "photos/06-haziran-2.jpg",
        "title": "Haziran • Festivalde Göz Göze",
        "date": "Haziran",
        "caption": "Sevdanla güzelleşiyor bu dünya; seninle her şey daha anlamlı.",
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
        "caption": "Tuttukça güçleniyorum, kalabalık oluyorum; bırakma ellerimi.",
        "artTheme": "sunny_park",
        "poet": "Turgut Uyar"
      },
      {
        "id": "06-5",
        "image": "photos/06-haziran-5.jpg",
        "title": "Haziran • Sahilde Kızıl Gün Batımı",
        "date": "Haziran",
        "caption": "Gözlerin bana her baktığında yeniden doğuyorum.",
        "artTheme": "beach_sunset",
        "poet": "Ümit Yaşar Oğuzcan"
      },
      {
        "id": "06-6",
        "image": "photos/06-haziran-6.jpg",
        "title": "Haziran • Mezuniyet Balosu",
        "date": "Haziran",
        "caption": "Yeryüzü aşkın yüzü oluncaya dek, hep el ele.",
        "artTheme": "pier_evening",
        "poet": "Adnan Yücel"
      },
      {
        "id": "06-7",
        "image": "photos/06-haziran-7.jpg",
        "title": "Haziran • Sarı Çiçekli Yaylada El Ele",
        "date": "Haziran",
        "caption": "Ellerini tuttuğumda zamanın durmasını diliyorum.",
        "artTheme": "daisy_field",
        "poet": "Cahit Zarifoğlu"
      },
      {
        "id": "06-8",
        "image": "photos/06-haziran-8.jpg",
        "title": "Haziran • Diplomalar Havaya! 🎓",
        "date": "Haziran",
        "caption": "Aşk, iki kişinin dünyayı yeniden kurmasıdır.",
        "artTheme": "summer_sun",
        "poet": "İlhan Berk"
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
      "title": "Küskün Yengeç",
      "artist": "Narda Afrika",
      "volume": 0.65,
      "startAt": 0
    },
    "paintings": [
      {
        "id": "07-0",
        "image": "photos/07-temmuz-0.jpg",
        "title": "Temmuz • El Ele Yeni Yolculuğa Merhaba",
        "date": "Temmuz",
        "caption": "Seninle her yolculuk bir masal; elin elimde oldukça bütün yollar güzel.",
        "poet": "Cemal Süreya",
        "artTheme": "summer_sun"
      },
      {
        "id": "07-1",
        "image": "photos/07-temmuz-1.jpg",
        "title": "Temmuz • Tatlı Bir Donut Molası",
        "date": "Temmuz",
        "caption": "Karadutum, çatal karam, çingenem; daha nem olacaktın bir tanem.",
        "artTheme": "beach_sunset",
        "poet": "Bedri Rahmi Eyüboğlu"
      },
      {
        "id": "07-2",
        "image": "photos/07-temmuz-2.jpg",
        "title": "Temmuz • Kırmızı Klasikler ve Biz",
        "date": "Temmuz",
        "caption": "Sen benim sarhoşluğumsun; ne ayıldım, ne ayılabilirim, ne ayılmak isterim.",
        "artTheme": "ice_cream",
        "poet": "Nazım Hikmet"
      },
      {
        "id": "07-3",
        "image": "photos/07-temmuz-3.jpg",
        "title": "Temmuz • Gözlükleri Değiş Tokuş",
        "date": "Temmuz",
        "caption": "Ne kadar yaşarsan yaşa, sevdiğin kadardır ömrün.",
        "artTheme": "pier_evening",
        "poet": "Can Yücel"
      },
      {
        "id": "07-4",
        "image": "photos/07-temmuz-4.jpg",
        "title": "Temmuz • Ahşap Çatı Katında Göz Göze",
        "date": "Temmuz",
        "caption": "Seninle yan yana olmak, masmavi bir denize karşı uyanmak gibi.",
        "artTheme": "sailboat",
        "poet": "İlhan Berk"
      },
      {
        "id": "07-5",
        "image": "photos/07-temmuz-5.jpg",
        "title": "Temmuz • Minik Ördeğimizle Selfie",
        "date": "Temmuz",
        "caption": "Bir gün değil, her gün yeniden aşık oluyorum sana.",
        "artTheme": "golden_hour",
        "poet": "Ümit Yaşar Oğuzcan"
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
      "title": "Ne Güzel Güldün",
      "artist": "Pinhâni",
      "volume": 0.65,
      "startAt": 0
    },
    "paintings": [
      {
        "id": "08-1",
        "image": "photos/08-agustos-1.jpg",
        "title": "Ağustos • Çimenlerde Yaz Güneşi",
        "date": "Ağustos",
        "caption": "Yüreğim hep sende durur; her atışı senin adını fısıldar.",
        "artTheme": "starry_sky",
        "poet": "Turgut Uyar"
      },
      {
        "id": "08-2",
        "image": "photos/08-agustos-2.jpg",
        "title": "Ağustos • Ellerinin Arasında Huzur",
        "date": "Ağustos",
        "caption": "Sana söylemek istediğim en güzel söz: henüz söylememiş olduğum sözdür.",
        "artTheme": "moon_lake",
        "poet": "Nazım Hikmet"
      },
      {
        "id": "08-3",
        "image": "photos/08-agustos-3.jpg",
        "title": "Ağustos • Altın Saatte Yanak Yanağa",
        "date": "Ağustos",
        "caption": "İnsan sevdiğini gözlerinden tanır, karanlıkta bile.",
        "artTheme": "campfire",
        "poet": "Mevlana"
      },
      {
        "id": "08-4",
        "image": "photos/08-agustos-4.jpg",
        "title": "Ağustos • Kedili Tuval & Boyalı Burun",
        "date": "Ağustos",
        "caption": "Gece yıldızlara bak; gülen bir yıldız görürsen bil ki sana gülümsüyorum.",
        "artTheme": "heart_moon",
        "poet": "Antoine de Saint-Exupéry"
      },
      {
        "id": "08-5",
        "image": "photos/08-agustos-5.jpg",
        "title": "Ağustos • Mavi Örtüde Yaz Pikniği",
        "date": "Ağustos",
        "caption": "Seni, nasıl ve ne zaman başladığını bilmeden, doğrudan ve tereddütsüz seviyorum.",
        "artTheme": "starry_sky",
        "poet": "Pablo Neruda"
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
      "title": "Eylül Akşamı",
      "artist": "Pilli Bebek",
      "volume": 0.65,
      "startAt": 0
    },
    "paintings": [
      {
        "id": "09-1",
        "image": "photos/09-eylul-3.jpg",
        "title": "Eylül • Sonbahar Güneşinde Biz",
        "date": "Eylül",
        "caption": "Seninle her yer vatan, seninle her mevsim bahar.",
        "poet": "Sezai Karakoç",
        "artTheme": "autumn_lane"
      },
      {
        "id": "09-2",
        "image": "photos/09-eylul-4.jpg",
        "title": "Eylül • Tablomuzu Tamamlarken",
        "date": "Eylül",
        "caption": "İnsan bir kez sevdi mi, bütün mevsimler o olur.",
        "poet": "Cahit Zarifoğlu",
        "artTheme": "park_bench"
      },
      {
        "id": "09-3",
        "image": "photos/09-eylul-5.jpg",
        "title": "Eylül • Huzurlu Bir Eylül Günü",
        "date": "Eylül",
        "caption": "Tek hecelik aşk: Sen.",
        "poet": "Cemal Safi",
        "artTheme": "autumn_tea"
      },
      {
        "id": "09-4",
        "image": "photos/09-eylul-1.jpg",
        "title": "Eylül • Yıl Dönümü Akşamı",
        "date": "Eylül",
        "caption": "Öyle güzelsin ki, baktıkça ömrüm uzuyor.",
        "poet": "Ahmed Arif",
        "artTheme": "golden_hour"
      },
      {
        "id": "09-5",
        "image": "photos/09-eylul-2.jpg",
        "title": "29 Eylül • İlk Yıl Dönümümüz ♥",
        "date": "29 Eylül • 1. Yıl Dönümü",
        "caption": "Tesadüf seni önüme çıkarmasaydı, her şeyden habersiz yaşayıp gidecektim.",
        "poet": "Sabahattin Ali",
        "artTheme": "anniversary_hearts",
        "isSpecial": true,
        "specialBadge": "♥ 29 Eylül"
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
      "title": "Kırmızı Vosvos",
      "artist": "Böyleyken Böyle",
      "volume": 0.65,
      "startAt": 0
    },
    "paintings": [
      {
        "id": "10-1",
        "image": "photos/10-ekim-1.jpg",
        "title": "Ekim • Aynadaki Yansımamız",
        "date": "Ekim",
        "caption": "Seninle geçen her gün, ömrümün en güzel şiiri.",
        "artTheme": "maple_tree",
        "poet": "Can Yücel"
      },
      {
        "id": "10-2",
        "image": "photos/10-ekim-2.jpg",
        "title": "Ekim • Şehre Karşı En Tatlı Öpücük",
        "date": "Ekim",
        "caption": "Sen benim yazdığım en güzel şiir, yaşadığım en güzel aşksın.",
        "artTheme": "cozy_street",
        "poet": "Ümit Yaşar Oğuzcan"
      },
      {
        "id": "10-3",
        "image": "photos/10-ekim-3.jpg",
        "title": "Ekim • Sımsıkı Sarıldığımız Akşam",
        "date": "Ekim",
        "caption": "İnsanın insana verebileceği en güzel şey, kalbinin sıcaklığıdır.",
        "artTheme": "autumn_moon",
        "poet": "Şükrü Erbaş"
      },
      {
        "id": "10-4",
        "image": "photos/10-ekim-4.jpg",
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
      "title": "Aşk",
      "artist": "Gökhan Türkmen",
      "volume": 0.65,
      "startAt": 0
    },
    "paintings": [
      {
        "id": "11-1",
        "image": "photos/11-kasim-1.jpg",
        "title": "Kasım • Sıcak Akşam Gülüşü",
        "date": "Kasım",
        "caption": "Aşkın gözleri kör değildir; aksine sevdiğini herkesten güzel görür.",
        "artTheme": "rainy_window",
        "poet": "Mevlana"
      },
      {
        "id": "11-2",
        "image": "photos/11-kasim-2.jpg",
        "title": "Kasım • Cam Kenarında Baş Başa",
        "date": "Kasım",
        "caption": "Bana seni sevmek yakışır; sana da hep gülümsemek.",
        "artTheme": "lantern_bridge",
        "poet": "Özdemir Asaf"
      },
      {
        "id": "11-3",
        "image": "photos/11-kasim-3.jpg",
        "title": "Kasım • Yolda En Tatlı Şımarıklık",
        "date": "Kasım",
        "caption": "Sen yanımda olunca kalbimde kocaman bir bahar açıyor.",
        "artTheme": "cozy_books",
        "poet": "Ahmed Arif"
      },
      {
        "id": "11-4",
        "image": "photos/11-kasim-4.jpg",
        "title": "Kasım • Sonbahar Güneşinde Biz",
        "date": "Kasım",
        "caption": "İçimdeki bütün güzel şeylerin sebebi sensin.",
        "artTheme": "warm_coffee",
        "poet": "Sabahattin Ali"
      }
    ]
  },
  {
    "id": 12,
    "slug": "aralik",
    "name": "Aralık",
    "season": "newyear",
    "seasonLabel": "Yılın Anı Defteri • Yılbaşı",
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
    "quoteTitle": "Aralık • Koca Bir Yılın Anı Defteri...",
    "quote": "Koca bir yıldan geriye kalan en güzel kareleri bu anı defterinde topladık. Her gülüşümüzde, her yolculuğumuzda, her sessiz akşamımızda hep sen varsın. Yeni yılın bana verebileceği en büyük hediye zaten yanımda: Sensin.",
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
        "image": "photos/12-aralik-16.jpg",
        "title": "Anı Defteri • Aynadaki Yansımamız",
        "date": "Yılın Anı Defteri • 1 / 19",
        "caption": "Seni sevmek, yaşamanın en güzel biçimidir.",
        "artTheme": "holiday_lights",
        "poet": "Nazım Hikmet"
      },
      {
        "id": "12-2",
        "image": "photos/12-aralik-7.jpg",
        "title": "Anı Defteri • Saray Işıklarında Göz Göze",
        "date": "Yılın Anı Defteri • 2 / 19",
        "caption": "Gözlerinle bakınca dünya başka türlü güzelleşiyor.",
        "artTheme": "christmas_tree",
        "poet": "Özdemir Asaf"
      },
      {
        "id": "12-3",
        "image": "photos/12-aralik-17.jpg",
        "title": "Anı Defteri • Palmiyeler & Minik Dostumuz",
        "date": "Yılın Anı Defteri • 3 / 19",
        "caption": "Seninle her anım bayram, her gülüşün bahar.",
        "artTheme": "snow_walk",
        "poet": "Cemal Süreya"
      },
      {
        "id": "12-4",
        "image": "photos/12-aralik-11.jpg",
        "title": "Anı Defteri • Saha Kenarında Mola",
        "date": "Yılın Anı Defteri • 4 / 19",
        "caption": "Yan yana olunca en sıradan gün bile unutulmaz olur.",
        "artTheme": "warm_coffee",
        "poet": "Can Yücel"
      },
      {
        "id": "12-5",
        "image": "photos/12-aralik-9.jpg",
        "title": "Anı Defteri • Güneşli Sahil Gülüşü",
        "date": "Yılın Anı Defteri • 5 / 19",
        "caption": "Gülüşün yüzüme vurduğunda bütün dünya aydınlanır.",
        "artTheme": "holiday_lights",
        "poet": "Turgut Uyar"
      },
      {
        "id": "12-6",
        "image": "photos/12-aralik-3.jpg",
        "title": "Anı Defteri • Pembe Balon & Mutlu Tebessüm",
        "date": "Yılın Anı Defteri • 6 / 19",
        "caption": "Sevgiyle bakan iki göz, dünyanın en güzel manzarasıdır.",
        "artTheme": "snow_walk",
        "poet": "Sabahattin Ali"
      },
      {
        "id": "12-7",
        "image": "photos/12-aralik-8.jpg",
        "title": "Anı Defteri • Mezuniyet Gururumuz",
        "date": "Yılın Anı Defteri • 7 / 19",
        "caption": "Seninle omuz omuza yürüdüğüm her yol güzeldir.",
        "artTheme": "christmas_tree",
        "poet": "Ahmed Arif"
      },
      {
        "id": "12-8",
        "image": "photos/12-aralik-10.jpg",
        "title": "Anı Defteri • Yağmur Altında Konser",
        "date": "Yılın Anı Defteri • 8 / 19",
        "caption": "Seninle ıslanmak bile dünyanın en güzel şarkısıdır.",
        "artTheme": "holiday_lights",
        "poet": "Ümit Yaşar Oğuzcan"
      },
      {
        "id": "12-9",
        "image": "photos/12-aralik-13.jpg",
        "title": "Anı Defteri • Sahne Işıkları Altında Biz",
        "date": "Yılın Anı Defteri • 9 / 19",
        "caption": "Kalbim senin adını her söylediğinde bir melodi başlar.",
        "artTheme": "newyear_fireworks",
        "poet": "Attila İlhan"
      },
      {
        "id": "12-10",
        "image": "photos/12-aralik-12.jpg",
        "title": "Anı Defteri • Gece Işıklarında Deniz Kıyısı",
        "date": "Yılın Anı Defteri • 10 / 19",
        "caption": "Yıldızlar kadar çok değil, bir tek sensin gökyüzüm.",
        "artTheme": "holiday_lights",
        "poet": "Edip Cansever"
      },
      {
        "id": "12-11",
        "image": "photos/12-aralik-14.jpg",
        "title": "Anı Defteri • Denize Karşı En İçten Kahkaha",
        "date": "Yılın Anı Defteri • 11 / 19",
        "caption": "Sen güldüğünde içimde bütün çiçekler aynı anda açar.",
        "artTheme": "snow_walk",
        "poet": "Orhan Veli"
      },
      {
        "id": "12-12",
        "image": "photos/12-aralik-15.jpg",
        "title": "Anı Defteri • Mavi Dillerle Çocukça Neşe",
        "date": "Yılın Anı Defteri • 12 / 19",
        "caption": "Seninle çocuk gibi gülmek, ömrümün en tatlı hediyesi.",
        "artTheme": "warm_coffee",
        "poet": "Cahit Zarifoğlu"
      },
      {
        "id": "12-13",
        "image": "photos/12-aralik-1.jpg",
        "title": "Anı Defteri • Evde En Doğal Halimiz",
        "date": "Yılın Anı Defteri • 13 / 19",
        "caption": "Baktığım her yerde senin yüzün, tuttuğum her elde senin sıcaklığın.",
        "artTheme": "christmas_tree",
        "poet": "Turgut Uyar"
      },
      {
        "id": "12-14",
        "image": "photos/12-aralik-19.jpg",
        "title": "Anı Defteri • Sıcacık Ev Akşamı",
        "date": "Yılın Anı Defteri • 14 / 19",
        "caption": "Seninle aynı çatı altında susmak bile aşktır.",
        "artTheme": "warm_coffee",
        "poet": "Şükrü Erbaş"
      },
      {
        "id": "12-15",
        "image": "photos/12-aralik-18.jpg",
        "title": "Anı Defteri • Gün Batımında Şakalaşmalar",
        "date": "Yılın Anı Defteri • 15 / 19",
        "caption": "Hayat seninle hep biraz daha neşeli, hep biraz daha güzel.",
        "artTheme": "holiday_lights",
        "poet": "İlhan Berk"
      },
      {
        "id": "12-16",
        "image": "photos/12-aralik-5.jpg",
        "title": "Anı Defteri • Çay & Tatlı Sohbetimiz",
        "date": "Yılın Anı Defteri • 16 / 19",
        "caption": "Bir fincan çay, bir de sen; dünyadan başka ne isterim.",
        "artTheme": "warm_coffee",
        "poet": "Bedri Rahmi Eyüboğlu"
      },
      {
        "id": "12-17",
        "image": "photos/12-aralik-6.jpg",
        "title": "Anı Defteri • Çiçeklerin En Güzeline",
        "date": "Yılın Anı Defteri • 17 / 19",
        "caption": "Dünyanın bütün çiçekleri toplansa, bir gülüşüne denk olmaz.",
        "artTheme": "christmas_tree",
        "poet": "Sezai Karakoç"
      },
      {
        "id": "12-18",
        "image": "photos/12-aralik-4.jpg",
        "title": "Anı Defteri • Tek Mum, Bin Dilek",
        "date": "Yılın Anı Defteri • 18 / 19",
        "caption": "Kalbinde ne taşıdığını ancak o kalbi en çok seven bilir.",
        "artTheme": "holiday_lights",
        "poet": "Cahit Zarifoğlu"
      },
      {
        "id": "12-19",
        "image": "photos/12-aralik-2.jpg",
        "title": "Anı Defteri • El Ele Yeni Yıla Doğru",
        "date": "Yılın Anı Defteri • 19 / 19",
        "caption": "Sen benim en güzel şiirimsin; gözlerin ise en derin dizesi.",
        "artTheme": "newyear_fireworks",
        "poet": "Cemal Süreya"
      }
    ]
  }
];
