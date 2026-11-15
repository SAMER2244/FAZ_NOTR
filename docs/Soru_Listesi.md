# Soru listesi — inceleme için

Kural sürümü: `rules-2026-11-15.4` · Referans sürümü: `ref-2026-11-15.1`  
Bu dosya `tools/gen-questions.mjs` ile kural verisinden üretilir; elle düzenlemeyin.

**Yöntem:** Sorular yalnızca eylem kartlarındaki ve kişisel ölçüm dosyasındaki koşullardan türetildi. Her sorunun altındaki “Kaynak alıntısı” kaynak metinde aynen geçer (`node tools/test.mjs` bunu denetler). Birden çok koşulu birleştiren ve tek yanıtı belirsiz olabilecek ifadeler ayrı sorulara bölündü (ör. «birden ve çok şiddetli» → iki soru). “Emin değilim” hiçbir zaman “Hayır” sayılmaz: acil bir kuralı kesinleştirmez, ancak “Dışlanamadı” olarak ayrıca gösterilir.

**Kayıt amaçlı** işaretli sorular yalnızca kaydedilir; kaynakta bu bulgu için ayrı bir sonraki adım tanımlı olmadığından yeni bir kural tetiklemez.

**Yorum gerektiren eşlemeler (onayınız gerekli):**
- `E_BASD_SPEECH`: Baş dönmesi kartındaki «ilgili kartın acil adımına geç» ifadesinde konuşma bozukluğu için “ilgili kart” = Bilinç bulanıklığı (nörolojik kontroller) kabul edildi.
- `t_unresponsive / t_consciousness / t_breathing`: Ortak adım «ilgili kartın ilk adımını hemen başlat» için ilgili kartlar sırasıyla Bayılma, Bilinç bulanıklığı, Nefes darlığı kabul edildi.
- `S02_88`: «acil adımı hemen göster» için Nefes darlığı kartının ilk adımı ve S05 adımı gösterilir.
- Ateş şüphesine bağlı sıcaklık ölçümü istekleri (`q_fever_suspect`) “Ateş şüphesinde / ateş düşünülüyorsa” koşullarını tek soruda toplar.

**Gösterim (sürüm 2):** A grubu tek bir acil durum ekranında dokunmatik kutular olarak gösterilir; seçilmeyenler için «Acil durum yok» (= Hayır) veya «Emin değilim» seçilir. C grubu her belirti için tek ekranda kontrol listesidir: var olanlara dokunulur, ardından «Başka yok» (= Hayır) veya «Emin değilim». B grubu her ekranda tek soru olarak sorulur. D grubu ve kayıt amaçlı sorular akıştan çıkarılıp sonuçtaki «Ek bilgi» bölümüne taşındı. Acil bir kural tetiklenince sorular durur ve önce acil adımlar tam ekran gösterilir.

## A. Hızlı güvenlik kontrolü (her bildirimde ilk ekran)

### `t_alarm` — Araç göstergesinde resmî bir kabin alarmı var mı?

- **Seçenekler:** Evet · Hayır · Emin değilim
- **İngilizce / English:** Is there an official cabin alarm on the vehicle display?
- **Ne zaman sorulur:** her bildirimde
- **Etkisi:** E_ALARM → ACİL: Resmî kabin alarmı; adım koşulu: «Ağrı hafifse, olağan bir basınç geçişinde başladıysa ve resmî alarm yoksa yutkunmayı veya esnemeyi dene.»
- **Kaynak alıntısı:** «Resmî araç göstergesindeki alarm türünü doğrula» — Ortak adım «Resmî kabin alarmı» — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Ortak adımlar › satır 6
- **Kaynak alıntısı:** «Araçtan doğrulanmış alarmı üst sırada göster» — Karar kuralı 02 — Astronot_Sagligi_Olcum_Haritasi.xlsx › Karar kuralları › satır 5

### `t_unresponsive` — Seslenmeye normal yanıt vermeyen biri var mı?

