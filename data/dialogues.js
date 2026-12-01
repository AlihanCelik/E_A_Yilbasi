/**
 * Esra & Alihan — Tablolardan Önce Kısa Kısa Diyaloglar
 * Her ay yürürken karakterlerin başlarının üzerinde doğal konuşma baloncukları çıkar.
 * İstediğin ayın diyaloğunu buradan kolayca düzenleyebilirsin!
 *
 * triggerPaintingIndex: Hangi tablodan hemen önce konuşsunlar? (0 = Tablo 1 öncesi, 1 = Tablo 2 öncesi, ... 4 = Tablo 5 öncesi)
 * speaker: "esra" | "alihan"
 */

window.MONTH_DIALOGUES = {
  1: [
    {
      triggerPaintingIndex: 0,
      lines: [
        { speaker: "alihan", text: "Yeni yıla seninle başlamak en güzel şey." },
        { speaker: "esra", text: "Şehir ışıklarına karşı o akşamı hiç unutmam ♥" },
      ],
    },
    {
      triggerPaintingIndex: 2,
      lines: [
        { speaker: "esra", text: "Karlı dağlarda bayağı üşümüştük ama..." },
        { speaker: "alihan", text: "Yanak yanağa durunca hiç soğuk kalmadı." },
      ],
    },
    {
      triggerPaintingIndex: 3,
      lines: [
        { speaker: "alihan", text: "Donmuş göl kıyısındaki o bakışmamızı hatırla!" },
        { speaker: "esra", text: "Kışın en sıcak anıydı bence ♥" },
      ],
    },
    {
      triggerPaintingIndex: 4,
      lines: [
        { speaker: "esra", text: "Karda közde mısır mı daha güzeldi, çay mı?" },
        { speaker: "alihan", text: "İkisinden de güzeli senin o gülüşündü." },
      ],
    },
  ],
  2: [
    {
      triggerPaintingIndex: 0,
      lines: [
        { speaker: "alihan", text: "Gözlüklerim hep yağmur olmuştu hatırlıyor musun?" },
        { speaker: "esra", text: "Ama ıslanırken en çok güldüğümüz gündü!" },
      ],
    },
    {
      triggerPaintingIndex: 1,
      lines: [
        { speaker: "esra", text: "Nergislerin kokusu hala aklımda..." },
        { speaker: "alihan", text: "Senin elinde daha da güzelleştiler ♥" },
      ],
    },
    {
      triggerPaintingIndex: 4,
      lines: [
        { speaker: "alihan", text: "Metro camındaki yansımamız çok tatlı değil mi?" },
        { speaker: "esra", text: "Seninle eve dönmek bile ayrı güzel." },
      ],
    },
  ],
  3: [
    {
      triggerPaintingIndex: 0,
      lines: [
        { speaker: "esra", text: "Sonunda bahar geldi, şu çiçeklere bak!" },
        { speaker: "alihan", text: "Bahar ilk senin gözlerine geliyor zaten." },
      ],
    },
    {
      triggerPaintingIndex: 1,
      lines: [
        { speaker: "alihan", text: "Beyaz-kahve kombinimiz çok yakışmıştı!" },
        { speaker: "esra", text: "Meydandaki en uyumlu çift bizdik bence ♥" },
      ],
    },
    {
      triggerPaintingIndex: 4,
      lines: [
        { speaker: "alihan", text: "Çiçek buketini görünce gözlerin nasıl parlamıştı..." },
        { speaker: "esra", text: "Çünkü senden gelen her şey çok özel." },
      ],
    },
  ],
  4: [
    {
      triggerPaintingIndex: 1,
      lines: [
        { speaker: "alihan", text: "Şimdi en özel tablomuz geliyor..." },
        { speaker: "esra", text: "8 Nisan! Tacımı taktığım o harika gün 🎂" },
      ],
    },
    {
      triggerPaintingIndex: 2,
      lines: [
        { speaker: "esra", text: "Galata efsanesini biliyorsun değil mi?" },
        { speaker: "alihan", text: "Biliyorum, bir ömür hep el ele olacağız ♥" },
      ],
    },
    {
      triggerPaintingIndex: 4,
      lines: [
        { speaker: "alihan", text: "Kız Kulesi'nde gün batımı efsaneydi." },
        { speaker: "esra", text: "Ama en güzel manzara senin yanındı." },
      ],
    },
  ],
  5: [
    {
      triggerPaintingIndex: 0,
      lines: [
        { speaker: "esra", text: "Mayıs güneşi içimizi ısıtıyor!" },
        { speaker: "alihan", text: "Seninle her yürüyüş bahar gibi zaten." },
      ],
    },
    {
      triggerPaintingIndex: 2,
      lines: [
        { speaker: "alihan", text: "Birlikte ne çok güzel anı biriktirdik..." },
        { speaker: "esra", text: "Daha niceleri var, elimi hiç bırakma ♥" },
      ],
    },
  ],
  6: [
    {
      triggerPaintingIndex: 0,
      lines: [
        { speaker: "alihan", text: "Yaz geldi sevgilim, hazır mısın?" },
        { speaker: "esra", text: "Seninle her mevsim en sevdiğim mevsim!" },
      ],
    },
    {
      triggerPaintingIndex: 3,
      lines: [
        { speaker: "esra", text: "Altın saatte gökyüzü ne kadar güzel..." },
        { speaker: "alihan", text: "Gözlerin şu an güneşten daha parlak." },
      ],
    },
  ],
  7: [
    {
      triggerPaintingIndex: 0,
      lines: [
        { speaker: "esra", text: "Deniz esintisi ve gün batımı harika!" },
        { speaker: "alihan", text: "Yanımda sen varken zaman hiç geçmesin." },
      ],
    },
    {
      triggerPaintingIndex: 3,
      lines: [
        { speaker: "alihan", text: "Temmuz akşamları seninle bir başka güzel." },
        { speaker: "esra", text: "Biraz daha yürüyelim mi el ele? ♥" },
      ],
    },
  ],
  8: [
    {
      triggerPaintingIndex: 0,
      lines: [
        { speaker: "esra", text: "Bak, gökyüzü yıldızlarla dolu!" },
        { speaker: "alihan", text: "Yıldız kayarsa dileğim zaten hep sensin." },
      ],
    },
    {
      triggerPaintingIndex: 3,
      lines: [
        { speaker: "alihan", text: "Ilık Ağustos geceleri bitmesin istiyorum." },
        { speaker: "esra", text: "Her yazı seninle böyle yaşayalım ♥" },
      ],
    },
  ],
  9: [
    {
      triggerPaintingIndex: 0,
      lines: [
        { speaker: "esra", text: "Eylül rüzgarı başladı, yapraklara bak..." },
        { speaker: "alihan", text: "Ve bizim en özel ayımız geldi sevgilim." },
      ],
    },
    {
      triggerPaintingIndex: 4,
      lines: [
        { speaker: "alihan", text: "29 Eylül... İlk yılımız nasıl geçti anlamadım." },
        { speaker: "esra", text: "Hayatımın en güzel 1 yılıydı, iyi ki varsın ♥" },
      ],
    },
  ],
  10: [
    {
      triggerPaintingIndex: 0,
      lines: [
        { speaker: "esra", text: "Sonbahar renkleri bu sokaklara çok yakışmış!" },
        { speaker: "alihan", text: "Atkı mevsimi geri geldi, elini ver." },
      ],
    },
    {
      triggerPaintingIndex: 4,
      lines: [
        { speaker: "esra", text: "30 Ekim geliyor... İyi ki doğdun sevgilim 🎉" },
        { speaker: "alihan", text: "Doğum günümde en büyük hediyem sensin ♥" },
      ],
    },
  ],
  11: [
    {
      triggerPaintingIndex: 0,
      lines: [
        { speaker: "alihan", text: "Kasım akşamları biraz serin ama huzurlu." },
        { speaker: "esra", text: "El ele yürüyünce hiç üşümüyorum ki." },
      ],
    },
    {
      triggerPaintingIndex: 3,
      lines: [
        { speaker: "esra", text: "Yılbaşına sadece bir ay kaldı!" },
        { speaker: "alihan", text: "Koca bir yılı mutlulukla doldurduk sevgilim." },
      ],
    },
  ],
  12: [
    {
      triggerPaintingIndex: 0,
      lines: [
        { speaker: "esra", text: "Her yer yılbaşı ışıklarıyla parlıyor ✨" },
        { speaker: "alihan", text: "Bir yılın bütün anıları gözümün önünden geçti." },
      ],
    },
    {
      triggerPaintingIndex: 4,
      lines: [
        { speaker: "alihan", text: "Son tablomuza geldik sevgilim..." },
        { speaker: "esra", text: "Yeni yıla da hep böyle el ele girelim ♥" },
      ],
    },
  ],
};
