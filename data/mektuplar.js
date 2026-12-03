/**
 * ============================================================================
 * ESRA & ALİHAN — TÜM MEKTUPLAR VE KİŞİSEL NOTLAR (TEK DÜZENLEME DOSYASI)
 * ============================================================================
 *
 * Oyundaki bütün mektupları, ay sonu sözlerini, giriş notunu ve yılbaşı
 * mektubunu yalnızca BU DOSYADAN kolayca düzenleyebilirsin.
 *
 * Kurallar:
 * - Sadece tırnak ("...") içindeki yazıları değiştir.
 * - Yeni paragraf eklemek için virgül koyup yeni bir "..." satırı ekleyebilirsin.
 * - Kaydettikten sonra tarayıcıyı yenilemen (Cmd + Shift + R) yeterli!
 */

window.MEKTUPLAR = {
  // --------------------------------------------------------------------------
  // 1) GİRİŞ EKRANI NOTLARI
  // --------------------------------------------------------------------------
  giris: {
    aciklama:
      "El ele yürüdüğümüz 12 ay, en güzel anılarımız, şarkılarımız ve her ayın sonunda seni bekleyen sözlerle dolu yılbaşı hikayemiz.",
    not:
      "Bir yılı daha el ele bitiriyoruz; yeni yılın bana vereceği en güzel hediye zaten yanımda: Sensin.",
  },

  // --------------------------------------------------------------------------
  // 1.5) AÇILIŞ SAHNESİ DİYALOGLARI (Oyuna başlarken oynayan animasyon sahnesi)
  // kim: "esra" veya "alihan" — İstediğin gibi düzenleyebilir, satır ekleyebilirsin!
  // --------------------------------------------------------------------------
  acilisDiyaloglari: [
    {
      kim: "esra",
      soz: "Hava ne kadar güzel soğumuş… Bu kadar yürüyüp beni nereye getirdin bakalım?",
    },
    {
      kim: "alihan",
      soz: "Önce bunu al bakalım prensesim… Yeni yılımız hep uğurlu ve mutlu geçsin diye sana kokina getirdim.",
      efekt: "kokina_offer",
    },
    {
      kim: "esra",
      soz: "Aaa kokinaaa! Çok güzel… Bir dahaki yılbaşına kadar kırmızı kalırsa dileğimiz tutacakmış, biliyorsun değil mi?",
      efekt: "kokina_receive",
    },
    {
      kim: "alihan",
      soz: "Benim en güzel dileğim zaten yanımda aşkım… Asıl sürpriz hemen ilerideki şu ışıklı kapının ardında.",
      efekt: "portal",
    },
    {
      kim: "esra",
      soz: "Şu ışıklı kapı ne öyle, masal gibi görünüyor! Yine neler hazırladın?",
    },
    {
      kim: "alihan",
      soz: "Ocak’tan Aralık’a bütün anılarımızı, şarkılarımızı bu yola tek tek dizdim. El ele baştan yürüyelim mi ballı turtam?",
      efekt: "hearts",
    },
    {
      kim: "esra",
      soz: "Hazırım! Kokinam elimde, elin elimde… Hadi ilk aya gidelim!",
      efekt: "sparkle",
    },
  ],

  // --------------------------------------------------------------------------
  // 1.8) FİNAL ANİMASYON SAHNESİ DİYALOGLARI (Aralık bitince mektuptan önce oynar)
  // kim: "esra" veya "alihan" — İstediğin gibi düzenleyebilir, satır ekleyebilirsin!
  // --------------------------------------------------------------------------
  finalDiyaloglari: [
    {
      kim: "esra",
      soz: "On iki ayın hepsini el ele baştan yürüdük… Her karede yeniden aynı heyecanı hissettim!",
    },
    {
      kim: "alihan",
      soz: "Koca bir yılı birlikte geride bıraktık prensesim… Saat tam on iki oldu, gökyüzüne bak!",
      efekt: "midnight_fireworks",
    },
    {
      kim: "esra",
      soz: "Vay canına, gökyüzü ışıl ışıl! Mutlu yıllar aşkım… İyi ki her anımda yanımdasın!",
      efekt: "embrace",
    },
    {
      kim: "alihan",
      soz: "Mutlu yıllar ballı turtam… Ama bitmedi, bu yılbaşı gecesi için sana içimden gelenleri yazdığım bir mektup var.",
      efekt: "envelope",
    },
    {
      kim: "esra",
      soz: "Bir mektup mu?! Hemen açıp okuyalım birtanem!",
      efekt: "open_letter",
    },
  ],

  // --------------------------------------------------------------------------
  // 2) YILBAŞI FİNAL MEKTUBU (Aralık bitince açılan uzun mektup)
  // --------------------------------------------------------------------------
  yilbasiMektubu: {
    ustEtiket: "2026 → 2027 • YILBAŞI MEKTUBUM",
    baslik: "Mutlu Yıllar Prensesim",
    mektupTarihi: "31 ARALIK • YILBAŞI GECESİ",
    hitap: "Canım sevgilim, birtanem,",

    // Her satır ayrı bir paragraftır. İstediğin kadar düzenleyebilir veya ekleyebilirsin:
    paragraflar: [
      "Az önce el ele yürüdüğümüz bu on iki ayın her bir karesine baktığımda, içimde kelimelere sığmayan kocaman bir şükür büyüyor. Ocak ayının karlı dağlarından ve buz tutmuş göl kıyısındaki o sıcacık bakışından, Şubat ve Mart’ın huzurlu akşamlarına kadar seninle geçirdiğim her gün, hayatıma bambaşka bir anlam kattı aşkım.",

      "8 Nisan’da doğum gününü kutlarken yüzündeki o çocuksu ışıltı, Galata’nın ve Kuzguncuk’un sokaklarında elini sımsıkı tutarak yürümek, Mayıs’ın bahar kokusunu seninle içine çekmek... Hepsi dün gibi aklımda. Haziran’da mezuniyet gururumuzu paylaşmak, yağmurun altında sırılsıklam ıslanırken bile kahkahalarla şarkılara eşlik etmek, Temmuz ve Ağustos’un güneşli yollarında, çimenlerin üzerinde, boyalı ellerle ve bitmeyen sohbetlerle yazı yaşamak bana seninle her mevsimin ayrı güzel olduğunu öğretti.",

      "Ve 29 Eylül... Birlikte ilk yılımızı geride bıraktığımız o akşam, sana bakarken kalbim hâlâ ilk günkü gibi hızlı atıyordu. 30 Ekim’de yeni yaşıma girerken yanımda gülümseyişini gördüğümde bir kez daha anladım: Hayatta alabileceğim en büyük hediye hiçbir pakete sığmaz, çünkü o zaten elimi tutan sensin ballı turtam.",

      "Ama bu yılı benim için eşsiz kılan sadece büyük günler ya da özel kutlamalar değil; evde en doğal halimizle güldüğümüz akşamlar, anlamsız şakalaşmalarımız, karşılıklı içtiğimiz çaylar, yolda yürürken göz göze gelip durduk yere gülümsemelerimiz... Seninle en sıradan an bile ömür boyu saklamak isteyeceğim bir tabloya dönüşüyor tatlı eşşeğim.",

      "Şimdi koca bir yılı anı defterimize sığdırıp yeni bir yıla adım atıyoruz. Önümüzdeki yılda da yeni şehirler görelim, yeni şarkılar biriktirelim, bazen yağmurda ıslanalım, bazen sıcacık bir odada sessizce birbirimize sarılalım. Nereye gidersek gidelim, hangi mevsimde olursak olalım, yürümek istediğim tek yol seninle el ele yürüdüğüm yol.",

      "Hayatıma kattığın her renk, yüzüme kondurduğun her gülüş ve kalbime verdiğin bu eşsiz huzur için sana binlerce kez teşekkür ederim prensesim. İyi ki varsın, iyi ki benimsin, iyi ki her yeni yıla seninle giriyorum. Mutlu yıllar aşkım; seni her geçen gün daha da çok seviyorum.",
    ],

    imzaSatiri: "Seni her şeyden çok seviyorum,",
    imzaIsim: "Hep seninle ♥",
    dilekNotu:
      "Kokinamız hiç solmasın, ellerimiz hiç ayrılmasın… Yeni yılda da hep yan yana, hep el ele.",
  },

  // --------------------------------------------------------------------------
  // 3) 12 AYIN SONUNDAKİ MEKTUPLAR / SÖZLER (Her ayın kapısından geçerken)
  // --------------------------------------------------------------------------
  aySonuMektuplari: {
    ocak: {
      baslik: "Ocak Biterken...",
      metin:
        "Dışarıda ne kadar kar yağarsa yağsın, elini tuttuğum an dünyanın en sıcak mevsimi başlıyor.",
    },
    subat: {
      baslik: "Şubat Biterken...",
      metin:
        "Yılın en kısa ayı olabilir ama seninle geçen tek bir gülüş, bütün bir ömre bedel.",
    },
    mart: {
      baslik: "Mart Biterken...",
      metin:
        "Bahar dallara değil, ilk önce senin gözlerine ve gülüşüne geliyor.",
    },
    nisan: {
      baslik: "Nisan & 8 Nisan'ın Mucizesi...",
      metin:
        "8 Nisan'da sadece sen doğmadın sevgilim; benim hayatımın en güzel anlamı da o gün doğdu. İyi ki varsın, iyi ki benimsin.",
    },
    mayis: {
      baslik: "Mayıs Biterken...",
      metin:
        "Her papatyada 'seviyor' çıkmasına gerek yok; kalbim her gün yeniden seni seçiyor.",
    },
    haziran: {
      baslik: "Haziran Biterken...",
      metin:
        "Güneşin en uzun kaldığı günler bile seninle bana hep kısa geliyor.",
    },
    temmuz: {
      baslik: "Temmuz Biterken...",
      metin:
        "Deniz kıyısındaki en güzel gün batımı bile, senin gözlerindeki ışıltıyla yarışamaz.",
    },
    agustos: {
      baslik: "Ağustos Biterken...",
      metin:
        "Gökyüzünden bir yıldız kaysa dileyeceğim tek şey belli: Her mevsimi seninle yaşamak.",
    },
    eylul: {
      baslik: "29 Eylül • İlk Yıl Dönümümüz...",
      metin:
        "29 Eylül'de başlayan hikayemiz bir yılı geride bıraktı ama sana olan heyecanım ilk günkü gibi taze. İlk yıl dönümümüz kutlu olsun sevgilim, nice ömür boyu yıl dönümlerine...",
    },
    ekim: {
      baslik: "Ekim & 30 Ekim'in En Güzel Hediyesi...",
      metin:
        "30 Ekim'de yeni bir yaşa girerken dilediğim tek şey, bundan sonraki bütün yaşlarımda elimi senin tutman. En güzel hediyem sensin.",
    },
    kasim: {
      baslik: "Kasım Biterken...",
      metin:
        "Sisli ve serin Kasım akşamlarında bile kalbimin en parlak ışığı sensin.",
    },
    aralik: {
      baslik: "Aralık • Koca Bir Yılın Anı Defteri...",
      metin:
        "Koca bir yıldan geriye kalan en güzel kareleri bu anı defterinde topladık. Her gülüşümüzde, her yolculuğumuzda, her sessiz akşamımızda hep sen varsın. Yeni yılın bana verebileceği en büyük hediye zaten yanımda: Sensin.",
    },
  },

  // --------------------------------------------------------------------------
  // 4) ÖZEL GÜNLERE GİRİNCE ÜSTTE ÇIKAN KARŞILAMA MESAJLARI
  // --------------------------------------------------------------------------
  ozelGunMesajlari: {
    nisan: "🎂 8 Nisan — İyi ki doğdun, iyi ki hayatımdasın prensesim!",
    eylul: "♥ 29 Eylül — İlk yıl dönümümüz kutlu olsun sevgilim! Nice yıllarımıza...",
    ekim: "🎉 30 Ekim — Doğum günümde yanımda olduğun için en büyük hediyem sensin!",
  },
};

