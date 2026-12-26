# MumuMumu Bahçesi: çalışma kuralları

## Kurallar
- Türkçe ve kısa yaz. Her dediğimi onaylama, kendi fikrini söyle.
- Önce planı anlat, ben "yap" demeden başlama.
- Yalnızca konuşulanı değiştir, başka sorun görürsen önce söyle.
- Arayüz zengin ve özenli olsun, uygulamanın mevcut tasarım kimliğini koru.
- Kullanıcıların kayıtlı verisini asla bozma: ses kayıtları (IndexedDB mumu-ses) ve ayarlar (localStorage mumu-ayar).
- Her güncellemede sürümü artır, "Neler değişti" bölümünü yaz (index.html). sw.js içindeki C sürümünü de artır.
- Değişikliği telefon genişliğinde dene.
- Ben "yayınla" demeden main'e alma.
- Kişisel veri, şifre veya anahtar koyma.

## Dosyalar
- cizim.js: karakter ve arka plan çizimleri (SVG).
- icerik.js: kelimeler, hikayeler, hayvanlar, sayılar. Yeni hikaye buraya eklenir.
- uygulama.js: sahne motoru, ses, ayarlar.
- ses/: gerçek hayvan kayıtları. ses/en/: İngilizce hazır konuşma. Dosya adı, icerik.js içindeki anahtardır (h0-2: 1. hikaye, 3. sahne; s1-3: üç kedi).
- İngilizce bir metin değişirse ses/en içindeki dosyası da yenilenmeli ya da silinmeli. Dosya yoksa uygulama telefonun sesini kullanır.
- Dosya eklenir veya silinirse sw.js içindeki liste de güncellenmeli, yoksa çevrimdışı kurulum bozulur.
- Yeni ses veya görselin lisansını KAYNAKLAR.md dosyasına yaz.

## Tasarım kimliği
- Kesme kağıt görünümü korunur. Aslan ve tavşan örgü dokuludur.
- 2 yaş civarı içindir: her sahnede tek ana hareket, yumuşak geçiş, ani ses yok.
- Yanlış cevap, puan, reklam yok. Süre dolunca uyku ekranı gelir.
- Aynı anda tek dil konuşur. Hayvan sesini konuşan ses taklit etmez, gerçek kayıt çalar.
- Kelime bitmeden ikinci dokunuş sayılmaz.
- Bilinen çizgi film karakterlerine benzeyen çizim eklenmez.
