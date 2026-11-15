# Kabin Ölçümleri ve Simülasyon Referansı

**Proje:** Astronot sağlığı hackathon uygulaması  
**Hazırlanma tarihi:** 15 Kasım 2026  
**Kapsam:** ISS benzeri, yaklaşık deniz seviyesi basıncına ve %21 oksijen oranına sahip bir kabinin simülasyonu. Bu değerler tüm uzay araçları için ortak bir atmosfer tanımı değildir.

## 1. NASA kaynaklarına dayanan referanslar

| Ölçüm | Referans değer / aralık | Değerin niteliği ve kullanım açıklaması | Kaynak |
|---|---|---|---|
| Kabin basıncı | Yaklaşık 101,3 kPa (14,7 psia) | ISS için nominal işletim değeri. Alt/üst alarm eşiği değildir. Basınç mutlak basınçtır. | [1] |
| Oksijen kısmi basıncı — ppO₂ | Yaklaşık 21,3 kPa (160 mmHg) | NASA'nın belirttiği yaklaşık %21 oksijen ve nominal kabin basıncından hesaplanmıştır: ppO₂ = toplam basınç × oksijen hacim oranı. Doğrudan yayımlanmış bir alarm aralığı değildir. | [1]; hesaplama |
| Karbondioksit kısmi basıncı — ppCO₂ | Bir saatlik ortalama ≤ 3 mmHg (yaklaşık 0,400 kPa) | NASA-STD-3001 [V2 6004] gereksinimi. Bu değer bir üst sınırdır; hedef değer veya anlık acil durum eşiği değildir. | [2], [3] |
| Kabin bağıl nemi | %30–60 RH | [V2 6013] gerekçesinde insan konforu ve performansını destekleyen koşullar olarak belirtilir. Tek başına ISS uçuş kuralı veya bağımsız sağlık alarm aralığı değildir. | [2], bölüm 6.2.3.2 |
| Kabin sıcaklığı | 20–25 °C | [V2 6013] gerekçesinde konfor ve performansı destekleyen aralık olarak belirtilir. Tüm izin verilen kabin koşullarını kapsayan bir sınır değildir. | [2], bölüm 6.2.3.2 |

## 2. Sıcaklık ve nem birlikte değerlendirilmelidir

NASA-STD-3001 [V2 6012], sıcaklık ve nem için Şekil 6.2-2'de ortak bir çalışma bölgesi tanımlar. Bölgenin genel uç değerleri 18–27 °C ve %25–75 RH'dir; ancak bu iki aralıktaki her sıcaklık–nem birleşimi kabul edilebilir değildir. Bu nedenle bu uç değerler iki bağımsız “normal aralık” şeklinde kodlanmamalıdır. [2], [4]

## 3. Normal senaryo için önerilen simülatör ayarları

**Aşağıdaki ayarlar proje için önerilen tasarım seçimleridir. NASA tarafından yayımlanmış işletim aralıkları veya alarm eşikleri değildir.**

| Ölçüm kodu | Arayüz adı | Birim | Başlangıç | Normal senaryoda üretim aralığı / kuralı |
|---|---|---|---|---|
| cabin_pressure | Kabin basıncı | kPa | 101,3 | 100,8–101,8 |
| cabin_ppo2 | Oksijen kısmi basıncı | kPa | 21,273; ekranda 21,3 | cabin_pressure × 0,21; yaklaşık 21,168–21,378 kPa |
| cabin_ppco2 | Karbondioksit kısmi basıncı | mmHg | 2,0 | 1,5–2,5 |
| cabin_relative_humidity | Kabin bağıl nemi | %RH | 45 | 40–50 |
| cabin_temperature | Kabin sıcaklığı | °C | 22 | 21–23 |

### Uygulama kuralları

- Değerleri her güncellemede bağımsız olarak sıçratmak yerine küçük, kademeli değişimler üretin.
- Bu senaryoda oksijen oranı sabit %21 kabul edilir. Oksijen oranının değiştiği bir arıza senaryosunda oran ayrı bir değişken olmalıdır.
- Simülatörün veri üretim aralıkları ile uygulamanın değerlendirme/alarm kurallarını ayrı tutun. Önerilen üretim aralığının dışına çıkılması tek başına tehlike anlamına gelmez.
- ppCO₂ kartında anlık okumayı ve bir saatlik ortalamayı ayrı gösterin. Üç mmHg sınırını anlık acil durum sınırı olarak kullanmayın.
- Henüz bir saatlik veri oluşmadıysa ortalamanın kapsadığı süreyi belirtin; bunu tam bir saatlik ortalama olarak etiketlemeyin.
- Arayüzde “Simülasyon verisi” ibaresi, ölçüm birimi ve son güncelleme zamanı görünür olmalıdır.
- Veri akışı durduğunda eski değeri güncel gibi göstermeyin; “Veri güncellenmiyor” durumunu kullanın.
- Bu belge basınç ve ppO₂ için alt/üst alarm eşikleri ya da acil durum eylemleri tanımlamaz. Bunlar görev koşullarına uygun ayrı kurallarla belirlenmelidir.

## 4. Birim ve kavram notları

- 1 mmHg ≈ 0,133322 kPa.
- %21 oksijen, hesaplamada 0,21 olarak kullanılır.
- Kabin ppO₂ değeri, solunan havanın nemlendirilmesi dikkate alınarak tanımlanan PᵢO₂ ile aynı değişken değildir. Birine ait eşikler diğerine doğrudan uygulanmamalıdır. [2], bölüm 6.2.1.2
- Kaynak referansları, nominal değerler, konfor aralıkları ve süreye bağlı üst sınırlar içerir. Bu farklı türler yazılımda tek bir “minimum–maksimum normal değer” alanına indirgenmemelidir.

## 5. Kaynaklar

**[1] NASA — Advanced Oxygen Generation**  
ISS kabin atmosferinin yaklaşık 14,7 psia basınçta ve %21 oksijen içerecek şekilde tutulduğunu açıklayan NASA uzman görüşmesi.  
https://www.nasa.gov/podcasts/houston-we-have-a-podcast/advanced-oxygen-generation/

**[2] NASA-STD-3001, Volume 2 — 6.0 Natural and Induced Environments**  
İlgili bölümler: 6.2.1.2 (oksijen), 6.2.1.3 / [V2 6004] (bir saatlik ppCO₂ sınırı), 6.2.3.1 / [V2 6012] (sıcaklık–nem sağlık sınırları), 6.2.3.2 / [V2 6013] (konfor ve performans).  
https://www.nasa.gov/reference/6-0-natural-and-induced-environments-vol-2/

**[3] NASA — OCHMO-TB-004, Carbon Dioxide (CO₂)**  
CO₂ gereksinimlerinin ve geçmiş operasyon verilerinin teknik özeti. Geçmiş 24 saatlik operasyon verileri, güncel bir saatlik standart gereksinimiyle karıştırılmamalıdır.  
https://www.nasa.gov/wp-content/uploads/2023/12/ochmo-tb-004-carbon-dioxide.pdf

**[4] NASA-STD-3001, Volume 2 — PDF**  
Şekil 6.2-2: Crew Health Environmental Limits.  
https://www.nasa.gov/wp-content/uploads/2025/05/nasa-std-3001-vol-2.pdf

**Kaynak kontrolü:** 15 Kasım 2026. Bu dosya hackathon prototipinin veri ve simülasyon tasarımı içindir; doğrulanmış bir uçuş kontrol sistemi şartnamesi değildir.