/* ============================================================================
 * AŞAĞIDAKİ KISMA DOKUNMANA GEREK YOK — Yazdıklarını oyuna otomatik aktarır.
 * ============================================================================ */
(function applyMektuplar() {
  const M = window.MEKTUPLAR;
  if (!M) return;

  if (window.GAME_CONFIG && window.GAME_CONFIG.finale && M.yilbasiMektubu) {
    const y = M.yilbasiMektubu;
    const f = window.GAME_CONFIG.finale;
    if (y.ustEtiket) f.eyebrow = y.ustEtiket;
    if (y.baslik) f.heading = y.baslik;
    if (y.mektupTarihi) f.paperDate = y.mektupTarihi;
    if (y.hitap) f.salutation = y.hitap;
    if (Array.isArray(y.paragraflar)) f.paragraphs = y.paragraflar;
    if (y.imzaSatiri !== undefined) f.signature = y.imzaSatiri;
    if (y.imzaIsim !== undefined) f.signatureName = y.imzaIsim;
    if (y.dilekNotu !== undefined) f.wishNote = y.dilekNotu;
  }

  if (Array.isArray(window.MONTHS_DATA)) {
    window.MONTHS_DATA.forEach((m) => {
      const ay = M.aySonuMektuplari && M.aySonuMektuplari[m.slug];
      if (ay) {
        if (ay.baslik) m.quoteTitle = ay.baslik;
        if (ay.metin) m.quote = ay.metin;
      }
      if (m.specialDay && M.ozelGunMesajlari && M.ozelGunMesajlari[m.slug]) {
        m.specialDay.toastText = M.ozelGunMesajlari[m.slug];
      }
    });
  }
})();