- **Seçenekler:** Evet · Hayır · Emin değilim
- **İngilizce / English:** Is there anyone who does not respond normally when spoken to?
- **Ne zaman sorulur:** her bildirimde
- **Etkisi:** E_UNRESP → ACİL: Yanıt vermeyen kişi (+ «Bayılma» kartı); E_BAY_BREATH_OK → öncelikli: Yanıt yok, normal soluyor; E_BAY_CPR → ACİL: Yanıt yok ve normal solunum yok; ölçüm isteği koşulu: Bayılma / bp
- **Kaynak alıntısı:** «yanıtsızlık» — Ortak adım «Tüm kartlar» — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Ortak adımlar › satır 4
- **Kaynak alıntısı:** «Kişi seslenmeye normal yanıt vermiyorsa ekip arkadaşı Bayılma kartına geçsin» — Eylem kartı «Gündüz uykululuğu» (Sonraki adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 13 › sütun D

### `t_consciousness` — Ani bilinç değişikliği var mı?

- **Seçenekler:** Evet · Hayır · Emin değilim
- **İngilizce / English:** Is there a sudden change in consciousness?
- **Ne zaman sorulur:** her bildirimde
- **Etkisi:** E_CONSC → ACİL: Ani bilinç değişikliği (+ «Bilinç bulanıklığı» kartı)
- **Kaynak alıntısı:** «Ani bilinç değişikliği» — Ortak adım «Tüm kartlar» — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Ortak adımlar › satır 4

### `t_breathing` — Ciddi solunum güçlüğü var mı?

- **Seçenekler:** Evet · Hayır · Emin değilim
- **İngilizce / English:** Is there severe difficulty breathing?
- **Ne zaman sorulur:** her bildirimde
- **Etkisi:** E_BREATH → ACİL: Ciddi solunum güçlüğü (+ «Nefes darlığı» kartı)
- **Kaynak alıntısı:** «ciddi solunum güçlüğünde ilgili kartın ilk adımını hemen başlat» — Ortak adım «Tüm kartlar» — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Ortak adımlar › satır 4

## B. Kişinin durumu

### `q_breathing` — Yanıt vermeyen kişi normal soluyor mu?

- **Seçenekler:** Evet, normal soluyor · Hayır, solumuyor · Yalnızca düzensiz iç çekmeler var · Emin değilim
- **İngilizce / English:** Is the unresponsive person breathing normally? · Yes, breathing normally · No, not breathing · Only irregular gasps · Not sure
- **Ne zaman sorulur:** Bayılma
- **Etkisi:** E_BAY_BREATH_OK → öncelikli: Yanıt yok, normal soluyor; E_BAY_CPR → ACİL: Yanıt yok ve normal solunum yok; adım koşulu: «Normal soluyorsa yanında kal, hava yolunu ve solunumu izle.»
- **Kaynak alıntısı:** «Yanıt yoksa ve normal solunum yoksa ya da yalnızca düzensiz iç çekmeler varsa» — Eylem kartı «Bayılma» (İlk adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 8 › sütun C

### `q_awake` — Kişi tamamen uyanık mı?

- **Seçenekler:** Evet · Hayır · Emin değilim
- **İngilizce / English:** Is the person fully awake?
- **Ne zaman sorulur:** Mide bulantısı, ölçüm takibi G02
- **Etkisi:** adım koşulu: «Uyanıksan ve güvenle yutabiliyorsan küçük yudumlarla sıvı, tolere ediyorsan küçük porsiyonlar al.»; düşük glukoz: G03 (ilk yardım) yalnızca uyanık ve güvenle yutabiliyorsa; aksi hâlde G04
- **Kaynak alıntısı:** «Tam uyanık ve güvenle yutabilen yetişkin» — Kişisel ölçüm G03 (kaynaklı bilgi) — Kisisel_Olcumler_Referans_ve_Kurallar.xlsx › Ölçüm bilgileri › satır 34
- **Kaynak alıntısı:** «uyanıklık ve güvenli yutmayı kontrol et» — Kişisel ölçüm G02 (uygulama sütunu) — Kisisel_Olcumler_Referans_ve_Kurallar.xlsx › Ölçüm bilgileri › satır 32
- **Kaynak alıntısı:** «Uyanıksan ve güvenle yutabiliyorsan» — Eylem kartı «Mide bulantısı» (İlk adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 15 › sütun C

### `q_swallow` — Kişi güvenle yutabiliyor mu?

- **Seçenekler:** Evet · Hayır · Emin değilim
- **İngilizce / English:** Can the person swallow safely?
- **Ne zaman sorulur:** Baş dönmesi, Bayılma, Bilinç bulanıklığı, Aşırı yorgunluk, Mide bulantısı, Kusma, ölçüm takibi G02
- **Etkisi:** adım koşulu: «Az sıvı aldıysan ve güvenle yutabiliyorsan küçük yudumlarla su iç.»; adım koşulu: «Uyanıksan ve güvenle yutabiliyorsan küçük yudumlarla sıvı, tolere ediyorsan küçük porsiyonlar al.»; adım koşulu: «Güvenle yutabiliyorsan küçük yudumlarla sıvı dene.»; düşük glukoz: G03 yalnızca uyanık ve güvenle yutabiliyorsa; aksi hâlde G04
- **Kaynak alıntısı:** «güvenle yutabiliyorsan» — Eylem kartı «Baş dönmesi» (İlk adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 4 › sütun C
- **Kaynak alıntısı:** «Güvenle yutamayana ağızdan bir şey verme» — Eylem kartı «Bayılma» (Sonraki adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 8 › sütun D
- **Kaynak alıntısı:** «uyanıklık ve güvenli yutmayı kontrol et» — Kişisel ölçüm G02 (uygulama sütunu) — Kisisel_Olcumler_Referans_ve_Kurallar.xlsx › Ölçüm bilgileri › satır 32

## C. Eşlik eden bulgular (her satır ayrı yanıtlanır)

### `f_balance_sudden` — Yeni ve ani başlayan denge kaybı var mı?

- **Kontrol listesi etiketi:** «Yeni ve ani denge kaybı» · simge `balance`
- **Seçenekler:** Evet · Hayır · Emin değilim
- **İngilizce / English:** Is there a new and sudden loss of balance? · chip: «New, sudden loss of balance»
- **Ne zaman sorulur:** Baş dönmesi, Denge kaybı
- **Etkisi:** E_BALANCE → ACİL: Yeni ve ani denge kaybı (+ «Denge kaybı» kartı)
- **Kaynak alıntısı:** «Yeni ve ani denge kaybında» — Eylem kartı «Denge kaybı» (İlk adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 5 › sütun C
- **Kaynak alıntısı:** «Ani denge kaybı» — Eylem kartı «Baş dönmesi» (Sonraki adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 4 › sütun D

### `f_speech` — Konuşmada yeni bir bozulma veya değişiklik var mı?

- **Kontrol listesi etiketi:** «Konuşmada değişiklik» · simge `speech`
- **Seçenekler:** Evet · Hayır · Emin değilim
- **İngilizce / English:** Is there a new disturbance or change in speech? · chip: «Change in speech»
- **Ne zaman sorulur:** Baş dönmesi, Denge kaybı, Bilinç bulanıklığı, Odaklanma güçlüğü, Baş ağrısı, ölçüm takibi P05
- **Etkisi:** E_BASD_SPEECH → ACİL: Baş dönmesine konuşma bozukluğu eşlik ediyor; E_FOCUS → öncelikli: Odaklanma güçlüğüne yeni bulgu eşlik ediyor (+ «Bilinç bulanıklığı» kartı); E_HEADACHE → ACİL: Baş ağrısıyla birlikte uyarı bulgusu
- **Kaynak alıntısı:** «konuşma bozukluğu» — Eylem kartı «Baş dönmesi» (Sonraki adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 4 › sütun D
- **Kaynak alıntısı:** «yeni görme, konuşma veya güç değişikliği» — Eylem kartı «Baş ağrısı» (Sonraki adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 19 › sütun D
- **Kaynak alıntısı:** «konuşma veya görme değişikliğinde» — Eylem kartı «Odaklanma güçlüğü» (Sonraki adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 10 › sütun D

### `f_face` — Kontrol: yüz simetrisinde yeni bir bozulma görülüyor mu? *(kayıt amaçlı)*

- **Gösterim:** sonuç ekranındaki «Ek bilgi (isteğe bağlı)» bölümünde; akışı durdurmaz
- **Seçenekler:** Evet · Hayır · Emin değilim
- **İngilizce / English:** Check: is there a new loss of facial symmetry?
- **Ne zaman sorulur:** Denge kaybı, Bilinç bulanıklığı
- **Etkisi:** kayıt ve “Neden bu öneriler?” bölümü
- **Kaynak alıntısı:** «yüz simetrisini» — Eylem kartı «Denge kaybı» (İlk adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 5 › sütun C
- **Kaynak alıntısı:** «yüz simetrisini» — Eylem kartı «Bilinç bulanıklığı» (İlk adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 9 › sütun C

### `f_arm` — Kontrol: iki kolun hareketinde yeni bir fark veya güçsüzlük görülüyor mu? *(kayıt amaçlı)*

- **Gösterim:** sonuç ekranındaki «Ek bilgi (isteğe bağlı)» bölümünde; akışı durdurmaz
- **Seçenekler:** Evet · Hayır · Emin değilim
- **İngilizce / English:** Check: is there a new difference or weakness when moving both arms?
- **Ne zaman sorulur:** Denge kaybı, Bilinç bulanıklığı
- **Etkisi:** kayıt ve “Neden bu öneriler?” bölümü
- **Kaynak alıntısı:** «iki kolun hareketini kontrol et» — Eylem kartı «Denge kaybı» (İlk adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 5 › sütun C
- **Kaynak alıntısı:** «iki kolun hareketini kontrol etsin» — Eylem kartı «Bilinç bulanıklığı» (İlk adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 9 › sütun C

### `f_unilateral_weak` — Vücudun bir tarafında ani güçsüzlük var mı?

- **Kontrol listesi etiketi:** «Bir tarafta ani güçsüzlük» · simge `half`
- **Seçenekler:** Evet · Hayır · Emin değilim
- **İngilizce / English:** Is there sudden weakness on one side of the body? · chip: «Sudden weakness on one side»
- **Ne zaman sorulur:** Halsizlik
- **Etkisi:** E_WEAK_UNI → ACİL: Ani tek taraflı güçsüzlük
- **Kaynak alıntısı:** «Ani tek taraflı güçsüzlük» — Eylem kartı «Halsizlik» (Sonraki adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 12 › sütun D

### `f_strength_change` — Yeni bir güç değişikliği (güç kaybı) var mı?

- **Kontrol listesi etiketi:** «Yeni güç kaybı» · simge `legs`
- **Seçenekler:** Evet · Hayır · Emin değilim
- **İngilizce / English:** Is there a new change in strength (loss of strength)? · chip: «New loss of strength»
- **Ne zaman sorulur:** Baş ağrısı
- **Etkisi:** E_HEADACHE → ACİL: Baş ağrısıyla birlikte uyarı bulgusu
- **Kaynak alıntısı:** «güç değişikliği» — Eylem kartı «Baş ağrısı» (Sonraki adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 19 › sütun D
- **Kaynak alıntısı:** «güç değişikliği» — Eylem kartı «Bulanık görme» (Sonraki adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 26 › sütun D

### `f_numb_weak` — Uyuşma veya güçsüzlük var mı?

- **Kontrol listesi etiketi:** «Uyuşma veya güçsüzlük» · simge `numb`
- **Seçenekler:** Evet · Hayır · Emin değilim
- **İngilizce / English:** Is there numbness or weakness? · chip: «Numbness or weakness»
- **Ne zaman sorulur:** ölçüm takibi P05
- **Etkisi:** kayıt ve “Neden bu öneriler?” bölümü
- **Kaynak alıntısı:** «uyuşma veya güçsüzlük» — Kişisel ölçüm P05 (kaynaklı bilgi) — Kisisel_Olcumler_Referans_ve_Kurallar.xlsx › Ölçüm bilgileri › satır 20

### `f_vision_new` — Görmede yeni bir değişiklik var mı?

- **Kontrol listesi etiketi:** «Görmede yeni değişiklik» · simge `eye`
- **Seçenekler:** Evet · Hayır · Emin değilim
- **İngilizce / English:** Is there a new change in vision? · chip: «New change in vision»
- **Ne zaman sorulur:** Odaklanma güçlüğü, Baş ağrısı, ölçüm takibi P05
- **Etkisi:** E_FOCUS → öncelikli: Odaklanma güçlüğüne yeni bulgu eşlik ediyor (+ «Bilinç bulanıklığı» kartı); E_HEADACHE → ACİL: Baş ağrısıyla birlikte uyarı bulgusu
- **Kaynak alıntısı:** «yeni görme» — Eylem kartı «Baş ağrısı» (Sonraki adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 19 › sütun D
- **Kaynak alıntısı:** «görme değişikliğinde» — Eylem kartı «Odaklanma güçlüğü» (Sonraki adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 10 › sütun D
- **Kaynak alıntısı:** «yeni görme/konuşma değişikliği» — Kişisel ölçüm P05 (kaynaklı bilgi) — Kisisel_Olcumler_Referans_ve_Kurallar.xlsx › Ölçüm bilgileri › satır 20

### `f_vision_sudden` — Görme birden mi bozuldu?

- **Kontrol listesi etiketi:** «Görme birden bozuldu» · simge `eye`
- **Seçenekler:** Evet · Hayır · Emin değilim
- **İngilizce / English:** Did vision deteriorate suddenly? · chip: «Vision suddenly worsened»
- **Ne zaman sorulur:** Bulanık görme
- **Etkisi:** E_VISION → ACİL: Görme birden bozuldu
- **Kaynak alıntısı:** «Görme birden bozulduysa» — Eylem kartı «Bulanık görme» (Sonraki adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 26 › sütun D

### `f_sudden_confusion` — Ani kafa karışıklığı var mı?

- **Kontrol listesi etiketi:** «Ani kafa karışıklığı» · simge `cloud`
- **Seçenekler:** Evet · Hayır · Emin değilim
- **İngilizce / English:** Is there sudden confusion? · chip: «Sudden confusion»
- **Ne zaman sorulur:** Odaklanma güçlüğü, ölçüm takibi S02_92
- **Etkisi:** E_FOCUS → öncelikli: Odaklanma güçlüğüne yeni bulgu eşlik ediyor (+ «Bilinç bulanıklığı» kartı)
- **Kaynak alıntısı:** «Ani kafa karışıklığı» — Eylem kartı «Odaklanma güçlüğü» (Sonraki adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 10 › sütun D
- **Kaynak alıntısı:** «ani kafa karışıklığı» — Kişisel ölçüm S05 (kaynaklı bilgi) — Kisisel_Olcumler_Referans_ve_Kurallar.xlsx › Ölçüm bilgileri › satır 15

### `f_confusion_sudden` — Bilinç bulanıklığı birden mi başladı?

- **Kontrol listesi etiketi:** «Birden başladı» · simge `bolt`
- **Seçenekler:** Evet · Hayır · Emin değilim
- **İngilizce / English:** Did the confusion start suddenly? · chip: «Started suddenly»
- **Ne zaman sorulur:** Bilinç bulanıklığı
- **Sorulmadan “Evet” sayılır:** `f_sudden_confusion` = Evet veya `t_consciousness` = Evet
- **Etkisi:** E_CONF_SUDDEN → ACİL: Ani başlayan bilinç bulanıklığı
- **Kaynak alıntısı:** «Ani başladıysa» — Eylem kartı «Bilinç bulanıklığı» (İlk adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 9 › sütun C

### `f_consciousness_change` — Bilinçte değişiklik var mı?

- **Kontrol listesi etiketi:** «Bilinçte değişiklik» · simge `brain`
- **Seçenekler:** Evet · Hayır · Emin değilim
- **İngilizce / English:** Is there a change in consciousness? · chip: «Change in consciousness»
- **Ne zaman sorulur:** Kusma, Nefes darlığı
- **Sorulmadan “Evet” sayılır:** `t_consciousness` = Evet
- **Etkisi:** E_VOMIT_CONSC → ACİL: Kusmayla birlikte bilinç değişikliği; E_DYSP_SEVERE → ACİL: Nefes darlığıyla birlikte ciddi bulgu
- **Kaynak alıntısı:** «bilinç değişikliğinde» — Eylem kartı «Nefes darlığı» (Sonraki adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 22 › sütun D
- **Kaynak alıntısı:** «bilincin değişiyorsa» — Eylem kartı «Kusma» (Sonraki adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 16 › sütun D
- **Kaynak alıntısı:** «Bilinç değişikliği» — Kişisel ölçüm T05 (kaynaklı bilgi) — Kisisel_Olcumler_Referans_ve_Kurallar.xlsx › Ölçüm bilgileri › satır 26

### `f_disoriented` — Kişi bulunduğu yeri, zamanı veya yanındakileri karıştırıyor mu?

- **Kontrol listesi etiketi:** «Yeri, zamanı veya kişileri karıştırıyor» · simge `compass`
- **Seçenekler:** Evet · Hayır · Emin değilim
- **İngilizce / English:** Is the person confused about where they are, the time, or the people around them? · chip: «Confuses place, time or people»
- **Ne zaman sorulur:** Yönünü şaşırma
- **Etkisi:** E_DISORIENT → öncelikli: Yer, zaman veya kişi karışıklığı (+ «Bilinç bulanıklığı» kartı)
- **Kaynak alıntısı:** «Kişi nerede olduğunu, zamanı veya yanındakileri karıştırıyorsa» — Eylem kartı «Yönünü şaşırma» (Sonraki adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 6 › sütun D

### `f_hard_to_wake` — Kişi zor mu uyanıyor?

- **Kontrol listesi etiketi:** «Zor uyanıyor» · simge `moon`
- **Seçenekler:** Evet · Hayır · Emin değilim
- **İngilizce / English:** Is the person hard to wake? · chip: «Hard to wake»
- **Ne zaman sorulur:** Aşırı yorgunluk
- **Etkisi:** E_HARD_WAKE → ACİL: Kişi zor uyanıyor (+ «Bayılma» kartı)
- **Kaynak alıntısı:** «Kişi zor uyanıyorsa» — Eylem kartı «Aşırı yorgunluk» (Sonraki adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 11 › sütun D

### `f_assoc_chest_pain` — Göğüs ağrısı eşlik ediyor mu?

- **Kontrol listesi etiketi:** «Göğüs ağrısı» · simge `heart`
- **Seçenekler:** Evet · Hayır · Emin değilim
- **İngilizce / English:** Is there accompanying chest pain? · chip: «Chest pain»
- **Ne zaman sorulur:** Baş dönmesi, Bayılacak gibi olma, Öksürük, Çarpıntı, ölçüm takibi P05
- **Sorulmadan “Evet” sayılır:** «Göğüs ağrısı» seçildiyse
- **Etkisi:** E_BASD_CHEST → ACİL: Baş dönmesine göğüs ağrısı eşlik ediyor (+ «Göğüs ağrısı» kartı); E_PRESYNC_ASSOC → ACİL: Bayılacak gibi olmaya eşlik eden belirti; E_COUGH → bilgi: Öksürüğe nefes darlığı veya göğüs ağrısı eklendi; E_PALP_ASSOC → ACİL: Çarpıntıya eşlik eden belirti
- **Kaynak alıntısı:** «Göğüs ağrısı, nefes darlığı veya çarpıntı eşlik ederse» — Eylem kartı «Bayılacak gibi olma» (Sonraki adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 7 › sütun D
- **Kaynak alıntısı:** «Göğüs ağrısı, nefes darlığı veya bayılacak gibi olma varsa» — Eylem kartı «Çarpıntı» (Sonraki adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 25 › sütun D
- **Kaynak alıntısı:** «göğüs ağrısı eklenirse» — Eylem kartı «Baş dönmesi» (Sonraki adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 4 › sütun D
- **Kaynak alıntısı:** «göğüs ağrısı» — Kişisel ölçüm P05 (kaynaklı bilgi) — Kisisel_Olcumler_Referans_ve_Kurallar.xlsx › Ölçüm bilgileri › satır 20

### `f_assoc_dyspnea` — Nefes darlığı eşlik ediyor mu?

- **Kontrol listesi etiketi:** «Nefes darlığı» · simge `lungs`
- **Seçenekler:** Evet · Hayır · Emin değilim
- **İngilizce / English:** Is there accompanying shortness of breath? · chip: «Shortness of breath»
- **Ne zaman sorulur:** Bayılacak gibi olma, Mide bulantısı, Öksürük, Göğüs ağrısı, Çarpıntı, Burun tıkanıklığı, Burun kanaması, ölçüm takibi P05
- **Sorulmadan “Evet” sayılır:** `t_breathing` = Evet veya «Nefes darlığı» seçildiyse
- **Etkisi:** E_PRESYNC_ASSOC → ACİL: Bayılacak gibi olmaya eşlik eden belirti; E_NAUSEA_DYSP → ACİL: Bulantıyla birlikte nefes darlığı (+ «Nefes darlığı» kartı); E_COUGH → bilgi: Öksürüğe nefes darlığı veya göğüs ağrısı eklendi; E_CHEST → ACİL: Göğüs ağrısıyla birlikte uyarı bulgusu; E_PALP_ASSOC → ACİL: Çarpıntıya eşlik eden belirti; E_NOSE_CONG → bilgi: Nefes darlığı gelişti (+ «Nefes darlığı» kartı); E_NOSE_BLEED → öncelikli: Kanama fazla/sürüyor veya yeni belirti var
- **Kaynak alıntısı:** «nefes darlığı veya çarpıntı eşlik ederse» — Eylem kartı «Bayılacak gibi olma» (Sonraki adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 7 › sütun D
- **Kaynak alıntısı:** «göğüste baskı veya nefes darlığı varsa» — Eylem kartı «Mide bulantısı» (Sonraki adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 15 › sütun D
- **Kaynak alıntısı:** «nefes darlığı» — Eylem kartı «Göğüs ağrısı» (İlk adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 24 › sütun C
- **Kaynak alıntısı:** «Nefes darlığı gelişirse» — Eylem kartı «Burun tıkanıklığı» (Sonraki adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 27 › sütun D

### `f_assoc_palpitations` — Çarpıntı eşlik ediyor mu?

- **Kontrol listesi etiketi:** «Çarpıntı» · simge `pulse`
- **Seçenekler:** Evet · Hayır · Emin değilim
- **İngilizce / English:** Are there accompanying palpitations? · chip: «Palpitations»
- **Ne zaman sorulur:** Bayılacak gibi olma
- **Sorulmadan “Evet” sayılır:** «Çarpıntı» seçildiyse
- **Etkisi:** E_PRESYNC_ASSOC → ACİL: Bayılacak gibi olmaya eşlik eden belirti
- **Kaynak alıntısı:** «veya çarpıntı eşlik ederse» — Eylem kartı «Bayılacak gibi olma» (Sonraki adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 7 › sütun D

### `f_assoc_presyncope` — Bayılacak gibi olma (baygınlık) hissi eşlik ediyor mu?

- **Kontrol listesi etiketi:** «Bayılacak gibi olma» · simge `faint`
- **Seçenekler:** Evet · Hayır · Emin değilim
- **İngilizce / English:** Is there an accompanying feeling of being about to faint? · chip: «Feeling faint»
- **Ne zaman sorulur:** Mide bulantısı, Göğüs ağrısı, Çarpıntı, Burun kanaması
- **Sorulmadan “Evet” sayılır:** «Bayılacak gibi olma» seçildiyse
- **Etkisi:** E_CHEST → ACİL: Göğüs ağrısıyla birlikte uyarı bulgusu; E_PALP_ASSOC → ACİL: Çarpıntıya eşlik eden belirti; E_NOSE_BLEED → öncelikli: Kanama fazla/sürüyor veya yeni belirti var; ölçüm isteği koşulu: Mide bulantısı / bp
- **Kaynak alıntısı:** «bayılacak gibi olma varsa» — Eylem kartı «Çarpıntı» (Sonraki adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 25 › sütun D
- **Kaynak alıntısı:** «bayılacak gibi olma varsa» — Eylem kartı «Göğüs ağrısı» (İlk adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 24 › sütun C
- **Kaynak alıntısı:** «baygınlık hissi gelişirse» — Eylem kartı «Burun kanaması» (Sonraki adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 28 › sütun D

### `f_assoc_dizziness` — Baş dönmesi eşlik ediyor mu?

- **Kontrol listesi etiketi:** «Baş dönmesi» · simge `spiral`
- **Seçenekler:** Evet · Hayır · Emin değilim
- **İngilizce / English:** Is there accompanying dizziness? · chip: «Dizziness»
- **Ne zaman sorulur:** Mide bulantısı
- **Sorulmadan “Evet” sayılır:** «Baş dönmesi» seçildiyse
- **Etkisi:** ölçüm isteği koşulu: Mide bulantısı / bp
- **Kaynak alıntısı:** «baş dönmesi ya da bayılacak gibi olma eşlik ediyorsa» — Belirti–ölçüm eşleştirmesi «Mide bulantısı / bp» — Astronot_Sagligi_Olcum_Haritasi.xlsx › Belirti–ölçüm eşleştirmesi › satır 28

### `f_chest_pressure` — Göğüste baskı veya ağırlık hissi var mı?

- **Kontrol listesi etiketi:** «Göğüste baskı veya ağırlık» · simge `heart`
- **Seçenekler:** Evet · Hayır · Emin değilim
- **İngilizce / English:** Is there a feeling of pressure or heaviness in the chest? · chip: «Chest pressure or heaviness»
- **Ne zaman sorulur:** Mide bulantısı, Nefes darlığı, Göğüs ağrısı, ölçüm takibi S02_92
- **Etkisi:** E_NAUSEA_CHEST → ACİL: Bulantıyla birlikte göğüste baskı (+ «Göğüs ağrısı» kartı); E_DYSP_SEVERE → ACİL: Nefes darlığıyla birlikte ciddi bulgu; E_CHEST → ACİL: Göğüs ağrısıyla birlikte uyarı bulgusu
- **Kaynak alıntısı:** «göğüste baskı» — Eylem kartı «Mide bulantısı» (Sonraki adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 15 › sütun D
- **Kaynak alıntısı:** «göğüste ağırlık» — Eylem kartı «Nefes darlığı» (Sonraki adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 22 › sütun D
- **Kaynak alıntısı:** «baskı» — Eylem kartı «Göğüs ağrısı» (İlk adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 24 › sütun C
- **Kaynak alıntısı:** «göğüste ağırlık» — Kişisel ölçüm S05 (kaynaklı bilgi) — Kisisel_Olcumler_Referans_ve_Kurallar.xlsx › Ölçüm bilgileri › satır 15

### `f_chest_sudden` — Göğüs ağrısı birden mi başladı?

- **Kontrol listesi etiketi:** «Ağrı birden başladı» · simge `bolt`
- **Seçenekler:** Evet · Hayır · Emin değilim
- **İngilizce / English:** Did the chest pain start suddenly? · chip: «Pain started suddenly»
- **Ne zaman sorulur:** Göğüs ağrısı
- **Etkisi:** E_CHEST → ACİL: Göğüs ağrısıyla birlikte uyarı bulgusu
- **Kaynak alıntısı:** «Ani ve geçmeyen ağrı» — Eylem kartı «Göğüs ağrısı» (İlk adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 24 › sütun C

### `f_chest_persistent` — Göğüs ağrısı geçmeden sürüyor mu?

- **Kontrol listesi etiketi:** «Ağrı geçmiyor» · simge `clock`
- **Seçenekler:** Evet · Hayır · Emin değilim
- **İngilizce / English:** Is the chest pain continuing without easing? · chip: «Pain is not easing»
- **Ne zaman sorulur:** Göğüs ağrısı
- **Etkisi:** E_CHEST → ACİL: Göğüs ağrısıyla birlikte uyarı bulgusu
- **Kaynak alıntısı:** «Ani ve geçmeyen ağrı» — Eylem kartı «Göğüs ağrısı» (İlk adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 24 › sütun C

### `f_sweating` — Terleme var mı?

- **Kontrol listesi etiketi:** «Terleme» · simge `drops`
- **Seçenekler:** Evet · Hayır · Emin değilim
- **İngilizce / English:** Is there sweating? · chip: «Sweating»
- **Ne zaman sorulur:** Göğüs ağrısı
- **Etkisi:** E_CHEST → ACİL: Göğüs ağrısıyla birlikte uyarı bulgusu
- **Kaynak alıntısı:** «terleme» — Eylem kartı «Göğüs ağrısı» (İlk adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 24 › sütun C

### `f_chest_breath` — Göğüs ağrısı öksürmekle veya soluk almakla artıyor mu?

- **Kontrol listesi etiketi:** «Öksürünce veya nefes alınca artıyor» · simge `lungs`
- **Seçenekler:** Evet · Hayır · Emin değilim
- **İngilizce / English:** Does the chest pain get worse with coughing or breathing in? · chip: «Worse with coughing or breathing in»
- **Ne zaman sorulur:** Göğüs ağrısı
- **Etkisi:** ölçüm isteği koşulu: Göğüs ağrısı / body_temp
- **Kaynak alıntısı:** «ağrı öksürük veya soluk almakla artıyorsa» — Belirti–ölçüm eşleştirmesi «Göğüs ağrısı / body_temp» — Astronot_Sagligi_Olcum_Haritasi.xlsx › Belirti–ölçüm eşleştirmesi › satır 46

### `f_speech_dyspnea` — Nefes darlığı konuşmayı engelliyor mu?

- **Kontrol listesi etiketi:** «Nefes darlığı konuşmayı engelliyor» · simge `speech`
- **Seçenekler:** Evet · Hayır · Emin değilim
- **İngilizce / English:** Does the shortness of breath prevent speaking? · chip: «Breathlessness prevents speaking»
- **Ne zaman sorulur:** Nefes darlığı, ölçüm takibi S02_92
- **Etkisi:** E_DYSP_SEVERE → ACİL: Nefes darlığıyla birlikte ciddi bulgu
- **Kaynak alıntısı:** «Konuşmayı engelleyen nefes darlığı» — Eylem kartı «Nefes darlığı» (Sonraki adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 22 › sütun D
- **Kaynak alıntısı:** «Konuşmayı engelleyen solunum güçlüğü» — Kişisel ölçüm S05 (kaynaklı bilgi) — Kisisel_Olcumler_Referans_ve_Kurallar.xlsx › Ölçüm bilgileri › satır 15

### `f_cyanosis` — Morarma var mı?

- **Kontrol listesi etiketi:** «Morarma» · simge `mouth`
- **Seçenekler:** Evet · Hayır · Emin değilim
- **İngilizce / English:** Is there cyanosis (bluish discoloration)? · chip: «Cyanosis (bluish colour)»
- **Ne zaman sorulur:** Nefes darlığı, ölçüm takibi S02_92
- **Etkisi:** E_CYANOSIS → ACİL: Morarma
- **Kaynak alıntısı:** «morarma» — Kişisel ölçüm S05 (kaynaklı bilgi) — Kisisel_Olcumler_Referans_ve_Kurallar.xlsx › Ölçüm bilgileri › satır 15
- **Kaynak alıntısı:** «morarma» — Kişisel ölçüm R04 (kaynaklı bilgi) — Kisisel_Olcumler_Referans_ve_Kurallar.xlsx › Ölçüm bilgileri › satır 30

### `f_infection_sign` — Ateş ya da enfeksiyon bulgusu eşlik ediyor mu?

- **Kontrol listesi etiketi:** «Ateş veya enfeksiyon bulgusu» · simge `thermo`
- **Seçenekler:** Evet · Hayır · Emin değilim
- **İngilizce / English:** Is there accompanying fever or a sign of infection? · chip: «Fever or sign of infection»
- **Ne zaman sorulur:** Nefes darlığı
- **Etkisi:** ölçüm isteği koşulu: Nefes darlığı / body_temp
- **Kaynak alıntısı:** «ateş ya da enfeksiyon bulgusu eşlik ediyorsa» — Belirti–ölçüm eşleştirmesi «Nefes darlığı / body_temp» — Astronot_Sagligi_Olcum_Haritasi.xlsx › Belirti–ölçüm eşleştirmesi › satır 43

### `f_palp_ongoing` — Çarpıntı şu anda sürüyor mu?

- **Kontrol listesi etiketi:** «Çarpıntı şu anda sürüyor» · simge `pulse`
- **Seçenekler:** Evet · Hayır · Emin değilim
- **İngilizce / English:** Are the palpitations continuing right now? · chip: «Palpitations still ongoing»
- **Ne zaman sorulur:** Çarpıntı
- **Etkisi:** E_PALP_ONGOING → ACİL: Süren çarpıntı
- **Kaynak alıntısı:** «Süren çarpıntı» — Kişisel ölçüm N04 (kaynaklı bilgi) — Kisisel_Olcumler_Referans_ve_Kurallar.xlsx › Ölçüm bilgileri › satır 9

### `f_headache_sudden` — Baş ağrısı birden mi başladı?

- **Kontrol listesi etiketi:** «Birden başladı» · simge `bolt`
- **Seçenekler:** Evet · Hayır · Emin değilim
- **İngilizce / English:** Did the headache start suddenly? · chip: «Started suddenly»
- **Ne zaman sorulur:** Baş ağrısı
- **Etkisi:** E_HEADACHE → ACİL: Baş ağrısıyla birlikte uyarı bulgusu
- **Kaynak alıntısı:** «Ağrı birden ve çok şiddetli başladıysa» — Eylem kartı «Baş ağrısı» (Sonraki adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 19 › sütun D

### `f_headache_severe` — Baş ağrısı çok şiddetli mi?

- **Kontrol listesi etiketi:** «Çok şiddetli» · simge `headache`
- **Seçenekler:** Evet · Hayır · Emin değilim
- **İngilizce / English:** Is the headache very severe? · chip: «Very severe»
- **Ne zaman sorulur:** Baş ağrısı
- **Etkisi:** E_HEADACHE → ACİL: Baş ağrısıyla birlikte uyarı bulgusu
- **Kaynak alıntısı:** «Ağrı birden ve çok şiddetli başladıysa» — Eylem kartı «Baş ağrısı» (Sonraki adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 19 › sütun D

### `f_vomit_started` — Kusma başladı mı?

- **Kontrol listesi etiketi:** «Kusma başladı» · simge `drop`
- **Seçenekler:** Evet · Hayır · Emin değilim
- **İngilizce / English:** Has vomiting started? · chip: «Vomiting started»
- **Ne zaman sorulur:** Mide bulantısı, Kabızlık
- **Sorulmadan “Evet” sayılır:** «Kusma» seçildiyse
- **Etkisi:** E_NAUSEA_VOMIT → bilgi: Kusma başladı (+ «Kusma» kartı); E_CONSTIP → öncelikli: Kabızlığa sürekli karın ağrısı veya kusma eşlik ediyor
- **Kaynak alıntısı:** «Kusma başlarsa Kusma kartına geç» — Eylem kartı «Mide bulantısı» (Sonraki adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 15 › sütun D
- **Kaynak alıntısı:** «Kusma varsa ilgili kartı uygula» — Eylem kartı «Kabızlık» (Sonraki adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 18 › sütun D

### `f_vomit_repeated` — Tekrarlayan kusma var mı?

- **Kontrol listesi etiketi:** «Tekrarlayan kusma» · simge `drops`
- **Seçenekler:** Evet · Hayır · Emin değilim
- **İngilizce / English:** Is there repeated vomiting? · chip: «Repeated vomiting»
- **Ne zaman sorulur:** İştahsızlık
- **Etkisi:** E_APPETITE → bilgi: Tekrarlayan kusma veya sıvıyı tutamama (+ «Kusma» kartı)
- **Kaynak alıntısı:** «Tekrarlayan kusma» — Eylem kartı «İştahsızlık» (Sonraki adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 17 › sütun D

### `f_keep_fluid` — Alınan sıvı midede tutulabiliyor mu?

- **Kontrol listesi etiketi:** «Sıvıyı midede tutamıyor» (seçilirse yanıt = Hayır) · simge `cupx`
- **Seçenekler:** Evet · Hayır · Emin değilim
- **İngilizce / English:** Can fluids taken be kept down? · chip: «Cannot keep fluids down»
- **Ne zaman sorulur:** Kusma, İştahsızlık
- **Etkisi:** E_VOMIT_SEVERE → öncelikli: Sıvı tutulamıyor veya kan kusma; E_APPETITE → bilgi: Tekrarlayan kusma veya sıvıyı tutamama (+ «Kusma» kartı)
- **Kaynak alıntısı:** «Sıvı tutamıyorsan» — Eylem kartı «Kusma» (Sonraki adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 16 › sütun D
- **Kaynak alıntısı:** «sıvıyı tutamama» — Eylem kartı «İştahsızlık» (Sonraki adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 17 › sütun D

### `f_vomit_blood` — Kan kusma var mı?

- **Kontrol listesi etiketi:** «Kan kusma» · simge `drop`
- **Seçenekler:** Evet · Hayır · Emin değilim
- **İngilizce / English:** Is there vomiting of blood? · chip: «Vomiting blood»
- **Ne zaman sorulur:** Kusma
- **Etkisi:** E_VOMIT_SEVERE → öncelikli: Sıvı tutulamıyor veya kan kusma
- **Kaynak alıntısı:** «kan kusuyorsan» — Eylem kartı «Kusma» (Sonraki adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 16 › sütun D

### `f_abd_pain` — Sürekli karın ağrısı var mı?

- **Kontrol listesi etiketi:** «Sürekli karın ağrısı» · simge `waves`
- **Seçenekler:** Evet · Hayır · Emin değilim
- **İngilizce / English:** Is there continuous abdominal pain? · chip: «Continuous abdominal pain»
- **Ne zaman sorulur:** Kabızlık
- **Etkisi:** E_CONSTIP → öncelikli: Kabızlığa sürekli karın ağrısı veya kusma eşlik ediyor
- **Kaynak alıntısı:** «Sürekli karın ağrısı» — Eylem kartı «Kabızlık» (Sonraki adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 18 › sütun D

### `f_new_urine_difficulty` — Yeni başlayan idrar yapma güçlüğü var mı?

- **Kontrol listesi etiketi:** «Yeni idrar yapma güçlüğü» · simge `dropoff`
- **Seçenekler:** Evet · Hayır · Emin değilim
- **İngilizce / English:** Is there new difficulty passing urine? · chip: «New difficulty passing urine»
- **Ne zaman sorulur:** Sırt ağrısı, İdrar kaçırma
- **Etkisi:** E_BACK → ACİL: Sırt ağrısıyla birlikte idrar, uyuşma veya bacak bulgusu; E_INCONT_URINE → öncelikli: İdrar kaçırmayla birlikte idrar yapma güçlüğü (+ «İdrar yapamama» kartı)
- **Kaynak alıntısı:** «Yeni idrar güçlüğü» — Eylem kartı «Sırt ağrısı» (Sonraki adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 20 › sütun D
- **Kaynak alıntısı:** «idrar yapma güçlüğü» — Eylem kartı «İdrar kaçırma» (İlk adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 30 › sütun C

### `f_new_incontinence` — Yeni başlayan idrar kaçırma var mı?

- **Kontrol listesi etiketi:** «Yeni idrar kaçırma» · simge `drops`
- **Seçenekler:** Evet · Hayır · Emin değilim
- **İngilizce / English:** Is there new urinary incontinence? · chip: «New urinary incontinence»
- **Ne zaman sorulur:** Sırt ağrısı
- **Etkisi:** E_BACK → ACİL: Sırt ağrısıyla birlikte idrar, uyuşma veya bacak bulgusu
- **Kaynak alıntısı:** «veya kaçırma» — Eylem kartı «Sırt ağrısı» (Sonraki adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 20 › sütun D

### `f_groin_numb` — Kasık çevresinde uyuşma var mı?

- **Kontrol listesi etiketi:** «Kasık çevresinde uyuşma» · simge `numb`
- **Seçenekler:** Evet · Hayır · Emin değilim
- **İngilizce / English:** Is there numbness around the groin? · chip: «Numbness around the groin»
- **Ne zaman sorulur:** Sırt ağrısı, İdrar kaçırma
- **Etkisi:** E_BACK → ACİL: Sırt ağrısıyla birlikte idrar, uyuşma veya bacak bulgusu; E_INCONT → ACİL: İdrar kaçırmayla birlikte yeni sırt/uyuşma/bacak bulgusu (+ «Sırt ağrısı» kartı)
- **Kaynak alıntısı:** «kasık çevresinde uyuşma» — Eylem kartı «Sırt ağrısı» (Sonraki adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 20 › sütun D
- **Kaynak alıntısı:** «kasık çevresinde uyuşma» — Eylem kartı «İdrar kaçırma» (İlk adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 30 › sütun C

### `f_legs_both_weak` — İki bacakta güç kaybı var mı?

- **Kontrol listesi etiketi:** «İki bacakta güç kaybı» · simge `legs`
- **Seçenekler:** Evet · Hayır · Emin değilim
- **İngilizce / English:** Is there loss of strength in both legs? · chip: «Loss of strength in both legs»
- **Ne zaman sorulur:** Sırt ağrısı
- **Etkisi:** E_BACK → ACİL: Sırt ağrısıyla birlikte idrar, uyuşma veya bacak bulgusu
- **Kaynak alıntısı:** «iki bacakta güç kaybı» — Eylem kartı «Sırt ağrısı» (Sonraki adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 20 › sütun D

### `f_leg_weak` — Bacakta yeni güçsüzlük var mı?

- **Kontrol listesi etiketi:** «Bacakta yeni güçsüzlük» · simge `legs`
- **Seçenekler:** Evet · Hayır · Emin değilim
- **İngilizce / English:** Is there new weakness in a leg? · chip: «New weakness in a leg»
- **Ne zaman sorulur:** İdrar kaçırma
- **Etkisi:** E_INCONT → ACİL: İdrar kaçırmayla birlikte yeni sırt/uyuşma/bacak bulgusu (+ «Sırt ağrısı» kartı)
- **Kaynak alıntısı:** «bacak güçsüzlüğü» — Eylem kartı «İdrar kaçırma» (İlk adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 30 › sütun C

### `f_new_back_pain` — Yeni başlayan sırt ağrısı var mı?

- **Kontrol listesi etiketi:** «Yeni sırt ağrısı» · simge `spine`
- **Seçenekler:** Evet · Hayır · Emin değilim
- **İngilizce / English:** Is there new back pain? · chip: «New back pain»
- **Ne zaman sorulur:** İdrar kaçırma
- **Sorulmadan “Evet” sayılır:** «Sırt ağrısı» seçildiyse
- **Etkisi:** E_INCONT → ACİL: İdrar kaçırmayla birlikte yeni sırt/uyuşma/bacak bulgusu (+ «Sırt ağrısı» kartı)
- **Kaynak alıntısı:** «yeni sırt ağrısı» — Eylem kartı «İdrar kaçırma» (İlk adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 30 › sütun C

### `f_urine_sudden` — İdrar yapamama birden mi başladı?

- **Kontrol listesi etiketi:** «Birden başladı» · simge `bolt`
- **Seçenekler:** Evet · Hayır · Emin değilim
- **İngilizce / English:** Did the inability to urinate start suddenly? · chip: «Started suddenly»
- **Ne zaman sorulur:** İdrar yapamama
- **Etkisi:** E_URINE → ACİL: Birden ve tamamen idrar yapamama; adım koşulu: «Birden hiç idrar yapamıyorsan başlangıç saatini ve alt karın ağrısı varsa bunu kaydet.»
- **Kaynak alıntısı:** «Birden hiç idrar yapamıyorsan» — Eylem kartı «İdrar yapamama» (İlk adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 29 › sütun C

### `f_urine_complete` — Şu anda hiç idrar yapılamıyor mu?

- **Kontrol listesi etiketi:** «Hiç idrar yapılamıyor» · simge `dropoff`
- **Seçenekler:** Evet · Hayır · Emin değilim
- **İngilizce / English:** Is it currently impossible to pass any urine? · chip: «Cannot pass any urine»
- **Ne zaman sorulur:** İdrar yapamama
- **Etkisi:** E_URINE → ACİL: Birden ve tamamen idrar yapamama; adım koşulu: «Birden hiç idrar yapamıyorsan başlangıç saatini ve alt karın ağrısı varsa bunu kaydet.»
- **Kaynak alıntısı:** «Birden hiç idrar yapamıyorsan» — Eylem kartı «İdrar yapamama» (İlk adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 29 › sütun C

### `f_lower_abd_pain` — Alt karın ağrısı var mı? *(kayıt amaçlı)*

- **Gösterim:** sonuç ekranındaki «Ek bilgi (isteğe bağlı)» bölümünde; akışı durdurmaz
- **Seçenekler:** Evet · Hayır · Emin değilim
- **İngilizce / English:** Is there lower abdominal pain?
- **Ne zaman sorulur:** İdrar yapamama
- **Etkisi:** kayıt ve “Neden bu öneriler?” bölümü
- **Kaynak alıntısı:** «alt karın ağrısı varsa bunu kaydet» — Eylem kartı «İdrar yapamama» (İlk adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 29 › sütun C

### `f_ear_mild` — Kulak ağrısı hafif mi?

- **Kontrol listesi etiketi:** «Ağrı hafif» · simge `minus`
- **Seçenekler:** Evet · Hayır · Emin değilim
- **İngilizce / English:** Is the earache mild? · chip: «Pain is mild»
- **Ne zaman sorulur:** Kulak ağrısı
- **Etkisi:** adım koşulu: «Ağrı hafifse, olağan bir basınç geçişinde başladıysa ve resmî alarm yoksa yutkunmayı veya esnemeyi dene.»
- **Kaynak alıntısı:** «Ağrı hafifse» — Eylem kartı «Kulak ağrısı» (İlk adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 21 › sütun C

### `f_ear_transition` — Ağrı olağan bir basınç geçişi sırasında mı başladı?

- **Kontrol listesi etiketi:** «Basınç geçişi sırasında başladı» · simge `gauge`
- **Seçenekler:** Evet · Hayır · Emin değilim
- **İngilizce / English:** Did the pain start during a routine pressure change? · chip: «Started during a pressure change»
- **Ne zaman sorulur:** Kulak ağrısı
- **Etkisi:** adım koşulu: «Ağrı hafifse, olağan bir basınç geçişinde başladıysa ve resmî alarm yoksa yutkunmayı veya esnemeyi dene.»
- **Kaynak alıntısı:** «olağan bir basınç geçişinde başladıysa» — Eylem kartı «Kulak ağrısı» (İlk adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 21 › sütun C

### `f_ear_increasing` — Kulak ağrısı artıyor mu?

- **Kontrol listesi etiketi:** «Ağrı artıyor» · simge `trendup`
- **Seçenekler:** Evet · Hayır · Emin değilim
- **İngilizce / English:** Is the earache getting worse? · chip: «Pain is getting worse»
- **Ne zaman sorulur:** Kulak ağrısı
- **Etkisi:** E_EAR_WORSE → öncelikli: Kulak ağrısı artıyor veya yeni bulgu var
- **Kaynak alıntısı:** «Ağrı artarsa» — Eylem kartı «Kulak ağrısı» (Sonraki adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 21 › sütun D

### `f_ear_discharge` — Kulakta akıntı başladı mı?

- **Kontrol listesi etiketi:** «Kulakta akıntı» · simge `drop`
- **Seçenekler:** Evet · Hayır · Emin değilim
- **İngilizce / English:** Has discharge from the ear started? · chip: «Discharge from the ear»
- **Ne zaman sorulur:** Kulak ağrısı
- **Etkisi:** E_EAR_WORSE → öncelikli: Kulak ağrısı artıyor veya yeni bulgu var
- **Kaynak alıntısı:** «akıntı» — Eylem kartı «Kulak ağrısı» (Sonraki adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 21 › sütun D

### `f_ear_hearing` — İşitmede değişiklik başladı mı?

- **Kontrol listesi etiketi:** «İşitmede değişiklik» · simge `ear`
- **Seçenekler:** Evet · Hayır · Emin değilim
- **İngilizce / English:** Has a change in hearing started? · chip: «Change in hearing»
- **Ne zaman sorulur:** Kulak ağrısı
- **Etkisi:** E_EAR_WORSE → öncelikli: Kulak ağrısı artıyor veya yeni bulgu var
- **Kaynak alıntısı:** «işitme değişikliği başlarsa» — Eylem kartı «Kulak ağrısı» (Sonraki adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 21 › sütun D

### `f_nose_heavy` — Kanama fazla mı?

- **Kontrol listesi etiketi:** «Kanama fazla» · simge `drops`
- **Seçenekler:** Evet · Hayır · Emin değilim
- **İngilizce / English:** Is the bleeding heavy? · chip: «Heavy bleeding»
- **Ne zaman sorulur:** Burun kanaması
- **Etkisi:** E_NOSE_BLEED → öncelikli: Kanama fazla/sürüyor veya yeni belirti var
- **Kaynak alıntısı:** «Kanama fazlaysa» — Eylem kartı «Burun kanaması» (Sonraki adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 28 › sütun D

### `f_nose_ongoing` — Kanama sürüyor mu?

- **Kontrol listesi etiketi:** «Kanama sürüyor» · simge `clock`
- **Seçenekler:** Evet · Hayır · Emin değilim
- **İngilizce / English:** Is the bleeding continuing? · chip: «Bleeding continues»
- **Ne zaman sorulur:** Burun kanaması
- **Etkisi:** E_NOSE_BLEED → öncelikli: Kanama fazla/sürüyor veya yeni belirti var
- **Kaynak alıntısı:** «veya sürüyorsa» — Eylem kartı «Burun kanaması» (Sonraki adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 28 › sütun D

### `f_daytime_sleepy` — Gündüz uyuklama başladı mı?

- **Kontrol listesi etiketi:** «Gündüz uyuklama başladı» · simge `zzz`
- **Seçenekler:** Evet · Hayır · Emin değilim
- **İngilizce / English:** Has daytime dozing started? · chip: «Daytime dozing started»
- **Ne zaman sorulur:** Uyku bozukluğu
- **Sorulmadan “Evet” sayılır:** «Gündüz uykululuğu» seçildiyse
- **Etkisi:** E_SLEEP_DAY → bilgi: Gündüz uyuklama başladı (+ «Gündüz uykululuğu» kartı)
- **Kaynak alıntısı:** «Gündüz uyuklama başlarsa Gündüz uykululuğu kartına geç» — Eylem kartı «Uyku bozukluğu» (Sonraki adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 14 › sütun D

### `q_fever_suspect` — Ateş şüphesi var mı (ateş hissi veya titreme gibi)?

- **Kontrol listesi etiketi:** «Ateş hissi veya titreme» · simge `thermo`
- **Seçenekler:** Evet · Hayır · Emin değilim
- **İngilizce / English:** Is fever suspected (e.g. feeling feverish or shivering)? · chip: «Feeling feverish or shivering»
- **Ne zaman sorulur:** Halsizlik, Mide bulantısı, Kusma, İştahsızlık, Sırt ağrısı, Kulak ağrısı, Öksürük, Burun tıkanıklığı
- **Etkisi:** ölçüm isteği koşulu: Halsizlik / body_temp; ölçüm isteği koşulu: Mide bulantısı / body_temp; ölçüm isteği koşulu: Kusma / body_temp; ölçüm isteği koşulu: İştahsızlık / body_temp; ölçüm isteği koşulu: Sırt ağrısı / body_temp; ölçüm isteği koşulu: Kulak ağrısı / body_temp; ölçüm isteği koşulu: Öksürük / body_temp; ölçüm isteği koşulu: Burun tıkanıklığı / body_temp
- **Kaynak alıntısı:** «Ateş şüphesinde» — Belirti–ölçüm eşleştirmesi «Öksürük / body_temp» — Astronot_Sagligi_Olcum_Haritasi.xlsx › Belirti–ölçüm eşleştirmesi › satır 44
- **Kaynak alıntısı:** «Ateş hissi veya titreme» — Kişisel ölçüm T02 (kaynaklı bilgi) — Kisisel_Olcumler_Referans_ve_Kurallar.xlsx › Ölçüm bilgileri › satır 23

## D. Bağlam — günlük kayıtlar (hazır seçenekler)

### `c_fluid_low` — Belirti başlamadan önce az sıvı aldın mı?

- **Gösterim:** sonuç ekranındaki «Ek bilgi (isteğe bağlı)» bölümünde; akışı durdurmaz
- **Seçenekler:** Evet · Hayır · Hatırlamıyorum / emin değilim
- **İngilizce / English:** Did you drink little fluid before the symptom started?
- **Ne zaman sorulur:** Baş dönmesi, Aşırı yorgunluk, Kusma, Kabızlık, Baş ağrısı
- **Etkisi:** adım koşulu: «Az sıvı aldıysan ve güvenle yutabiliyorsan küçük yudumlarla su iç.»
- **Kaynak alıntısı:** «Az sıvı aldıysan» — Eylem kartı «Baş dönmesi» (İlk adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 4 › sütun C
- **Kaynak alıntısı:** «az içtiysen sıvı al» — Eylem kartı «Baş ağrısı» (İlk adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 19 › sütun C
- **Kaynak alıntısı:** «Belirti öncesindeki ilgili kayıtlar» — Belirti–ölçüm eşleştirmesi «Baş dönmesi / log_fluid» — Astronot_Sagligi_Olcum_Haritasi.xlsx › Belirti–ölçüm eşleştirmesi › satır 6

### `c_meal_deficit` — Öğün alımında belirgin bir eksik var mı?

- **Gösterim:** sonuç ekranındaki «Ek bilgi (isteğe bağlı)» bölümünde; akışı durdurmaz
- **Seçenekler:** Evet · Hayır · Hatırlamıyorum / emin değilim
- **İngilizce / English:** Is there a clear shortfall in meals eaten?
- **Ne zaman sorulur:** Aşırı yorgunluk, Baş ağrısı
- **Etkisi:** kayıt ve “Neden bu öneriler?” bölümü
- **Kaynak alıntısı:** «belirgin eksik varsa» — Eylem kartı «Aşırı yorgunluk» (İlk adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 11 › sütun C

### `c_last_meal_h` — Son öğün yaklaşık kaç saat önceydi?

- **Gösterim:** sonuç ekranındaki «Ek bilgi (isteğe bağlı)» bölümünde; akışı durdurmaz
- **Seçenekler:** Sayı tuş takımı (saat önce) · Hatırlamıyorum / bilmiyorum
- **İngilizce / English:** About how many hours ago was the last meal?
- **Ne zaman sorulur:** Aşırı yorgunluk, İştahsızlık
- **Etkisi:** kayıt ve “Neden bu öneriler?” bölümü
- **Kaynak alıntısı:** «Son öğün saatini göster» — Belirti–ölçüm eşleştirmesi «İştahsızlık / log_meal» — Astronot_Sagligi_Olcum_Haritasi.xlsx › Belirti–ölçüm eşleştirmesi › satır 32
- **Kaynak alıntısı:** «Son öğün saatini kaydet» — Kişisel ölçüm G01 (uygulama sütunu) — Kisisel_Olcumler_Referans_ve_Kurallar.xlsx › Ölçüm bilgileri › satır 31

### `c_sleep_short` — Son uykun her zamankinden kısa mıydı?

- **Gösterim:** sonuç ekranındaki «Ek bilgi (isteğe bağlı)» bölümünde; akışı durdurmaz
- **Seçenekler:** Evet · Hayır · Hatırlamıyorum / emin değilim
- **İngilizce / English:** Was your last sleep shorter than usual?
- **Ne zaman sorulur:** Odaklanma güçlüğü, Aşırı yorgunluk, Gündüz uykululuğu, Uyku bozukluğu
- **Etkisi:** adım koşulu: «Uykun yetersizse dinlenme arası ver.»
- **Kaynak alıntısı:** «Uykun yetersizse» — Eylem kartı «Odaklanma güçlüğü» (İlk adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 10 › sütun C
- **Kaynak alıntısı:** «Kısa veya dinlendirici olmayan uyku» — Belirti ve ölçüm «Gündüz uykululuğu / Kısa veya dinlendirici olmayan uyku» — Astronot_Sagligi_Belirti_Olcum.xlsx › Belirti ve ölçüm › satır 27

### `c_sleep_restful` — Son uykun dinlendirici miydi?

- **Gösterim:** sonuç ekranındaki «Ek bilgi (isteğe bağlı)» bölümünde; akışı durdurmaz
- **Seçenekler:** Evet · Hayır · Hatırlamıyorum / emin değilim
- **İngilizce / English:** Was your last sleep restful?
- **Ne zaman sorulur:** Odaklanma güçlüğü, Aşırı yorgunluk, Gündüz uykululuğu, Uyku bozukluğu
- **Etkisi:** adım koşulu: «Uykun yetersizse dinlenme arası ver.»
- **Kaynak alıntısı:** «önceki uyku süresini ve kalitesini kontrol et» — Eylem kartı «Odaklanma güçlüğü» (İlk adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 10 › sütun C
- **Kaynak alıntısı:** «Kısa veya dinlendirici olmayan uyku» — Belirti ve ölçüm «Gündüz uykululuğu / Kısa veya dinlendirici olmayan uyku» — Astronot_Sagligi_Belirti_Olcum.xlsx › Belirti ve ölçüm › satır 27

### `c_sleep_hours` — Son uyku süren yaklaşık kaç saatti?

- **Gösterim:** sonuç ekranındaki «Ek bilgi (isteğe bağlı)» bölümünde; akışı durdurmaz
- **Seçenekler:** Sayı tuş takımı (saat) · Hatırlamıyorum / bilmiyorum
- **İngilizce / English:** About how many hours did you last sleep?
- **Ne zaman sorulur:** Odaklanma güçlüğü, Aşırı yorgunluk, Gündüz uykululuğu, Uyku bozukluğu
- **Etkisi:** kayıt ve “Neden bu öneriler?” bölümü
- **Kaynak alıntısı:** «Uyku süresini ve kişinin bildirdiği kaliteyi göster» — Belirti–ölçüm eşleştirmesi «Gündüz uykululuğu / log_sleep» — Astronot_Sagligi_Olcum_Haritasi.xlsx › Belirti–ölçüm eşleştirmesi › satır 23

### `c_vomit_count` — Kaç kez kusma oldu?

- **Gösterim:** sonuç ekranındaki «Ek bilgi (isteğe bağlı)» bölümünde; akışı durdurmaz
- **Seçenekler:** Sayı tuş takımı (kez) · Hatırlamıyorum / bilmiyorum
- **İngilizce / English:** How many times has vomiting occurred?
- **Ne zaman sorulur:** Kusma
- **Etkisi:** kayıt ve “Neden bu öneriler?” bölümü
- **Kaynak alıntısı:** «Kusma sayısını» — Eylem kartı «Kusma» (İlk adım) — Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx › Belirti kartları › satır 16 › sütun C

