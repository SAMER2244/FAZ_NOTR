/* OTOMATİK ÜRETİLDİ: tools/extract.py — elle düzenlemeyin. */
(function (g) { g.CM_REFERENCE = {
 "version": "ref-2026-11-15.1",
 "files": {
  "Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx": {
   "sha256": "7f6ce9e6ac322c51eff2939fe4b81d7d5e72034edd8798327ca8319c1d3f70e0"
  },
  "Astronot_Sagligi_Olcum_Haritasi.xlsx": {
   "sha256": "d3004c9ea67d167e0b011d5cd990a863644e1f3f7c1ab9429eb00484ac9a2e9c"
  },
  "Astronot_Sagligi_Belirti_Olcum.xlsx": {
   "sha256": "23faa21bbf46d475a7805ed3e8c5697c5889b55622869eee2d3247825ea62c49"
  },
  "Kisisel_Olcumler_Referans_ve_Kurallar.xlsx": {
   "sha256": "97a22308ffffc112d5da74fd31e8dfc4bc0688dcbacae233a1fb89e41ecb5cb8"
  },
  "Kabin_Nem_ve_Sicaklik.xlsx": {
   "sha256": "e36784956e9a1eb308e6ea9b7befee2a30354b818b01b0fc00345d72b35b0110"
  },
  "Kabin_Olcumleri_ve_Simulasyon.md": {
   "sha256": "a25b352e82eb3bd05654407e68da0df2dccdb2b7e96040ea17b0f88cb2aa39a8"
  }
 },
 "groups": [
  {
   "id": "bas_donmesi_ve_denge",
   "name": "Baş Dönmesi ve Denge"
  },
  {
   "id": "bilinc_ve_odaklanma",
   "name": "Bilinç ve Odaklanma"
  },
  {
   "id": "yorgunluk_ve_uyku",
   "name": "Yorgunluk ve Uyku"
  },
  {
   "id": "sindirim",
   "name": "Sindirim"
  },
  {
   "id": "agri",
   "name": "Ağrı"
  },
  {
   "id": "solunum_ve_gogus",
   "name": "Solunum ve Göğüs"
  },
  {
   "id": "gorme_ve_burun",
   "name": "Görme ve Burun"
  },
  {
   "id": "idrar",
   "name": "İdrar"
  }
 ],
 "symptoms": [
  {
   "id": "bas_donmesi",
   "name": "Baş dönmesi",
   "group": "bas_donmesi_ve_denge",
   "card": {
    "first": {
     "text": "İşi durdur, güvenli bir tutamağa tutun ve bir ekip arkadaşını yanına çağır. Durum stabilse tansiyonu veya parmak ucu glukozunu kaydet. Az sıvı aldıysan ve güvenle yutabiliyorsan küçük yudumlarla su iç.",
     "src": {
      "file": "Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx",
      "sheet": "Belirti kartları",
      "row": 4,
      "col": "C"
     }
    },
    "next": {
     "text": "Baş dönmesi sürerken riskli işe dönme. Ani denge kaybı, konuşma bozukluğu veya göğüs ağrısı eklenirse ilgili kartın acil adımına geç.",
     "src": {
      "file": "Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx",
      "sheet": "Belirti kartları",
      "row": 4,
      "col": "D"
     }
    },
    "sourceUrls": [
     "https://www.nhs.uk/symptoms/dizziness/",
     "https://www.nhs.uk/conditions/dehydration/",
     "https://www.cdc.gov/stroke/signs-symptoms/",
     "https://www.nhs.uk/symptoms/chest-pain/"
    ]
   },
   "links": [
    {
     "id": "lnk_bas_donmesi_4",
     "measures": [
      "bp"
     ],
     "dataSource": "İstek üzerine manuel ölçüm",
     "where": "İlgili belirti kartı",
     "when": "Güvenli konuma geçtikten sonra, belirti sürerken mümkünse.",
     "role": "Takip",
     "cardEffect": "Manşon ölçümünü ve saatini göster. Aralıklı ölçüm kısa süreli düşüşü kaçırabilir.",
     "src": {
      "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
      "sheet": "Belirti–ölçüm eşleştirmesi",
      "row": 4
     }
    },
    {
     "id": "lnk_bas_donmesi_5",
     "measures": [
      "glucose"
     ],
     "dataSource": "İstek üzerine manuel ölçüm",
     "where": "İlgili belirti kartı",
     "when": "Durum stabilse ve düşük glukoz olasılığı değerlendirilirken.",
     "role": "Koşullu adım",
     "cardEffect": "Değer ve saat kaydedilir. Ortak düşük glukoz kuralı sağlanırsa ek adım açılır.",
     "src": {
      "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
      "sheet": "Belirti–ölçüm eşleştirmesi",
      "row": 5
     }
    },
    {
     "id": "lnk_bas_donmesi_6",
     "measures": [
      "log_fluid"
     ],
     "dataSource": "Mürettebatın öz bildirimi",
     "where": "Günlük → belirti kartı",
     "when": "Belirti öncesindeki ilgili kayıtlar, varsa.",
     "role": "Bağlam",
     "cardEffect": "Bildirilen miktarı ve saati göster. İçilen miktar tek başına sıvı kaybını ölçmez.",
     "src": {
      "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
      "sheet": "Belirti–ölçüm eşleştirmesi",
      "row": 6
     }
    }
   ],
   "factors": [
    {
     "id": "fac_bas_donmesi_5",
     "cause": "Düşük tansiyon",
     "measures": [
      "bp"
     ],
     "role": "Etkenin ölçümü",
     "interpretation": "Baş dönmesi sırasında veya hemen sonrasında alınan manşon ölçümü, tansiyon düşüşünün belirtiyle zaman ilişkisini gösterir. Tek ölçüm ortostatik mekanizmayı belirlemez.",
     "evidence": "Yeryüzü tıbbı",
     "note": "NHS: Baş dönmesi düşük tansiyonla birlikte görülebilir.",
     "src": {
      "file": "Astronot_Sagligi_Belirti_Olcum.xlsx",
      "sheet": "Belirti ve ölçüm",
      "row": 5
     }
    },
    {
     "id": "fac_bas_donmesi_6",
     "cause": "Düşük kan şekeri",
     "measures": [
      "glucose",
      "log_meal"
     ],
     "role": "Etkenin ölçümü + bağlam",
     "interpretation": "Belirti anındaki glukoz düşüklüğü değerlendirilir. Son öğün saati ölçümü yorumlamaya yardımcı olur.",
     "evidence": "Yeryüzü tıbbı",
     "note": "NHS: Baş dönmesi düşük kan şekeri belirtisi olabilir. Kaynak özellikle diyabet tedavisi bağlamındadır.",
     "src": {
      "file": "Astronot_Sagligi_Belirti_Olcum.xlsx",
      "sheet": "Belirti ve ölçüm",
      "row": 6
     }
    },
    {
     "id": "fac_bas_donmesi_7",
     "cause": "Sıvı eksikliği",
     "measures": [
      "log_fluid"
     ],
     "role": "Dolaylı gösterge",
     "interpretation": "Önceki sıvı alımının düşük olması yetersiz alım olasılığını destekler. İçilen miktar, toplam sıvı kaybını veya hidrasyonu ölçmez.",
     "evidence": "Yeryüzü tıbbı",
     "note": "NHS: Sıvı eksikliğinde baş dönmesi görülebilir.",
     "src": {
      "file": "Astronot_Sagligi_Belirti_Olcum.xlsx",
      "sheet": "Belirti ve ölçüm",
      "row": 7
     }
    },
    {
     "id": "fac_bas_donmesi_8",
     "cause": "Yüksek CO₂ maruziyeti",
     "measures": [
      "cabin_ppco2"
     ],
     "role": "Çevresel maruziyet",
     "interpretation": "Ağır maruziyet olasılığını değerlendirmek için belirti öncesindeki ve sırasındaki kabin kayıtları incelenir. Kabin ppCO₂ değeri kandaki CO₂ düzeyini ölçmez.",
     "evidence": "Yeryüzü iş sağlığı",
     "note": "NIOSH: CO₂ maruziyetinin olası belirtileri arasında baş dönmesi yer alır.",
     "src": {
      "file": "Astronot_Sagligi_Belirti_Olcum.xlsx",
      "sheet": "Belirti ve ölçüm",
      "row": 8
     }
    }
   ]
  },
  {
   "id": "denge_kaybi",
   "name": "Denge kaybı",
   "group": "bas_donmesi_ve_denge",
   "card": {
    "first": {
     "text": "Hareketi durdur ve tutun. Ekip arkadaşı kişinin sabit kalmasına yardım etsin. Yeni ve ani denge kaybında başlangıç saatini kaydet, konuşmayı, yüz simetrisini ve iki kolun hareketini kontrol et.",
     "src": {
      "file": "Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx",
      "sheet": "Belirti kartları",
      "row": 5,
      "col": "C"
     }
    },
    "next": {
     "text": "Ani denge kaybında Bilinç bulanıklığı kartındaki nörolojik acil adımı uygula. Belirti geçse bile olayı acil olarak ele al.",
     "src": {
      "file": "Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx",
      "sheet": "Belirti kartları",
      "row": 5,
      "col": "D"
     }
    },
    "sourceUrls": [
     "https://www.nasa.gov/reference/4-0-human-performance/",
     "https://www.cdc.gov/stroke/signs-symptoms/"
    ]
   },
   "links": [
    {
     "id": "lnk_denge_kaybi_7",
     "measures": [
      "spo2"
     ],
     "dataSource": "Kişisel ölçüm · cihaz veya manuel giriş",
     "where": "İlgili belirti kartı",
     "when": "Müdahaleyi geciktirmeden, hazır ve güncelse.",
     "role": "Takip",
     "cardEffect": "Satürasyon ve saat gösterilir. Yeni ve ani denge kaybında acil adım ilk sırada kalır.",
     "src": {
      "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
      "sheet": "Belirti–ölçüm eşleştirmesi",
      "row": 7
     }
    },
    {
     "id": "lnk_denge_kaybi_8",
     "measures": [
      "cabin_ppo2"
     ],
     "dataSource": "Kabin telemetrisi",
     "where": "Kabin arayüzü → belirti kartı",
     "when": "Belirti başlangıcı çevresindeki güvenilir ölçümler, düşüş varsa.",
     "role": "Çevresel bağlam",
     "cardEffect": "Kabin oksijen eğilimini göster. Ani denge kaybını kabin okumasına bağlayarak önceliği düşürme.",
     "src": {
      "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
      "sheet": "Belirti–ölçüm eşleştirmesi",
      "row": 8
     }
    }
   ],
   "factors": [
    {
     "id": "fac_denge_kaybi_9",
     "cause": "Belirgin düşük oksijen maruziyeti",
     "measures": [
      "cabin_ppo2",
      "spo2"
     ],
     "role": "Çevresel maruziyet + fizyolojik gösterge",
     "interpretation": "Yeni denge kaybında düşük kabin ppO₂ ve eşzamanlı SpO₂ düşüşü, oksijenlenmenin etkilenip etkilenmediğini değerlendirmeye yardım eder. Bu veriler denge kaybının nedenini saptamaz.",
     "evidence": "Yeryüzü tıbbı · dolaylı",
     "note": "CDC: Şiddetli irtifa maruziyetine bağlı beyin ödeminde ataksi görülür. Kabine aktarım dolaylıdır.",
     "src": {
      "file": "Astronot_Sagligi_Belirti_Olcum.xlsx",
      "sheet": "Belirti ve ölçüm",
      "row": 9
     }
    }
   ]
  },
  {
   "id": "yonunu_sasirma",
   "name": "Yönünü şaşırma",
   "group": "bas_donmesi_ve_denge",
   "card": {
    "first": {
     "text": "Hareketi durdur ve tutun. Ekip arkadaşı kişinin araç içindeki konumunu ve gideceği yönü tarif etsin.",
     "src": {
      "file": "Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx",
      "sheet": "Belirti kartları",
      "row": 6,
      "col": "C"
     }
    },
    "next": {
     "text": "Kişi nerede olduğunu, zamanı veya yanındakileri karıştırıyorsa Bilinç bulanıklığı kartına geç. Mekânsal yönelim düzelene kadar tek başına ilerleme.",
     "src": {
      "file": "Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx",
      "sheet": "Belirti kartları",
      "row": 6,
      "col": "D"
     }
    },
    "sourceUrls": [
     "https://www.nasa.gov/reference/4-0-human-performance/",
     "https://www.nhs.uk/symptoms/confusion/"
    ]
   },
   "links": [
    {
     "id": "lnk_yonunu_sasirma_9",
     "measures": [],
     "dataSource": "—",
     "where": "İlgili belirti kartı",
     "when": "Mekânsal yönelim sorunu için.",
     "role": "Ölçüm gerekmiyor",
     "cardEffect": "İşi durdurma ve ekip arkadaşının yönlendirmesi gösterilir. Kişi, yer veya zaman karışıklığında Bilinç bulanıklığı kartını aç.",
     "src": {
      "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
      "sheet": "Belirti–ölçüm eşleştirmesi",
      "row": 9
     }
    }
   ],
   "factors": [
    {
     "id": "fac_yonunu_sasirma_10",
     "cause": "—",
     "measures": [],
     "role": "Uygun ölçüm yok",
     "interpretation": "Nedeni değerlendirmeye yardımcı olan mevcut bir ölçüm yok.",
     "evidence": "Uzay görevi",
     "note": "NASA: Yerçekimi geçişlerinde mekânsal yönelim bozulabilir. Bu satır mekânsal yönelimi ifade eder. Kişi, yer veya zaman konusunda kafa karışıklığı için “Bilinç bulanıklığı” satırlarına bakın.",
     "src": {
      "file": "Astronot_Sagligi_Belirti_Olcum.xlsx",
      "sheet": "Belirti ve ölçüm",
      "row": 10
     }
    }
   ]
  },
  {
   "id": "bayilacak_gibi_olma",
   "name": "Bayılacak gibi olma",
   "group": "bilinc_ve_odaklanma",
   "card": {
    "first": {
     "text": "İşi durdur, güvenli bir yerde kendini sabitle ve bir ekip arkadaşını yanına çağır. Ekip arkadaşı yanıtı ve solunumu izlesin. Kişi stabilse varsa nabız ve tansiyonu kaydet.",
     "src": {
      "file": "Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx",
      "sheet": "Belirti kartları",
      "row": 7,
      "col": "C"
     }
    },
    "next": {
     "text": "Yanıt kaybolursa Bayılma kartına geç. Göğüs ağrısı, nefes darlığı veya çarpıntı eşlik ederse ölçüm beklemeden ilgili acil adımı başlat.",
     "src": {
      "file": "Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx",
      "sheet": "Belirti kartları",
      "row": 7,
      "col": "D"
     }
    },
    "sourceUrls": [
     "https://www.nhs.uk/symptoms/fainting/",
     "https://www.nhs.uk/symptoms/heart-palpitations/",
     "https://www.nhs.uk/symptoms/chest-pain/"
    ]
   },
   "links": [
    {
     "id": "lnk_bayilacak_gibi_olma_10",
     "measures": [
      "bp"
     ],
     "dataSource": "İstek üzerine manuel ölçüm",
     "where": "İlgili belirti kartı",
     "when": "Güvenli konuma geçtikten sonra, kişi stabilse.",
     "role": "Takip",
     "cardEffect": "Ölçüm ve saati izlem için eklenir. Düşüşü tek ölçümle dışlama.",
     "src": {
      "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
      "sheet": "Belirti–ölçüm eşleştirmesi",
      "row": 10
     }
    },
    {
     "id": "lnk_bayilacak_gibi_olma_11",
     "measures": [
      "pulse"
     ],
     "dataSource": "Kişisel ölçüm · cihaz veya manuel giriş",
     "where": "İlgili belirti kartı",
     "when": "Belirti sırasında, güvenlik adımlarını geciktirmeden.",
     "role": "Takip",
     "cardEffect": "Nabız ve saat eklenir. Göğüs ağrısı, nefes darlığı veya çarpıntı varsa ilgili acil adım öne alınır.",
     "src": {
      "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
      "sheet": "Belirti–ölçüm eşleştirmesi",
      "row": 11
     }
    }
   ],
   "factors": [
    {
     "id": "fac_bayilacak_gibi_olma_11",
     "cause": "Düşük tansiyon",
     "measures": [
      "bp"
     ],
     "role": "Etkenin ölçümü",
     "interpretation": "Belirtiye yakın ölçüm, geçici tansiyon düşüklüğünün eşlik edip etmediğini gösterir. Aralıklı ölçüm kısa süreli düşüşü kaçırabilir.",
     "evidence": "Yeryüzü tıbbı",
     "note": "NHS: Düşük tansiyon baş dönmesi ve bayılmayla ilişkilidir.",
     "src": {
      "file": "Astronot_Sagligi_Belirti_Olcum.xlsx",
      "sheet": "Belirti ve ölçüm",
      "row": 11
     }
    },
    {
     "id": "fac_bayilacak_gibi_olma_12",
     "cause": "Kalp hızında belirgin sapma",
     "measures": [
      "pulse"
     ],
     "role": "Özgül olmayan gösterge",
     "interpretation": "Belirtiyle eşzamanlı çok hızlı veya yavaş nabız, hız değişimini belgeler. Nabız sayısı ritmin türünü veya yakınmanın nedenini belirlemez.",
     "evidence": "Yeryüzü tıbbı",
     "note": "NHS: Ritim bozukluğunda bayılacak gibi hissetme görülebilir.",
     "src": {
      "file": "Astronot_Sagligi_Belirti_Olcum.xlsx",
      "sheet": "Belirti ve ölçüm",
      "row": 12
     }
    }
   ]
  },
  {
   "id": "bayilma",
   "name": "Bayılma",
   "group": "bilinc_ve_odaklanma",
   "card": {
    "first": {
     "text": "Ekip arkadaşı ortam güvenliyse kişinin yanıtını ve normal soluyup solumadığını kontrol etsin, yakındaki ekipten yardım istesin. Yanıt yoksa ve normal solunum yoksa ya da yalnızca düzensiz iç çekmeler varsa eğitimli kişi resüsitasyona başlasın. Varsa ikinci kişi defibrilatörü getirsin.",
     "src": {
      "file": "Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx",
      "sheet": "Belirti kartları",
      "row": 8,
      "col": "C"
     }
    },
    "next": {
     "text": "Normal soluyorsa yanında kal, hava yolunu ve solunumu izle. Güvenle yutamayana ağızdan bir şey verme. Tansiyon veya SpO₂ ölçümü için resüsitasyonu geciktirme. Mikro yerçekiminde kompresyon, sabitleme ve defibrilatör kullanımı eğitim ve uygun donanım gerektirir.",
     "src": {
      "file": "Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx",
      "sheet": "Belirti kartları",
      "row": 8,
      "col": "D"
     }
    },
    "sourceUrls": [
     "https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/adult-basic-life-support/",
     "https://www.redcross.org.uk/first-aid/learn-first-aid/unresponsive-and-breathing",
     "https://www.erc.edu/media/wwufbysp/gl2025-06-spec-circ-e.pdf",
     "https://www.nhs.uk/conditions/low-blood-sugar-hypoglycaemia/"
    ]
   },
   "links": [
    {
     "id": "lnk_bayilma_12",
     "measures": [
      "bp"
     ],
     "dataSource": "İstek üzerine manuel ölçüm",
     "where": "İlgili belirti kartı",
     "when": "Yalnızca kişi toparlandıktan sonra ve ölçüm güvenliyse.",
     "role": "Takip",
     "cardEffect": "Olay sonrası değer ve saat gösterilir. İlk karar yanıt ve normal solunuma dayanır.",
     "src": {
      "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
      "sheet": "Belirti–ölçüm eşleştirmesi",
      "row": 12
     }
    },
    {
     "id": "lnk_bayilma_13",
     "measures": [
      "glucose"
     ],
     "dataSource": "İstek üzerine manuel ölçüm",
     "where": "İlgili belirti kartı",
     "when": "Ekip arkadaşı, yalnızca yanıt ve solunum değerlendirmesini veya müdahaleyi geciktirmiyorsa.",
     "role": "Takip",
     "cardEffect": "Değeri kaydet. Güvenli yutma yoksa ağızdan glukoz adımı gösterilmez.",
     "src": {
      "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
      "sheet": "Belirti–ölçüm eşleştirmesi",
      "row": 13
     }
    }
   ],
   "factors": [
    {
     "id": "fac_bayilma_13",
     "cause": "Geçici tansiyon düşüşü",
     "measures": [
      "bp"
     ],
     "role": "Etkenin ölçümü",
     "interpretation": "Olaya yakın manşon ölçümü eşlik eden düşüklüğü değerlendirmeye yardım eder. Olay sonrasındaki normal değer geçici düşüşü dışlamaz.",
     "evidence": "Yeryüzü tıbbı",
     "note": "NHS: Özellikle hızlı ayağa kalkmayla ilişkili tansiyon düşüklüğü bayılmaya yol açabilir. Bu ilişki yeryüzü koşullarına aittir.",
     "src": {
      "file": "Astronot_Sagligi_Belirti_Olcum.xlsx",
      "sheet": "Belirti ve ölçüm",
      "row": 13
     }
    },
    {
     "id": "fac_bayilma_14",
     "cause": "Ciddi glukoz düşüklüğüne bağlı bilinç kaybı",
     "measures": [
      "glucose"
     ],
     "role": "Etkenin ölçümü",
     "interpretation": "Olayla eşzamanlı veya olaya en yakın ölçüm, glukoz düşüklüğünün eşlik edip etmediğini değerlendirmeye yardım eder.",
     "evidence": "Yeryüzü tıbbı",
     "note": "NIDDK: Ağır hipoglisemi bilinç kaybına neden olabilir. Bu durum, kısa süreli senkopla aynı mekanizma olarak yorumlanmaz.",
     "src": {
      "file": "Astronot_Sagligi_Belirti_Olcum.xlsx",
      "sheet": "Belirti ve ölçüm",
      "row": 14
     }
    },
    {
     "id": "fac_bayilma_15",
     "cause": "Yetersiz sıvı alımı",
     "measures": [
      "log_fluid"
     ],
     "role": "Dolaylı gösterge",
     "interpretation": "Olay öncesinde düşük içecek tüketimi yetersiz alımı düşündürür. Sıvı dengesi veya olay anındaki dolaşım hakkında tek başına yeterli bilgi vermez.",
     "evidence": "Yeryüzü tıbbı",
     "note": "NHS: Yetersiz içme bayılmaya katkıda bulunabilir.",
     "src": {
      "file": "Astronot_Sagligi_Belirti_Olcum.xlsx",
      "sheet": "Belirti ve ölçüm",
      "row": 15
     }
    }
   ]
  },
  {
   "id": "bilinc_bulanikligi",
   "name": "Bilinç bulanıklığı",
   "group": "bilinc_ve_odaklanma",
   "card": {
    "first": {
     "text": "Ekip arkadaşı kişinin yanında kalsın ve solunumu izlesin. Ani başladıysa başlangıç saatini veya en son normal görüldüğü saati kaydetsin. Konuşmayı, yüz simetrisini ve iki kolun hareketini kontrol etsin.",
     "src": {
      "file": "Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx",
      "sheet": "Belirti kartları",
      "row": 9,
      "col": "C"
     }
    },
    "next": {
     "text": "Güvenli yutma yoksa ağızdan bir şey verme. Glukozu ilk adımları geciktirmiyorsa ölç. Kişi yanıtsız kalırsa Bayılma kartına geç; solunum durumuna göre ilerle. Ani belirtiler geçse bile olayı acil olarak ele al.",
     "src": {
      "file": "Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx",
      "sheet": "Belirti kartları",
      "row": 9,
      "col": "D"
     }
    },
    "sourceUrls": [
     "https://www.nhs.uk/symptoms/confusion/",
     "https://www.cdc.gov/stroke/signs-symptoms/",
     "https://cpr.heart.org/en/resuscitation-science/2024-first-aid-guidelines",
     "https://www.nhs.uk/conditions/low-blood-sugar-hypoglycaemia/",
     "https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/adult-basic-life-support/"
    ]
   },
   "links": [
    {
     "id": "lnk_bilinc_bulanikligi_14",
     "measures": [
      "glucose"
     ],
     "dataSource": "İstek üzerine manuel ölçüm",
     "where": "İlgili belirti kartı",
     "when": "Ekip arkadaşı, ani belirtiye yönelik ilk işlemler başladıktan sonra, gecikmeye yol açmıyorsa.",
     "role": "Koşullu adım",
     "cardEffect": "Düşük sonuç ayrı gösterilir. Ağızdan glukoz adımı yalnızca ortak kuralın tüm koşulları sağlanırsa açılır.",
     "src": {
      "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
      "sheet": "Belirti–ölçüm eşleştirmesi",
      "row": 14
     }
    }
   ],
   "factors": [
    {
     "id": "fac_bilinc_bulanikligi_16",
     "cause": "Düşük kan şekeri",
     "measures": [
      "glucose"
     ],
     "role": "Etkenin ölçümü",
     "interpretation": "Belirtiye yakın parmak ucu ölçümünde glukoz düşüklüğü araştırılır.",
     "evidence": "Yeryüzü tıbbı",
     "note": "NHS: Özellikle diyabetli kişilerde düşük kan şekeri ani kafa karışıklığına yol açabilir.",
     "src": {
      "file": "Astronot_Sagligi_Belirti_Olcum.xlsx",
      "sheet": "Belirti ve ölçüm",
      "row": 16
     }
    },
    {
     "id": "fac_bilinc_bulanikligi_17",
     "cause": "Belirgin düşük oksijen maruziyeti",
     "measures": [
      "cabin_ppo2",
      "spo2"
     ],
     "role": "Çevresel maruziyet + fizyolojik gösterge",
     "interpretation": "Kabin ppO₂ düşüşü ve eşzamanlı SpO₂ düşüşü, çevresel maruziyetle oksijenlenme arasındaki zaman ilişkisini değerlendirmeye yardım eder.",
     "evidence": "Yeryüzü tıbbı · dolaylı",
     "note": "CDC: Şiddetli irtifa maruziyetine bağlı beyin ödeminde kafa karışıklığı görülebilir. Kabine aktarım dolaylıdır.",
     "src": {
      "file": "Astronot_Sagligi_Belirti_Olcum.xlsx",
      "sheet": "Belirti ve ölçüm",
      "row": 17
     }
    },
    {
     "id": "fac_bilinc_bulanikligi_18",
     "cause": "Ateşli enfeksiyon, örneğin zatürre",
     "measures": [
      "body_temp"
     ],
     "role": "Özgül olmayan gösterge",
     "interpretation": "Sıcaklık ölçümü, bilinç değişikliğine ateşin eşlik edip etmediğini gösterir. Ateşin kaynağını belirlemez.",
     "evidence": "Yeryüzü tıbbı",
     "note": "CDC: Zatürrede ateş ve bilinç bulanıklığı görülebilir.",
     "src": {
      "file": "Astronot_Sagligi_Belirti_Olcum.xlsx",
      "sheet": "Belirti ve ölçüm",
      "row": 18
     }
    }
   ]
  },
  {
   "id": "odaklanma_guclugu",
   "name": "Odaklanma güçlüğü",
   "group": "bilinc_ve_odaklanma",
   "card": {
    "first": {
     "text": "Kritik işi ekip arkadaşına devret. Uyanıksan ve yönelimin normalse önceki uyku süresini ve kalitesini kontrol et. Uykun yetersizse dinlenme arası ver.",
     "src": {
      "file": "Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx",
      "sheet": "Belirti kartları",
      "row": 10,
      "col": "C"
     }
    },
    "next": {
     "text": "Odaklanma düzelmeden kritik işe dönme. Ani kafa karışıklığı, konuşma veya görme değişikliğinde Bilinç bulanıklığı kartına geç.",
     "src": {
      "file": "Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx",
      "sheet": "Belirti kartları",
      "row": 10,
      "col": "D"
     }
    },
    "sourceUrls": [
     "https://www.nhlbi.nih.gov/health/sleep-deprivation/health-effects",
     "https://www.nasa.gov/directorates/esdmd/hhp/risk-of-performance-decrements-and-adverse-health-outcomes-resulting-from-sleep-loss-circadian-desynchronization-and-work-overload/",
     "https://www.cdc.gov/stroke/signs-symptoms/"
    ]
   },
   "links": [
    {
     "id": "lnk_odaklanma_guclugu_15",
     "measures": [
      "log_sleep"
     ],
     "dataSource": "Mürettebatın öz bildirimi",
     "where": "Günlük → belirti kartı",
     "when": "Önceki geceye ait kayıt, varsa.",
     "role": "Bağlam",
     "cardEffect": "Uyku kaydını dinlenme adımının yanında göster. Ani kafa karışıklığında ilgili acil kart öne çıkar.",
     "src": {
      "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
      "sheet": "Belirti–ölçüm eşleştirmesi",
      "row": 15
     }
    }
   ],
   "factors": [
    {
     "id": "fac_odaklanma_guclugu_19",
     "cause": "Yetersiz veya kalitesiz uyku",
     "measures": [
      "log_sleep"
     ],
     "role": "Öz bildirim",
     "interpretation": "Önceki gecelerin bildirilen uyku süresi ve kalitesi, uyku eksikliğinin odaklanma güçlüğünden önce gelip gelmediğini değerlendirmeye yardım eder.",
     "evidence": "Yeryüzü tıbbı",
     "note": "NHLBI: Uyku eksikliğinde odaklanma ve tepki verme zorlaşabilir.",
     "src": {
      "file": "Astronot_Sagligi_Belirti_Olcum.xlsx",
      "sheet": "Belirti ve ölçüm",
      "row": 19
     }
    }
   ]
  },
  {
   "id": "asiri_yorgunluk",
   "name": "Aşırı yorgunluk",
   "group": "yorgunluk_ve_uyku",
   "card": {
    "first": {
     "text": "Güvenli çalışmanı engelliyorsa işi devret. Son uykunu, öğününü ve sıvı alımını gözden geçir. Dinlen ve belirgin eksik varsa güvenle yutabildiğin sürece sıvı veya öğün alımını düzelt.",
     "src": {
      "file": "Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx",
      "sheet": "Belirti kartları",
      "row": 11,
      "col": "C"
     }
    },
    "next": {
     "text": "Düzelene kadar kritik işe dönme. Kişi zor uyanıyorsa ekip arkadaşı yanıtını ve solunumunu kontrol etsin ve Bayılma kartına geçsin.",
     "src": {
      "file": "Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx",
      "sheet": "Belirti kartları",
      "row": 11,
      "col": "D"
     }
    },
    "sourceUrls": [
     "https://www.nhs.uk/symptoms/tiredness-and-fatigue/",
     "https://www.nhs.uk/conditions/dehydration/",
     "https://www.nasa.gov/directorates/esdmd/hhp/risk-of-performance-decrements-and-adverse-health-outcomes-resulting-from-sleep-loss-circadian-desynchronization-and-work-overload/",
     "https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/adult-basic-life-support/"
    ]
   },
   "links": [
    {
     "id": "lnk_asiri_yorgunluk_16",
     "measures": [
      "log_sleep"
     ],
     "dataSource": "Mürettebatın öz bildirimi",
     "where": "Günlük → belirti kartı",
     "when": "Önceki gecenin kaydı.",
     "role": "Bağlam",
     "cardEffect": "Kaydı ve tarihini dinlenme ve görev devri adımının yanında göster.",
     "src": {
      "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
      "sheet": "Belirti–ölçüm eşleştirmesi",
      "row": 16
     }
    },
    {
     "id": "lnk_asiri_yorgunluk_17",
     "measures": [
      "log_fluid"
     ],
     "dataSource": "Mürettebatın öz bildirimi",
     "where": "Günlük → belirti kartı",
     "when": "Belirti öncesindeki ilgili kayıtlar, varsa.",
     "role": "Bağlam",
     "cardEffect": "Bildirilen sıvı miktarını göster. Kayıt yoksa tüketimi sıfır varsayma.",
     "src": {
      "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
      "sheet": "Belirti–ölçüm eşleştirmesi",
      "row": 17
     }
    },
    {
     "id": "lnk_asiri_yorgunluk_18",
     "measures": [
      "glucose"
     ],
     "dataSource": "İstek üzerine manuel ölçüm",
     "where": "İlgili belirti kartı",
     "when": "Durum stabilse ve düşük glukoz olasılığı değerlendirilirken.",
     "role": "Koşullu adım",
     "cardEffect": "Değer ve saat gösterilir. Ortak düşük glukoz kuralı sağlanırsa ek adım açılır.",
     "src": {
      "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
      "sheet": "Belirti–ölçüm eşleştirmesi",
      "row": 18
     }
    },
    {
     "id": "lnk_asiri_yorgunluk_19",
     "measures": [
      "log_meal"
     ],
     "dataSource": "Mürettebatın öz bildirimi",
     "where": "Günlük → belirti kartı",
     "when": "Glukoz ölçümü varsa, ölçümden önceki son kayıt.",
     "role": "Bağlam",
     "cardEffect": "Ölçümle birlikte öğün saatini göster. Öğün saatinden glukoz düşüklüğü çıkarma.",
     "src": {
      "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
      "sheet": "Belirti–ölçüm eşleştirmesi",
      "row": 19
     }
    }
   ],
   "factors": [
    {
     "id": "fac_asiri_yorgunluk_20",
     "cause": "Yetersiz veya kalitesiz uyku",
     "measures": [
      "log_sleep"
     ],
     "role": "Öz bildirim",
     "interpretation": "Önceki gecelerin bildirimleri, kısa veya dinlendirici olmayan uykunun yorgunluktan önce gelip gelmediğini gösterir.",
     "evidence": "Yeryüzü tıbbı + Uzay görevi",
     "note": "NHLBI: Uyku eksikliği gündüz yoğun yorgunluğa yol açabilir. NASA da görevlerde uyku eksikliği ve yorgunluk arasındaki ilişkiyi açıklar.",
     "src": {
      "file": "Astronot_Sagligi_Belirti_Olcum.xlsx",
      "sheet": "Belirti ve ölçüm",
      "row": 20
     }
    },
    {
     "id": "fac_asiri_yorgunluk_21",
     "cause": "Sıvı eksikliği",
     "measures": [
      "log_fluid"
     ],
     "role": "Dolaylı gösterge",
     "interpretation": "Düşük sıvı tüketimi yetersiz alımı destekler. İçilen miktar tek başına hidrasyonu belirlemez.",
     "evidence": "Yeryüzü tıbbı",
     "note": "NHS: Olağan dışı yorgunluk sıvı eksikliğiyle birlikte görülebilir.",
     "src": {
      "file": "Astronot_Sagligi_Belirti_Olcum.xlsx",
      "sheet": "Belirti ve ölçüm",
      "row": 21
     }
    },
    {
     "id": "fac_asiri_yorgunluk_22",
     "cause": "Düşük kan şekeri",
     "measures": [
      "glucose",
      "log_meal"
     ],
     "role": "Etkenin ölçümü + bağlam",
     "interpretation": "Belirti sırasında glukoz düşüklüğü değerlendirilir. Öğün saati ölçümü yorumlamaya yardımcı olur.",
     "evidence": "Yeryüzü tıbbı",
     "note": "NIDDK: Hipoglisemi yorgunluğa yol açabilir. Yorgunluğun şiddeti tek başına hipoglisemi için ayırt edici değildir.",
     "src": {
      "file": "Astronot_Sagligi_Belirti_Olcum.xlsx",
      "sheet": "Belirti ve ölçüm",
      "row": 22
     }
    },
    {
     "id": "fac_asiri_yorgunluk_23",
     "cause": "Yüksek CO₂ maruziyeti",
     "measures": [
      "cabin_ppco2"
     ],
     "role": "Çevresel maruziyet",
     "interpretation": "Kabin kayıtları yorgunluğun başlangıcı ve sürdüğü dönemle karşılaştırılır. Ölçüm kabin havasına aittir.",
     "evidence": "Uzay görevi",
     "note": "NASA: Geçmiş görevlerde yüksek CO₂ ile birlikte yorgunluk bildirildi. Özellikle aşırı yorgunluk için kanıt sınırlıdır.",
     "src": {
      "file": "Astronot_Sagligi_Belirti_Olcum.xlsx",
      "sheet": "Belirti ve ölçüm",
      "row": 23
     }
    }
   ]
  },
  {
   "id": "halsizlik",
   "name": "Halsizlik",
   "group": "yorgunluk_ve_uyku",
   "card": {
    "first": {
     "text": "İşi durdur ve dinlen. Durum stabilse eşlik eden belirtiye göre sıcaklığı, tansiyonu veya parmak ucu glukozunu kaydet.",
     "src": {
      "file": "Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx",
      "sheet": "Belirti kartları",
      "row": 12,
      "col": "C"
     }
    },
    "next": {
     "text": "Düşük glukoz ölçüldüyse Düşük glukoz adımına geç. Ani tek taraflı güçsüzlük varsa ölçüm beklemeden Bilinç bulanıklığı kartındaki nörolojik acil adımı uygula.",
     "src": {
      "file": "Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx",
      "sheet": "Belirti kartları",
      "row": 12,
      "col": "D"
     }
    },
    "sourceUrls": [
     "https://www.nhs.uk/conditions/low-blood-pressure-hypotension/",
     "https://www.nhs.uk/conditions/low-blood-sugar-hypoglycaemia/",
     "https://www.cdc.gov/stroke/signs-symptoms/"
    ]
   },
   "links": [
    {
     "id": "lnk_halsizlik_20",
     "measures": [
      "bp"
     ],
     "dataSource": "İstek üzerine manuel ölçüm",
     "where": "İlgili belirti kartı",
     "when": "Kişi stabilse ve halsizlik sırasında ölçülebiliyorsa.",
     "role": "Takip",
     "cardEffect": "Ölçüm ve saat eklenir. Ani tek taraflı güçsüzlükte ölçümü bekleme.",
     "src": {
      "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
      "sheet": "Belirti–ölçüm eşleştirmesi",
      "row": 20
     }
    },
    {
     "id": "lnk_halsizlik_21",
     "measures": [
      "body_temp"
     ],
     "dataSource": "İstek üzerine manuel ölçüm",
     "where": "İlgili belirti kartı",
     "when": "Ateş veya ateşli hastalık düşünülüyorsa.",
     "role": "Takip",
     "cardEffect": "Değeri ve saati göster. Ölçüm ateşin kaynağını belirlemez.",
     "src": {
      "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
      "sheet": "Belirti–ölçüm eşleştirmesi",
      "row": 21
     }
    },
    {
     "id": "lnk_halsizlik_22",
     "measures": [
      "glucose"
     ],
     "dataSource": "İstek üzerine manuel ölçüm",
     "where": "İlgili belirti kartı",
     "when": "Durum stabilse ve düşük glukoz olasılığı değerlendirilirken.",
     "role": "Koşullu adım",
     "cardEffect": "Ortak düşük glukoz kuralı sağlanırsa ek adım açılır.",
     "src": {
      "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
      "sheet": "Belirti–ölçüm eşleştirmesi",
      "row": 22
     }
    }
   ],
   "factors": [
    {
     "id": "fac_halsizlik_24",
     "cause": "Düşük tansiyon",
     "measures": [
      "bp"
     ],
     "role": "Etkenin ölçümü",
     "interpretation": "Halsizlik sırasındaki manşon ölçümü tansiyon düşüklüğünün eşlik edip etmediğini gösterir.",
     "evidence": "Yeryüzü tıbbı",
     "note": "NHS: Genel halsizlik düşük tansiyon belirtileri arasındadır.",
     "src": {
      "file": "Astronot_Sagligi_Belirti_Olcum.xlsx",
      "sheet": "Belirti ve ölçüm",
      "row": 24
     }
    },
    {
     "id": "fac_halsizlik_25",
     "cause": "Düşük kan şekeri",
     "measures": [
      "glucose"
     ],
     "role": "Etkenin ölçümü",
     "interpretation": "Halsizlik sırasında alınan glukoz ölçümü eşlik eden düşüklüğü değerlendirmeye yardım eder.",
     "evidence": "Yeryüzü tıbbı",
     "note": "NHS: Düşük kan şekerinde yorgunluk veya halsizlik görülebilir.",
     "src": {
      "file": "Astronot_Sagligi_Belirti_Olcum.xlsx",
      "sheet": "Belirti ve ölçüm",
      "row": 25
     }
    },
    {
     "id": "fac_halsizlik_26",
     "cause": "Ateşli viral hastalık, örneğin grip",
     "measures": [
      "body_temp"
     ],
     "role": "Özgül olmayan gösterge",
     "interpretation": "Sıcaklık ölçümü halsizliğe ateşin eşlik edip etmediğini gösterir. Ateşin kaynağı bu ölçümle belirlenemez.",
     "evidence": "Yeryüzü tıbbı",
     "note": "CDC: Gripte ateş ve genel kırgınlık görülebilir.",
     "src": {
      "file": "Astronot_Sagligi_Belirti_Olcum.xlsx",
      "sheet": "Belirti ve ölçüm",
      "row": 26
     }
    }
   ]
  },
  {
   "id": "gunduz_uykululugu",
   "name": "Gündüz uykululuğu",
   "group": "yorgunluk_ve_uyku",
   "card": {
    "first": {
     "text": "Uyuklama riski varsa kritik işi devret. Dinlenme arası ver ve önceki uykunu kaydet.",
     "src": {
      "file": "Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx",
      "sheet": "Belirti kartları",
      "row": 13,
      "col": "C"
     }
    },
    "next": {
     "text": "Uykululuk sürerken kritik işe dönme. Kişi seslenmeye normal yanıt vermiyorsa ekip arkadaşı Bayılma kartına geçsin.",
     "src": {
      "file": "Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx",
      "sheet": "Belirti kartları",
      "row": 13,
      "col": "D"
     }
    },
    "sourceUrls": [
     "https://www.nhlbi.nih.gov/health/sleep-deprivation/health-effects",
     "https://www.nhs.uk/conditions/insomnia/",
     "https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/adult-basic-life-support/"
    ]
   },
   "links": [
    {
     "id": "lnk_gunduz_uykululugu_23",
     "measures": [
      "log_sleep"
     ],
     "dataSource": "Mürettebatın öz bildirimi",
     "where": "Günlük → belirti kartı",
     "when": "Önceki gecenin kaydı.",
     "role": "Bağlam",
     "cardEffect": "Uyku süresini ve kişinin bildirdiği kaliteyi göster. Kritik işi devretme adımı uykululukla açılır.",
     "src": {
      "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
      "sheet": "Belirti–ölçüm eşleştirmesi",
      "row": 23
     }
    }
   ],
   "factors": [
    {
     "id": "fac_gunduz_uykululugu_27",
     "cause": "Kısa veya dinlendirici olmayan uyku",
     "measures": [
      "log_sleep"
     ],
     "role": "Öz bildirim",
     "interpretation": "Önceki gecelerin uyku süresi ve kalitesi gündüz uyuklama eğilimiyle karşılaştırılır.",
     "evidence": "Yeryüzü tıbbı",
     "note": "NHLBI: Uyku eksikliğinde gündüz uyuklama eğilimi artabilir.",
     "src": {
      "file": "Astronot_Sagligi_Belirti_Olcum.xlsx",
      "sheet": "Belirti ve ölçüm",
      "row": 27
     }
    }
   ]
  },
  {
   "id": "uyku_bozuklugu",
   "name": "Uyku bozukluğu",
   "group": "yorgunluk_ve_uyku",
   "card": {
    "first": {
     "text": "Uyku saatini mümkün olduğunca düzenli tut ve uykuya yakın kafeinden kaçın. Uyku döneminde gaz ölçümü değiştiyse araçtaki atmosfer göstergesini kontrol et.",
     "src": {
      "file": "Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx",
      "sheet": "Belirti kartları",
      "row": 14,
      "col": "C"
     }
    },
    "next": {
     "text": "Uyku süresi ve kalitesini kaydet. Gündüz uyuklama başlarsa Gündüz uykululuğu kartına geç. Tek gaz ölçümüne dayanarak oksijen veya uyku ilacı kullanma.",
     "src": {
      "file": "Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx",
      "sheet": "Belirti kartları",
      "row": 14,
      "col": "D"
     }
    },
    "sourceUrls": [
     "https://www.nhlbi.nih.gov/health/insomnia/treatment",
     "https://www.nasa.gov/ochmo-tb-004-carbon-dioxide-2/",
     "https://www.nasa.gov/wp-content/uploads/2023/12/ochmo-tb-003-habitable-atmosphere.pdf"
    ]
   },
   "links": [
    {
     "id": "lnk_uyku_bozuklugu_24",
     "measures": [
      "log_sleep"
     ],
     "dataSource": "Mürettebatın öz bildirimi",
     "where": "Günlük → belirti kartı",
     "when": "Son uyku dönemi ve varsa önceki geceler.",
     "role": "Takip",
     "cardEffect": "Süre ile öz bildirilen kaliteyi birlikte göster. Birden çok kayıt varsa zaman sırasına koy.",
     "src": {
      "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
      "sheet": "Belirti–ölçüm eşleştirmesi",
      "row": 24
     }
    },
    {
     "id": "lnk_uyku_bozuklugu_25",
     "measures": [
      "cabin_ppco2"
     ],
     "dataSource": "Kabin telemetrisi",
     "where": "Kabin arayüzü → belirti kartı",
     "when": "Kaydı olan uyku dönemiyle çakışan kabin eğilimi, değişim varsa.",
     "role": "Çevresel doğrulama",
     "cardEffect": "Eğilimi göster ve araç atmosfer göstergesini kontrol etmeyi hatırlat. Görev kanıtı sınırlıdır.",
     "src": {
      "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
      "sheet": "Belirti–ölçüm eşleştirmesi",
      "row": 25
     }
    },
    {
     "id": "lnk_uyku_bozuklugu_26",
     "measures": [
      "cabin_ppo2"
     ],
     "dataSource": "Kabin telemetrisi",
     "where": "Kabin arayüzü → belirti kartı",
     "when": "Kaydı olan uyku dönemiyle çakışan kabin eğilimi, düşüş varsa.",
     "role": "Çevresel bağlam",
     "cardEffect": "Kabin oksijen eğilimini ayrı göster. Oksijen kullanımı veya tanı adımı açılmaz.",
     "src": {
      "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
      "sheet": "Belirti–ölçüm eşleştirmesi",
      "row": 26
     }
    }
   ],
   "factors": [
    {
     "id": "fac_uyku_bozuklugu_28",
     "cause": "Uyku sırasında yüksek kabin CO₂ maruziyeti",
     "measures": [
      "cabin_ppco2",
      "log_sleep"
     ],
     "role": "Çevresel maruziyet + öz bildirim",
     "interpretation": "Uyku dönemine ait kabin kayıtları, bildirilen süre ve kaliteyle karşılaştırılır.",
     "evidence": "Uzay görevi",
     "note": "NASA: Görevlerde yüksek CO₂ ile birlikte kısa veya düşük kaliteli uyku bildirilmiştir. Kanıt gözlemsel ve sınırlıdır.",
     "src": {
      "file": "Astronot_Sagligi_Belirti_Olcum.xlsx",
      "sheet": "Belirti ve ölçüm",
      "row": 28
     }
    },
    {
     "id": "fac_uyku_bozuklugu_29",
     "cause": "Uyku sırasında düşük oksijen maruziyeti",
     "measures": [
      "cabin_ppo2",
      "cabin_pressure",
      "spo2"
     ],
     "role": "Çevresel maruziyet + fizyolojik gösterge",
     "interpretation": "Uyku dönemindeki ppO₂ ve varsa o döneme ait SpO₂ birlikte değerlendirilir. Kabin basıncı ppO₂ değişimini yorumlamaya yardımcı olur.",
     "evidence": "Yeryüzü tıbbı · dolaylı",
     "note": "CDC: Yüksek irtifada sık uyanma ve uyku bölünmesi görülür. Kabine aktarım dolaylıdır.",
     "src": {
      "file": "Astronot_Sagligi_Belirti_Olcum.xlsx",
      "sheet": "Belirti ve ölçüm",
      "row": 29
     }
    },
    {
     "id": "fac_uyku_bozuklugu_30",
     "cause": "Gece kan şekerinin düşmesi",
     "measures": [
      "glucose"
     ],
     "role": "Etkenin ölçümü",
     "interpretation": "Belirtiyle uyanıldığı anda ölçüm anlamlıdır. Sabah ölçümü geceki değeri göstermez.",
     "evidence": "Yeryüzü tıbbı",
     "note": "NIDDK: Gece hipoglisemisi uykuyu bozabilir. Kaynak özellikle diyabet tedavisi bağlamındadır.",
     "src": {
      "file": "Astronot_Sagligi_Belirti_Olcum.xlsx",
      "sheet": "Belirti ve ölçüm",
      "row": 30
     }
    }
   ]
  },
  {
   "id": "mide_bulantisi",
   "name": "Mide bulantısı",
   "group": "sindirim",
   "card": {
    "first": {
     "text": "Uyanıksan ve güvenle yutabiliyorsan küçük yudumlarla sıvı, tolere ediyorsan küçük porsiyonlar al.",
     "src": {
      "file": "Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx",
      "sheet": "Belirti kartları",
      "row": 15,
      "col": "C"
     }
    },
    "next": {
     "text": "Kusma başlarsa Kusma kartına geç. Bulantıyla birlikte göğüste baskı veya nefes darlığı varsa ilgili acil adımı uygula.",
     "src": {
      "file": "Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx",
      "sheet": "Belirti kartları",
      "row": 15,
      "col": "D"
     }
    },
    "sourceUrls": [
     "https://www.nhs.uk/symptoms/feeling-sick-nausea/",
     "https://www.nhs.uk/symptoms/chest-pain/"
    ]
   },
   "links": [
    {
     "id": "lnk_mide_bulantisi_27",
     "measures": [
      "body_temp"
     ],
     "dataSource": "İstek üzerine manuel ölçüm",
     "where": "İlgili belirti kartı",
     "when": "Ateş şüphesinde, durum stabilse.",
     "role": "Takip",
     "cardEffect": "Bulantıya ateşin eşlik edip etmediği için değer ve saat eklenir.",
     "src": {
      "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
      "sheet": "Belirti–ölçüm eşleştirmesi",
      "row": 27
     }
    },
    {
     "id": "lnk_mide_bulantisi_28",
     "measures": [
      "bp"
     ],
     "dataSource": "İstek üzerine manuel ölçüm",
     "where": "İlgili belirti kartı",
     "when": "Durum stabilse ve baş dönmesi ya da bayılacak gibi olma eşlik ediyorsa.",
     "role": "Takip",
     "cardEffect": "Eşlik eden belirtilerle birlikte tansiyon ve saat gösterilir.",
     "src": {
      "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
      "sheet": "Belirti–ölçüm eşleştirmesi",
      "row": 28
     }
    }
   ],
   "factors": [
    {
     "id": "fac_mide_bulantisi_31",
     "cause": "Viral gastroenterit",
     "measures": [
      "body_temp"
     ],
     "role": "Özgül olmayan gösterge",
     "interpretation": "Sıcaklık ölçümü bulantıya ateş eşlik edip etmediğini gösterir. Normal sıcaklık bu olasılığı dışlamaz.",
     "evidence": "Yeryüzü tıbbı",
     "note": "NIDDK: Viral gastroenteritte bulantı ve bazen ateş görülür.",
     "src": {
      "file": "Astronot_Sagligi_Belirti_Olcum.xlsx",
      "sheet": "Belirti ve ölçüm",
      "row": 31
     }
    },
    {
     "id": "fac_mide_bulantisi_32",
     "cause": "Düşük tansiyon",
     "measures": [
      "bp"
     ],
     "role": "Etkenin ölçümü",
     "interpretation": "Bulantı sırasındaki manşon ölçümü eşlik eden tansiyon düşüklüğünü değerlendirmeye yardım eder.",
     "evidence": "Yeryüzü tıbbı",
     "note": "NHS: Düşük tansiyonda bulantı görülebilir.",
     "src": {
      "file": "Astronot_Sagligi_Belirti_Olcum.xlsx",
      "sheet": "Belirti ve ölçüm",
      "row": 32
     }
    },
    {
     "id": "fac_mide_bulantisi_33",
     "cause": "Yüksek kabin CO₂ maruziyeti",
     "measures": [
      "cabin_ppco2"
     ],
     "role": "Çevresel maruziyet",
     "interpretation": "Belirtiden önceki ve belirti sırasındaki kabin CO₂ kayıtları karşılaştırılır.",
     "evidence": "Uzay görevi",
     "note": "NASA: Geçmiş görevlerde yükselmiş CO₂ ile bulantının birlikte bildirildiğini aktarır. Kanıt sınırlıdır.",
     "src": {
      "file": "Astronot_Sagligi_Belirti_Olcum.xlsx",
      "sheet": "Belirti ve ölçüm",
      "row": 33
     }
    }
   ]
  },
  {
   "id": "kusma",
   "name": "Kusma",
   "group": "sindirim",
   "card": {
    "first": {
     "text": "Güvenle yutabiliyorsan küçük yudumlarla sıvı dene. Kusma sayısını ve sıvıyı tutup tutamadığını kaydet.",
     "src": {
      "file": "Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx",
      "sheet": "Belirti kartları",
      "row": 16,
      "col": "C"
     }
    },
    "next": {
     "text": "Sıvı tutamıyorsan, kan kusuyorsan veya bilincin değişiyorsa bir ekip arkadaşı yanında kalsın ve solunumunu izlesin. Yanıt bozulursa Bayılma kartına geç. Güvenle yutamayana sıvı verme. Kanlı kusma veya süren sıvı kaybının ileri tedavisi bu genel kartta doğrulanmadı.",
     "src": {
      "file": "Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx",
      "sheet": "Belirti kartları",
      "row": 16,
      "col": "D"
     }
    },
    "sourceUrls": [
     "https://www.nhs.uk/symptoms/diarrhoea-and-vomiting/",
     "https://www.nhs.uk/conditions/dehydration/",
     "https://www.nhs.uk/conditions/low-blood-sugar-hypoglycaemia/",
     "https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/adult-basic-life-support/"
    ]
   },
   "links": [
    {
     "id": "lnk_kusma_29",
     "measures": [
      "body_temp"
     ],
     "dataSource": "İstek üzerine manuel ölçüm",
     "where": "İlgili belirti kartı",
     "when": "Ateş şüphesinde, ilk güvenlik adımından sonra.",
     "role": "Takip",
     "cardEffect": "Değer ve saat eklenir. Şiddetli bulgular varken ölçüm beklenmez.",
     "src": {
      "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
      "sheet": "Belirti–ölçüm eşleştirmesi",
      "row": 29
     }
    },
    {
     "id": "lnk_kusma_30",
     "measures": [
      "log_fluid"
     ],
     "dataSource": "Mürettebatın öz bildirimi",
     "where": "Günlük → belirti kartı",
     "when": "Olay öncesi ve sonrası kayıt varsa.",
     "role": "Bağlam",
     "cardEffect": "Bildirilen sıvı alımını göster. Kartta sıvının tutulup tutulamadığı kişiye sorulur. İçilen miktar buna yanıt vermez.",
     "src": {
      "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
      "sheet": "Belirti–ölçüm eşleştirmesi",
      "row": 30
     }
    }
   ],
   "factors": [
    {
     "id": "fac_kusma_34",
     "cause": "Viral gastroenterit",
     "measures": [
      "body_temp"
     ],
     "role": "Özgül olmayan gösterge",
     "interpretation": "Kusmaya eşlik eden ateş değerlendirilir. Ateş tek başına nedenin viral veya sindirim sistemi kaynaklı olduğunu göstermez.",
     "evidence": "Yeryüzü tıbbı",
     "note": "NIDDK: Viral gastroenteritte kusma ve bazen ateş görülür.",
     "src": {
      "file": "Astronot_Sagligi_Belirti_Olcum.xlsx",
      "sheet": "Belirti ve ölçüm",
      "row": 34
     }
    },
    {
     "id": "fac_kusma_35",
     "cause": "Düşük oksijen kısmi basıncına maruziyet",
     "measures": [
      "cabin_ppo2",
      "cabin_pressure",
      "spo2"
     ],
     "role": "Çevresel maruziyet + fizyolojik gösterge",
     "interpretation": "Kusmadan önce anlamlı bir ppO₂ düşüşü olup olmadığı incelenir. Kabin basıncı ve eşzamanlı SpO₂ maruziyeti yorumlamaya yardımcı olur.",
     "evidence": "Yeryüzü tıbbı · dolaylı",
     "note": "CDC: Belirgin yüksek irtifa maruziyetini takiben akut dağ hastalığında kusma görülebilir. Kabine aktarım dolaylıdır.",
     "src": {
      "file": "Astronot_Sagligi_Belirti_Olcum.xlsx",
      "sheet": "Belirti ve ölçüm",
      "row": 35
     }
    }
   ]
  },
  {
   "id": "istahsizlik",
   "name": "İştahsızlık",
   "group": "sindirim",
   "card": {
    "first": {
     "text": "Sıvı alımını sürdür ve tolere ettikçe küçük porsiyonlarla beslenmeye dön. Son öğün saatini kaydet.",
     "src": {
      "file": "Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx",
      "sheet": "Belirti kartları",
      "row": 17,
      "col": "C"
     }
    },
    "next": {
     "text": "Mide-bağırsak enfeksiyonu şüphesinde zorunlu açlık uygulama. Tekrarlayan kusma veya sıvıyı tutamama başlarsa Kusma kartına geç.",
     "src": {
      "file": "Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx",
      "sheet": "Belirti kartları",
      "row": 17,
      "col": "D"
     }
    },
    "sourceUrls": [
     "https://www.niddk.nih.gov/health-information/digestive-diseases/viral-gastroenteritis/",
     "https://www.nhs.uk/symptoms/feeling-sick-nausea/",
     "https://www.nhs.uk/symptoms/diarrhoea-and-vomiting/"
    ]
   },
   "links": [
    {
     "id": "lnk_istahsizlik_31",
     "measures": [
      "body_temp"
     ],
     "dataSource": "İstek üzerine manuel ölçüm",
     "where": "İlgili belirti kartı",
     "when": "Ateş şüphesi varsa.",
     "role": "Takip",
     "cardEffect": "Değer ve saat eklenir. Enfeksiyon tanısı üretilmez.",
     "src": {
      "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
      "sheet": "Belirti–ölçüm eşleştirmesi",
      "row": 31
     }
    },
    {
     "id": "lnk_istahsizlik_32",
     "measures": [
      "log_meal"
     ],
     "dataSource": "Mürettebatın öz bildirimi",
     "where": "Günlük → belirti kartı",
     "when": "Son bildirilen öğün.",
     "role": "Bağlam",
     "cardEffect": "Son öğün saatini göster. Öğünün miktarı veya beslenme yeterliliği bu kayıttan çıkarılmaz.",
     "src": {
      "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
      "sheet": "Belirti–ölçüm eşleştirmesi",
      "row": 32
     }
    }
   ],
   "factors": [
    {
     "id": "fac_istahsizlik_36",
     "cause": "Viral gastroenterit",
     "measures": [
      "body_temp"
     ],
     "role": "Özgül olmayan gösterge",
     "interpretation": "İştahsızlıkla eşzamanlı ateş, ateşli hastalık olasılığını destekler. Ateşin kaynağını belirlemez.",
     "evidence": "Yeryüzü tıbbı",
     "note": "NIDDK: Viral gastroenteritte geçici iştah kaybı ve bazen ateş görülebilir.",
     "src": {
      "file": "Astronot_Sagligi_Belirti_Olcum.xlsx",
      "sheet": "Belirti ve ölçüm",
      "row": 36
     }
    },
    {
     "id": "fac_istahsizlik_37",
     "cause": "Düşük oksijen kısmi basıncına maruziyet",
     "measures": [
      "cabin_ppo2",
      "cabin_pressure"
     ],
     "role": "Çevresel maruziyet",
     "interpretation": "İştahsızlıktan önce anlamlı bir ppO₂ düşüşü olup olmadığı incelenir. Kabin basıncı değişimi yorumlamaya yardımcı olur.",
     "evidence": "Yeryüzü tıbbı · dolaylı",
     "note": "CDC: Belirgin yüksek irtifa maruziyetini takiben akut dağ hastalığında iştahsızlık görülebilir. Kabine aktarım dolaylıdır.",
     "src": {
      "file": "Astronot_Sagligi_Belirti_Olcum.xlsx",
      "sheet": "Belirti ve ölçüm",
      "row": 37
     }
    }
   ]
  },
  {
   "id": "kabizlik",
   "name": "Kabızlık",
   "group": "sindirim",
   "card": {
    "first": {
     "text": "İzin verilen sıvı alımını sürdür, lifli besinleri kademeli artır ve dışkılama isteğini erteleme.",
     "src": {
      "file": "Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx",
      "sheet": "Belirti kartları",
      "row": 18,
      "col": "C"
     }
    },
    "next": {
     "text": "Sürekli karın ağrısı veya kusma eklenirse rutin kabızlık adımını sürdürme. Kusma varsa ilgili kartı uygula. Bu bulgularla birlikte kabızlığın ileri tedavisi bu genel kartta doğrulanmadı.",
     "src": {
      "file": "Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx",
      "sheet": "Belirti kartları",
      "row": 18,
      "col": "D"
     }
    },
    "sourceUrls": [
     "https://www.nhs.uk/conditions/constipation/",
     "https://www.niddk.nih.gov/health-information/digestive-diseases/constipation/symptoms-causes"
    ]
   },
   "links": [
    {
     "id": "lnk_kabizlik_33",
     "measures": [
      "log_fluid"
     ],
     "dataSource": "Mürettebatın öz bildirimi",
     "where": "Günlük → belirti kartı",
     "when": "Önceki günlerin kayıtları, varsa.",
     "role": "Bağlam",
     "cardEffect": "Bildirilen sıvı tüketimini göster. Sürekli karın ağrısı veya kusma varsa öncelik belirtilere verilir.",
     "src": {
      "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
      "sheet": "Belirti–ölçüm eşleştirmesi",
      "row": 33
     }
    }
   ],
   "factors": [
    {
     "id": "fac_kabizlik_38",
     "cause": "Yetersiz sıvı alımı",
     "measures": [
      "log_fluid"
     ],
     "role": "Dolaylı gösterge",
     "interpretation": "Önceki günlerde bildirilen sıvı miktarının düşük olması yetersiz alım olasılığını destekler.",
     "evidence": "Yeryüzü tıbbı",
     "note": "NIDDK: Yetersiz sıvı alımı veya sıvı kaybı kabızlığa katkıda bulunabilir.",
     "src": {
      "file": "Astronot_Sagligi_Belirti_Olcum.xlsx",
      "sheet": "Belirti ve ölçüm",
      "row": 38
     }
    }
   ]
  },
  {
   "id": "bas_agrisi",
   "name": "Baş ağrısı",
   "group": "agri",
   "card": {
    "first": {
     "text": "Hafifse dinlen, az içtiysen sıvı al ve öğün atlama. Kabin gazlarında değişiklik varsa araç atmosfer göstergesini kontrol et.",
     "src": {
      "file": "Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx",
      "sheet": "Belirti kartları",
      "row": 19,
      "col": "C"
     }
    },
    "next": {
     "text": "Ağrı birden ve çok şiddetli başladıysa ya da yeni görme, konuşma veya güç değişikliği varsa öz bakımla bekleme. Ekip arkadaşı yanında kalsın, başlangıcı kaydetsin ve Bilinç bulanıklığı kartındaki kontrolleri yapsın.",
     "src": {
      "file": "Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx",
      "sheet": "Belirti kartları",
      "row": 19,
      "col": "D"
     }
    },
    "sourceUrls": [
     "https://www.nhs.uk/symptoms/headaches/",
     "https://www.cdc.gov/stroke/signs-symptoms/",
     "https://www.nasa.gov/ochmo-tb-004-carbon-dioxide-2/"
    ]
   },
   "links": [
    {
     "id": "lnk_bas_agrisi_34",
     "measures": [
      "cabin_ppco2"
     ],
     "dataSource": "Kabin telemetrisi",
     "where": "Kabin arayüzü → belirti kartı",
     "when": "Başlangıç öncesi ve sırasındaki eğilim, değişim varsa.",
     "role": "Çevresel doğrulama",
     "cardEffect": "Eğilimi ve saatleri göster, araç atmosfer göstergesini kontrol etmeyi hatırlat. ISS'deki ilişki bireysel neden göstermez.",
     "src": {
      "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
      "sheet": "Belirti–ölçüm eşleştirmesi",
      "row": 34
     }
    },
    {
     "id": "lnk_bas_agrisi_35",
     "measures": [
      "log_fluid"
     ],
     "dataSource": "Mürettebatın öz bildirimi",
     "where": "Günlük → belirti kartı",
     "when": "Belirti öncesindeki ilgili kayıtlar, varsa.",
     "role": "Bağlam",
     "cardEffect": "Bildirilen tüketimi göster. Ani ve çok şiddetli ağrıda acil adım ilk sırada kalır.",
     "src": {
      "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
      "sheet": "Belirti–ölçüm eşleştirmesi",
      "row": 35
     }
    },
    {
     "id": "lnk_bas_agrisi_36",
     "measures": [
      "glucose"
     ],
     "dataSource": "İstek üzerine manuel ölçüm",
     "where": "İlgili belirti kartı",
     "when": "Durum stabilse ve düşük glukoz olasılığı değerlendirilirken.",
     "role": "Koşullu adım",
     "cardEffect": "Değer ve saat gösterilir. Ortak düşük glukoz kuralı sağlanırsa ek adım açılır.",
     "src": {
      "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
      "sheet": "Belirti–ölçüm eşleştirmesi",
      "row": 36
     }
    }
   ],
   "factors": [
    {
     "id": "fac_bas_agrisi_39",
     "cause": "Yüksek kabin CO₂ maruziyeti",
     "measures": [
      "cabin_ppco2"
     ],
     "role": "Çevresel maruziyet",
     "interpretation": "Ağrı öncesindeki ve sırasındaki kabin kayıtları incelenir. Kabin ppCO₂ değeri kandaki CO₂ düzeyini ölçmez.",
     "evidence": "Uzay görevi",
     "note": "NASA: ISS verilerinde yüksek kabin CO₂ düzeyi, daha sık baş ağrısı bildirimiyle ilişkili bulunmuştur.",
     "src": {
      "file": "Astronot_Sagligi_Belirti_Olcum.xlsx",
      "sheet": "Belirti ve ölçüm",
      "row": 39
     }
    },
    {
     "id": "fac_bas_agrisi_40",
     "cause": "Düşük oksijen kısmi basıncına maruziyet",
     "measures": [
      "cabin_ppo2",
      "cabin_pressure",
      "spo2"
     ],
     "role": "Çevresel maruziyet + fizyolojik gösterge",
     "interpretation": "ppO₂ değişimi ağrı başlangıcıyla karşılaştırılır. Basınç değişimi maruziyeti, SpO₂ ise eşzamanlı kan oksijen satürasyonunu yorumlamaya yardımcı olur.",
     "evidence": "Yeryüzü tıbbı · dolaylı",
     "note": "CDC: Baş ağrısı akut dağ hastalığının başlıca belirtisidir. Kabine aktarım dolaylıdır.",
     "src": {
      "file": "Astronot_Sagligi_Belirti_Olcum.xlsx",
      "sheet": "Belirti ve ölçüm",
      "row": 40
     }
    },
    {
     "id": "fac_bas_agrisi_41",
     "cause": "Sıvı eksikliği",
     "measures": [
      "log_fluid"
     ],
     "role": "Dolaylı gösterge",
     "interpretation": "Düşük sıvı tüketimi yetersiz alımı destekler. İçilen miktar tek başına hidrasyonu belirlemez.",
     "evidence": "Yeryüzü tıbbı",
     "note": "NHS: Baş ağrısı sıvı eksikliğinde görülebilir.",
     "src": {
      "file": "Astronot_Sagligi_Belirti_Olcum.xlsx",
      "sheet": "Belirti ve ölçüm",
      "row": 41
     }
    },
    {
     "id": "fac_bas_agrisi_42",
     "cause": "Düşük kan şekeri",
     "measures": [
      "glucose",
      "log_meal"
     ],
     "role": "Etkenin ölçümü + bağlam",
     "interpretation": "Ağrı sırasında ölçülen glukozda düşüklük değerlendirilir. Son öğün saati ek bağlam sağlar.",
     "evidence": "Yeryüzü tıbbı",
     "note": "NIDDK: Baş ağrısı düşük kan şekerinde görülebilir.",
     "src": {
      "file": "Astronot_Sagligi_Belirti_Olcum.xlsx",
      "sheet": "Belirti ve ölçüm",
      "row": 42
     }
    },
    {
     "id": "fac_bas_agrisi_43",
     "cause": "Uykusuzluğun migreni tetiklemesi",
     "measures": [
      "log_sleep"
     ],
     "role": "Öz bildirim",
     "interpretation": "Önceki gecelerin uyku kayıtları ağrıyla karşılaştırılır. Uyku kaydı baş ağrısının türünü belirlemez.",
     "evidence": "Yeryüzü tıbbı",
     "note": "NINDS: Az uyku migreni tetikleyebilir.",
     "src": {
      "file": "Astronot_Sagligi_Belirti_Olcum.xlsx",
      "sheet": "Belirti ve ölçüm",
      "row": 43
     }
    }
   ]
  },
  {
   "id": "sirt_agrisi",
   "name": "Sırt ağrısı",
   "group": "agri",
   "card": {
    "first": {
     "text": "Ağrıyı artıran hareketi bırak. Ateş eşlik ediyorsa sıcaklığı, ağrının yerini ve başlangıcını kaydet.",
     "src": {
      "file": "Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx",
      "sheet": "Belirti kartları",
      "row": 20,
      "col": "C"
     }
    },
    "next": {
     "text": "Yeni idrar güçlüğü veya kaçırma, kasık çevresinde uyuşma ya da iki bacakta güç kaybı varsa işi bırak. Ekip arkadaşı yanında kalsın ve hareketini zorlamadan başlangıcı kaydetsin. Bu birliktelikte genel öz bakım yeterli değildir.",
     "src": {
      "file": "Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx",
      "sheet": "Belirti kartları",
      "row": 20,
      "col": "D"
     }
    },
    "sourceUrls": [
     "https://www.nhs.uk/conditions/back-pain/",
     "https://www.nhs.uk/conditions/kidney-infection/"
    ]
   },
   "links": [
    {
     "id": "lnk_sirt_agrisi_37",
     "measures": [
      "body_temp"
     ],
     "dataSource": "İstek üzerine manuel ölçüm",
     "where": "İlgili belirti kartı",
     "when": "Ateş şüphesinde, özellikle bel veya yan ağrısında.",
     "role": "Takip",
     "cardEffect": "Ağrıyla eşzamanlı sıcaklığı göster. Yeni mesane veya nörolojik bulgular ölçümden önce değerlendirilir.",
     "src": {
      "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
      "sheet": "Belirti–ölçüm eşleştirmesi",
      "row": 37
     }
    }
   ],
   "factors": [
    {
     "id": "fac_sirt_agrisi_44",
     "cause": "Böbrek enfeksiyonu, özellikle belin yan tarafındaki ağrıda",
     "measures": [
      "body_temp"
     ],
     "role": "Özgül olmayan gösterge",
     "interpretation": "Sıcaklık ölçümü, bel veya yan ağrısına ateşin eşlik edip etmediğini gösterir. Ateş enfeksiyonun yerini belirlemez.",
     "evidence": "Yeryüzü tıbbı",
     "note": "NIDDK: Böbrek enfeksiyonunda sırt veya yan ağrısıyla ateş görülebilir.",
     "src": {
      "file": "Astronot_Sagligi_Belirti_Olcum.xlsx",
      "sheet": "Belirti ve ölçüm",
      "row": 44
     }
    }
   ]
  },
  {
   "id": "kulak_agrisi",
   "name": "Kulak ağrısı",
   "group": "agri",
   "card": {
    "first": {
     "text": "Ağrı hafifse, olağan bir basınç geçişinde başladıysa ve resmî alarm yoksa yutkunmayı veya esnemeyi dene.",
     "src": {
      "file": "Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx",
      "sheet": "Belirti kartları",
      "row": 21,
      "col": "C"
     }
    },
    "next": {
     "text": "Kulağa pamuklu çubuk veya başka bir cisim sokma. Ağrı artarsa, akıntı ya da işitme değişikliği başlarsa bu adımları tekrarlamak yerine belirtileri ve basınç değişiminin zamanını kaydet.",
     "src": {
      "file": "Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx",
      "sheet": "Belirti kartları",
      "row": 21,
      "col": "D"
     }
    },
    "sourceUrls": [
     "https://www.merckmanuals.com/home/ear-nose-and-throat-disorders/middle-ear-disorders/barotrauma-of-the-ear",
     "https://www.nhs.uk/conditions/ear-infections/"
    ]
   },
   "links": [
    {
     "id": "lnk_kulak_agrisi_38",
     "measures": [
      "cabin_pressure"
     ],
     "dataSource": "Kabin telemetrisi",
     "where": "Kabin arayüzü → belirti kartı",
     "when": "Ağrının başlangıcı çevresindeki basınç eğilimi.",
     "role": "Çevresel bağlam",
     "cardEffect": "Geçiş saatini ve eğilimi göster. Resmî alarm varsa araç alarmı kartı önceliklidir. Kabin basıncı orta kulak basıncını ölçmez.",
     "src": {
      "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
      "sheet": "Belirti–ölçüm eşleştirmesi",
      "row": 38
     }
    },
    {
     "id": "lnk_kulak_agrisi_39",
     "measures": [
      "body_temp"
     ],
     "dataSource": "İstek üzerine manuel ölçüm",
     "where": "İlgili belirti kartı",
     "when": "Ateş şüphesinde.",
     "role": "Takip",
     "cardEffect": "Ağrıya eşlik eden sıcaklık ve ölçüm saati eklenir.",
     "src": {
      "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
      "sheet": "Belirti–ölçüm eşleştirmesi",
      "row": 39
     }
    }
   ],
   "factors": [
    {
     "id": "fac_kulak_agrisi_45",
     "cause": "Hızlı basınç değişimine bağlı kulak barotravması",
     "measures": [
      "cabin_pressure"
     ],
     "role": "Çevresel maruziyet",
     "interpretation": "Ağrı başlangıcı hızlı basınç artışı veya düşüşüyle karşılaştırılır. Kabin sensörü orta kulak basıncını ölçmez.",
     "evidence": "Yeryüzü tıbbı + Uzay görevi",
     "note": "Merck: Hızlı çevre basıncı değişimi ağrıya yol açabilir. NASA: Geçmiş görevlerde kulak veya sinüs barotravması kaydedilmiştir.",
     "src": {
      "file": "Astronot_Sagligi_Belirti_Olcum.xlsx",
      "sheet": "Belirti ve ölçüm",
      "row": 45
     }
    },
    {
     "id": "fac_kulak_agrisi_46",
     "cause": "Kulak enfeksiyonu",
     "measures": [
      "body_temp"
     ],
     "role": "Özgül olmayan gösterge",
     "interpretation": "Vücut sıcaklığı kulak ağrısına ateşin eşlik edip etmediğini gösterir. Ateş tek başına enfeksiyonun yerini belirlemez.",
     "evidence": "Yeryüzü tıbbı",
     "note": "NHS: Kulak ağrısı ve ateş, kulak enfeksiyonunda birlikte görülebilir.",
     "src": {
      "file": "Astronot_Sagligi_Belirti_Olcum.xlsx",
      "sheet": "Belirti ve ölçüm",
      "row": 46
     }
    }
   ]
  },
  {
   "id": "nefes_darligi",
   "name": "Nefes darlığı",
   "group": "solunum_ve_gogus",
   "card": {
    "first": {
     "text": "Eforu bırak ve ekip arkadaşını yanına çağır. Ekip arkadaşı konuşmayı, yanıtı ve solunumu kontrol etsin. Kişinin rahat soluyabildiği konumu korumasına yardım etsin.",
     "src": {
      "file": "Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx",
      "sheet": "Belirti kartları",
      "row": 22,
      "col": "C"
     }
    },
    "next": {
     "text": "Konuşmayı engelleyen nefes darlığı, göğüste ağırlık veya bilinç değişikliğinde yanında kal. SpO₂ ve solunum sayısı hazırsa kaydet. Ölçümü bekleme. Yanıt veya normal solunum kaybolursa Bayılma kartına geç. Oksijen için doğrulanmış ekipman ve eğitim gerekir.",
     "src": {
      "file": "Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx",
      "sheet": "Belirti kartları",
      "row": 22,
      "col": "D"
     }
    },
    "sourceUrls": [
     "https://www.nhs.uk/symptoms/shortness-of-breath/",
     "https://cpr.heart.org/en/resuscitation-science/2024-first-aid-guidelines",
     "https://www.fda.gov/medical-devices/products-and-medical-procedures/pulse-oximeters",
     "https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/adult-basic-life-support/",
     "https://www.nasa.gov/wp-content/uploads/2025/08/ochmo-tb-044-medical-operations.pdf"
    ]
   },
   "links": [
    {
     "id": "lnk_nefes_darligi_40",
     "measures": [
      "spo2"
     ],
     "dataSource": "Kişisel ölçüm · cihaz veya manuel giriş",
     "where": "İlgili belirti kartı",
     "when": "İlk adımı geciktirmeden, hazır ve güncelse.",
     "role": "Takip",
     "cardEffect": "Değeri ve saati göster. Normal veya eksik ölçüm acil adımı bastırmaz.",
     "src": {
      "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
      "sheet": "Belirti–ölçüm eşleştirmesi",
      "row": 40
     }
    },
    {
     "id": "lnk_nefes_darligi_41",
     "measures": [
      "resp_rate"
     ],
     "dataSource": "İstek üzerine manuel ölçüm",
     "where": "İlgili belirti kartı",
     "when": "İlk adım başladıktan sonra, ekip arkadaşı sayabiliyorsa.",
     "role": "Takip",
     "cardEffect": "Sayımı ve saatini izlem için ekle. Solunum güçlüğünün gözlenmesini öne al.",
     "src": {
      "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
      "sheet": "Belirti–ölçüm eşleştirmesi",
      "row": 41
     }
    },
    {
     "id": "lnk_nefes_darligi_42",
     "measures": [
      "cabin_ppo2"
     ],
     "dataSource": "Kabin telemetrisi",
     "where": "Kabin arayüzü → belirti kartı",
     "when": "Belirti çevresinde ölçüm düşmüşse veya araçta alarm varsa.",
     "role": "Çevresel doğrulama",
     "cardEffect": "Kabin eğilimini göster ve araç atmosfer göstergesini kontrol etmeyi hatırlat. Ciddi nefes darlığında ilk adım gecikmez.",
     "src": {
      "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
      "sheet": "Belirti–ölçüm eşleştirmesi",
      "row": 42
     }
    },
    {
     "id": "lnk_nefes_darligi_43",
     "measures": [
      "body_temp"
     ],
     "dataSource": "İstek üzerine manuel ölçüm",
     "where": "İlgili belirti kartı",
     "when": "Durum stabilse ve ateş ya da enfeksiyon bulgusu eşlik ediyorsa.",
     "role": "Takip",
     "cardEffect": "Eşlik eden sıcaklığı ve saati göster. Bu sonuç tek başına neden seçmez.",
     "src": {
      "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
      "sheet": "Belirti–ölçüm eşleştirmesi",
      "row": 43
     }
    }
   ],
   "factors": [
    {
     "id": "fac_nefes_darligi_47",
     "cause": "Düşük oksijen kısmi basıncına maruziyet",
     "measures": [
      "cabin_ppo2",
      "cabin_pressure",
      "spo2"
     ],
     "role": "Çevresel maruziyet + fizyolojik gösterge",
     "interpretation": "Kabin ppO₂ düşüşü başlangıçla karşılaştırılır. SpO₂ eşzamanlı oksijenlenmeyi yansıtır. Kabin basıncı değişimi yorumlamaya yardımcı olur.",
     "evidence": "Yeryüzü tıbbı · dolaylı",
     "note": "CDC: Belirgin irtifa maruziyetine bağlı akciğer ödeminde nefes darlığı ve düşük SpO₂ görülebilir. Kabine aktarım dolaylıdır.",
     "src": {
      "file": "Astronot_Sagligi_Belirti_Olcum.xlsx",
      "sheet": "Belirti ve ölçüm",
      "row": 47
     }
    },
    {
     "id": "fac_nefes_darligi_48",
     "cause": "Yüksek CO₂ maruziyeti",
     "measures": [
      "cabin_ppco2"
     ],
     "role": "Çevresel maruziyet",
     "interpretation": "Belirti öncesindeki ve sırasındaki kabin kayıtları incelenir. Kabin ppCO₂ değeri kandaki CO₂ düzeyini ölçmez.",
     "evidence": "Yeryüzü iş sağlığı",
     "note": "NIOSH: Yüksek CO₂ maruziyeti nefes darlığına yol açabilir.",
     "src": {
      "file": "Astronot_Sagligi_Belirti_Olcum.xlsx",
      "sheet": "Belirti ve ölçüm",
      "row": 48
     }
    },
    {
     "id": "fac_nefes_darligi_49",
     "cause": "Akciğer enfeksiyonu, örneğin zatürre",
     "measures": [
      "body_temp",
      "resp_rate",
      "spo2"
     ],
     "role": "Özgül olmayan göstergeler",
     "interpretation": "Sıcaklık ateşin eşlik edip etmediğini gösterir. Solunum sayısı ve SpO₂ solunumun etkilenme derecesini değerlendirmeye yardımcı olur.",
     "evidence": "Yeryüzü tıbbı",
     "note": "CDC: Zatürrede nefes darlığı ve ateş, pnömokok zatürresinde ayrıca hızlı solunum ve düşük oksijenlenme görülebilir.",
     "src": {
      "file": "Astronot_Sagligi_Belirti_Olcum.xlsx",
      "sheet": "Belirti ve ölçüm",
      "row": 49
     }
    }
   ]
  },
  {
   "id": "oksuruk",
   "name": "Öksürük",
   "group": "solunum_ve_gogus",
   "card": {
    "first": {
     "text": "Hafifse dinlen ve sıvı alımını sürdür. Ateş şüphesinde sıcaklığını ölç. Yüksek ppCO₂ görülüyorsa araç atmosfer göstergesini kontrol et.",
     "src": {
      "file": "Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx",
      "sheet": "Belirti kartları",
      "row": 23,
      "col": "C"
     }
    },
    "next": {
     "text": "Nefes darlığı veya göğüs ağrısı eklenirse ilgili karta geç. Basit soğuk algınlığı için kendi kendine antibiyotik başlama.",
     "src": {
      "file": "Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx",
      "sheet": "Belirti kartları",
      "row": 23,
      "col": "D"
     }
    },
    "sourceUrls": [
     "https://www.nhs.uk/conditions/common-cold/",
     "https://www.cdc.gov/pneumonia/about/",
     "https://www.nasa.gov/ochmo-tb-004-carbon-dioxide-2/"
    ]
   },
   "links": [
    {
     "id": "lnk_oksuruk_44",
     "measures": [
      "body_temp"
     ],
     "dataSource": "İstek üzerine manuel ölçüm",
     "where": "İlgili belirti kartı",
     "when": "Ateş şüphesinde.",
     "role": "Takip",
     "cardEffect": "Öksürüğe eşlik eden sıcaklığı ve ölçüm saatini göster.",
     "src": {
      "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
      "sheet": "Belirti–ölçüm eşleştirmesi",
      "row": 44
     }
    },
    {
     "id": "lnk_oksuruk_45",
     "measures": [
      "cabin_ppco2"
     ],
     "dataSource": "Kabin telemetrisi",
     "where": "Kabin arayüzü → belirti kartı",
     "when": "Öksürük süresine denk gelen güvenilir eğilim, değişim varsa.",
     "role": "Çevresel doğrulama",
     "cardEffect": "Kabin eğilimini göster. NASA bulgusu geçmiş kronik öksürük bildirimlerine dayanır. Akut öksürüğün nedeni olarak etiketleme.",
     "src": {
      "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
      "sheet": "Belirti–ölçüm eşleştirmesi",
      "row": 45
     }
    }
   ],
   "factors": [
    {
     "id": "fac_oksuruk_50",
     "cause": "Akciğer enfeksiyonu, örneğin zatürre",
     "measures": [
      "body_temp"
     ],
     "role": "Özgül olmayan gösterge",
     "interpretation": "Sıcaklık ölçümü öksürükle aynı dönemde ateş bulunup bulunmadığını gösterir.",
     "evidence": "Yeryüzü tıbbı",
     "note": "CDC: Öksürük ve ateş zatürrenin yaygın belirtilerindendir.",
     "src": {
      "file": "Astronot_Sagligi_Belirti_Olcum.xlsx",
      "sheet": "Belirti ve ölçüm",
      "row": 50
     }
    },
    {
     "id": "fac_oksuruk_51",
     "cause": "Yüksek kabin CO₂ maruziyeti",
     "measures": [
      "cabin_ppco2"
     ],
     "role": "Çevresel maruziyet",
     "interpretation": "Kabin kayıtları öksürüğün başladığı ve sürdüğü dönemle karşılaştırılır.",
     "evidence": "Uzay görevi",
     "note": "NASA: Geçmiş görevlerde yükselmiş CO₂ ile birlikte kronik öksürük bildirildi. Bu sınırlı kanıt her kısa süreli öksürüğe genellenemez.",
     "src": {
      "file": "Astronot_Sagligi_Belirti_Olcum.xlsx",
      "sheet": "Belirti ve ölçüm",
      "row": 51
     }
    }
   ]
  },
  {
   "id": "gogus_agrisi",
   "name": "Göğüs ağrısı",
   "group": "solunum_ve_gogus",
   "card": {
    "first": {
     "text": "Eforu bırak ve bir ekip arkadaşını yanına çağır. Ani ve geçmeyen ağrı, baskı, terleme, nefes darlığı veya bayılacak gibi olma varsa ekip arkadaşı hemen yanında kalsın, başlangıcı kaydetsin, yanıt ve solunumu izlesin.",
     "src": {
      "file": "Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx",
      "sheet": "Belirti kartları",
      "row": 24,
      "col": "C"
     }
    },
    "next": {
     "text": "Normal nabız veya SpO₂ nedeniyle bekleme. Yanıt veya normal solunum kaybolursa Bayılma kartına geç. Aspirin veya oksijen bu genel karttan otomatik başlatılmaz.",
     "src": {
      "file": "Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx",
      "sheet": "Belirti kartları",
      "row": 24,
      "col": "D"
     }
    },
    "sourceUrls": [
     "https://www.nhs.uk/symptoms/chest-pain/",
     "https://cpr.heart.org/en/resuscitation-science/2024-first-aid-guidelines",
     "https://www.fda.gov/medical-devices/products-and-medical-procedures/pulse-oximeters",
     "https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/adult-basic-life-support/"
    ]
   },
   "links": [
    {
     "id": "lnk_gogus_agrisi_46",
     "measures": [
      "body_temp"
     ],
     "dataSource": "İstek üzerine manuel ölçüm",
     "where": "İlgili belirti kartı",
     "when": "İlk güvenlik adımından sonra, kişi stabilse ve ağrı öksürük veya soluk almakla artıyorsa.",
     "role": "Takip",
     "cardEffect": "Eşlik eden sıcaklığı kaydet. Normal sıcaklık veya satürasyon acil göğüs ağrısı adımını kapatmaz.",
     "src": {
      "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
      "sheet": "Belirti–ölçüm eşleştirmesi",
      "row": 46
     }
    }
   ],
   "factors": [
    {
     "id": "fac_gogus_agrisi_52",
     "cause": "Akciğer enfeksiyonu, örneğin zatürre",
     "measures": [
      "body_temp"
     ],
     "role": "Özgül olmayan gösterge",
     "interpretation": "Özellikle nefes alırken veya öksürürken hissedilen ağrıya ateşin eşlik edip etmediği değerlendirilir.",
     "evidence": "Yeryüzü tıbbı",
     "note": "CDC: Nefes alırken veya öksürürken göğüs ağrısı ve ateş zatürrede görülebilir.",
     "src": {
      "file": "Astronot_Sagligi_Belirti_Olcum.xlsx",
      "sheet": "Belirti ve ölçüm",
      "row": 52
     }
    }
   ]
  },
  {
   "id": "carpinti",
   "name": "Çarpıntı",
   "group": "solunum_ve_gogus",
   "card": {
    "first": {
     "text": "Riskli işi durdur. Başlangıç saatini, süreyi ve hazırsa belirti anındaki nabzı kaydet.",
     "src": {
      "file": "Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx",
      "sheet": "Belirti kartları",
      "row": 25,
      "col": "C"
     }
    },
    "next": {
     "text": "Göğüs ağrısı, nefes darlığı veya bayılacak gibi olma varsa ilgili karta hemen geç. Nabız sayısından ritim tanısı koyma veya ilaç seçme. Tekrarlarsa her atağın süresini ve eşlik eden belirtileri kaydet.",
     "src": {
      "file": "Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx",
      "sheet": "Belirti kartları",
      "row": 25,
      "col": "D"
     }
    },
    "sourceUrls": [
     "https://www.nhs.uk/symptoms/heart-palpitations/",
     "https://www.nhs.uk/conditions/arrhythmia/"
    ]
   },
   "links": [
    {
     "id": "lnk_carpinti_47",
     "measures": [
      "pulse"
     ],
     "dataSource": "Kişisel ölçüm · cihaz veya manuel giriş",
     "where": "İlgili belirti kartı",
     "when": "Atak sırasında, hazırsa.",
     "role": "Takip",
     "cardEffect": "Nabız, atak başlangıcı ve ölçüm saati birlikte gösterilir. Nabız hızı ritim tanısı vermez.",
     "src": {
      "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
      "sheet": "Belirti–ölçüm eşleştirmesi",
      "row": 47
     }
    },
    {
     "id": "lnk_carpinti_48",
     "measures": [
      "glucose"
     ],
     "dataSource": "İstek üzerine manuel ölçüm",
     "where": "İlgili belirti kartı",
     "when": "Durum stabilse ve düşük glukoz olasılığı değerlendirilirken.",
     "role": "Koşullu adım",
     "cardEffect": "Ortak düşük glukoz kuralı sağlanırsa ek adım açılır. Göğüs ağrısı, nefes darlığı veya baygınlık hissinde acil adım önce gelir.",
     "src": {
      "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
      "sheet": "Belirti–ölçüm eşleştirmesi",
      "row": 48
     }
    }
   ],
   "factors": [
    {
     "id": "fac_carpinti_53",
     "cause": "Kalp hızında belirgin değişiklik",
     "measures": [
      "pulse"
     ],
     "role": "Fizyolojik gösterge",
     "interpretation": "Belirti sırasında alınan nabız sayısı hız değişimini gösterir. Normal hız, ritim düzensizliğini dışlamaz.",
     "evidence": "Yeryüzü tıbbı",
     "note": "NHS: Hızlı veya düzensiz kalp atımları çarpıntı şeklinde hissedilebilir.",
     "src": {
      "file": "Astronot_Sagligi_Belirti_Olcum.xlsx",
      "sheet": "Belirti ve ölçüm",
      "row": 53
     }
    },
    {
     "id": "fac_carpinti_54",
     "cause": "Düşük kan şekeri",
     "measures": [
      "glucose",
      "log_meal"
     ],
     "role": "Etkenin ölçümü + bağlam",
     "interpretation": "Çarpıntı sırasında ölçülen glukozda düşüklük değerlendirilir. Son öğün saati ek bağlam sağlar.",
     "evidence": "Yeryüzü tıbbı",
     "note": "NHS: Çarpıntı hipoglisemide görülebilir. Kaynak özellikle diyabet tedavisi bağlamındadır.",
     "src": {
      "file": "Astronot_Sagligi_Belirti_Olcum.xlsx",
      "sheet": "Belirti ve ölçüm",
      "row": 54
     }
    },
    {
     "id": "fac_carpinti_55",
     "cause": "Yetersiz uyku",
     "measures": [
      "log_sleep"
     ],
     "role": "Öz bildirim",
     "interpretation": "Önceki gecelerin bildirilen uyku süresi ve kalitesi belirtinin zamanıyla karşılaştırılır.",
     "evidence": "Yeryüzü tıbbı",
     "note": "NHS: Yetersiz uyku, çarpıntının olası tetikleyicilerindendir.",
     "src": {
      "file": "Astronot_Sagligi_Belirti_Olcum.xlsx",
      "sheet": "Belirti ve ölçüm",
      "row": 55
     }
    }
   ]
  },
  {
   "id": "bulanik_gorme",
   "name": "Bulanık görme",
   "group": "gorme_ve_burun",
   "card": {
    "first": {
     "text": "Görüş gerektiren işi durdur. Stabilse tansiyonu veya parmak ucu glukozunu kaydet.",
     "src": {
      "file": "Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx",
      "sheet": "Belirti kartları",
      "row": 26,
      "col": "C"
     }
    },
    "next": {
     "text": "Görme birden bozulduysa, özellikle denge, konuşma veya güç değişikliği de varsa ölçüm bekleme. Ekip arkadaşı yanında kalsın, başlangıcı kaydetsin ve Bilinç bulanıklığı kartındaki kontrolleri yapsın.",
     "src": {
      "file": "Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx",
      "sheet": "Belirti kartları",
      "row": 26,
      "col": "D"
     }
    },
    "sourceUrls": [
     "https://www.cdc.gov/stroke/signs-symptoms/",
     "https://www.nhs.uk/conditions/vision-loss/",
     "https://www.nhs.uk/conditions/low-blood-sugar-hypoglycaemia/",
     "https://www.nhs.uk/conditions/low-blood-pressure-hypotension/"
    ]
   },
   "links": [
    {
     "id": "lnk_bulanik_gorme_49",
     "measures": [
      "bp"
     ],
     "dataSource": "İstek üzerine manuel ölçüm",
     "where": "İlgili belirti kartı",
     "when": "Kişi stabilse, görme değişikliğine yakın zamanda.",
     "role": "Takip",
     "cardEffect": "Değeri kaydet. Ani görme değişikliğinde nörolojik acil adımı geciktirme.",
     "src": {
      "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
      "sheet": "Belirti–ölçüm eşleştirmesi",
      "row": 49
     }
    },
    {
     "id": "lnk_bulanik_gorme_50",
     "measures": [
      "glucose"
     ],
     "dataSource": "İstek üzerine manuel ölçüm",
     "where": "İlgili belirti kartı",
     "when": "Kişi stabilse veya ilk acil adımı geciktirmeden alınabiliyorsa.",
     "role": "Koşullu adım",
     "cardEffect": "Değeri göster. Uygunsa ortak düşük glukoz adımı eklenir. Ani görme değişikliğinde acil adım önde kalır.",
     "src": {
      "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
      "sheet": "Belirti–ölçüm eşleştirmesi",
      "row": 50
     }
    }
   ],
   "factors": [
    {
     "id": "fac_bulanik_gorme_56",
     "cause": "Düşük kan şekeri",
     "measures": [
      "glucose",
      "log_meal"
     ],
     "role": "Etkenin ölçümü + bağlam",
     "interpretation": "Görme bulanıklığı sırasında glukoz düşüklüğü değerlendirilir. Son öğün saati bağlam sağlar.",
     "evidence": "Yeryüzü tıbbı",
     "note": "NHS: Düşük kan şekerinde bulanık görme görülebilir.",
     "src": {
      "file": "Astronot_Sagligi_Belirti_Olcum.xlsx",
      "sheet": "Belirti ve ölçüm",
      "row": 56
     }
    },
    {
     "id": "fac_bulanik_gorme_57",
     "cause": "Düşük tansiyon",
     "measures": [
      "bp"
     ],
     "role": "Etkenin ölçümü",
     "interpretation": "Belirtiye yakın manşon ölçümü eşlik eden tansiyon düşüklüğünü değerlendirmeye yardım eder.",
     "evidence": "Yeryüzü tıbbı",
     "note": "NHS: Bulanık görme düşük tansiyon belirtileri arasındadır.",
     "src": {
      "file": "Astronot_Sagligi_Belirti_Olcum.xlsx",
      "sheet": "Belirti ve ölçüm",
      "row": 57
     }
    },
    {
     "id": "fac_bulanik_gorme_58",
     "cause": "Yüksek kabin CO₂ maruziyeti",
     "measures": [
      "cabin_ppco2"
     ],
     "role": "Çevresel maruziyet",
     "interpretation": "Belirti başlangıcı kabin CO₂ kayıtlarıyla karşılaştırılır. Ölçüm kabin havasına aittir.",
     "evidence": "Uzay görevi",
     "note": "NASA: Geçmiş görevlerde yükselmiş CO₂ ile birlikte bulanık görme bildirildi. Kanıt sınırlıdır.",
     "src": {
      "file": "Astronot_Sagligi_Belirti_Olcum.xlsx",
      "sheet": "Belirti ve ölçüm",
      "row": 58
     }
    }
   ]
  },
  {
   "id": "burun_tikanikligi",
   "name": "Burun tıkanıklığı",
   "group": "gorme_ve_burun",
   "card": {
    "first": {
     "text": "Hafifse dinlen ve sıvı alımını sürdür. Ateşi ve eşlik eden belirtileri kaydet.",
     "src": {
      "file": "Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx",
      "sheet": "Belirti kartları",
      "row": 27,
      "col": "C"
     }
    },
    "next": {
     "text": "Kendi kendine antibiyotik başlama. Nefes darlığı gelişirse Nefes darlığı kartına geç.",
     "src": {
      "file": "Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx",
      "sheet": "Belirti kartları",
      "row": 27,
      "col": "D"
     }
    },
    "sourceUrls": [
     "https://www.nasa.gov/wp-content/uploads/2025/09/ochmo-mtb-004-space-adaptation-sickness-sas.pdf",
     "https://www.nhs.uk/conditions/common-cold/",
     "https://www.nhs.uk/symptoms/shortness-of-breath/"
    ]
   },
   "links": [
    {
     "id": "lnk_burun_tikanikligi_51",
     "measures": [
      "body_temp"
     ],
     "dataSource": "İstek üzerine manuel ölçüm",
     "where": "İlgili belirti kartı",
     "when": "Ateş şüphesinde.",
     "role": "Takip",
     "cardEffect": "Ateşin eşlik edip etmediğini göster. Ölçüm, soğuk algınlığıyla uzaya uyumu ayırt etmez.",
     "src": {
      "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
      "sheet": "Belirti–ölçüm eşleştirmesi",
      "row": 51
     }
    }
   ],
   "factors": [
    {
     "id": "fac_burun_tikanikligi_59",
     "cause": "Viral üst solunum yolu enfeksiyonu",
     "measures": [
      "body_temp"
     ],
     "role": "Özgül olmayan gösterge",
     "interpretation": "Burun tıkanıklığına ateş eşlik edip etmediği değerlendirilir. Erişkinlerde ateş hafif olabilir veya görülmeyebilir.",
     "evidence": "Yeryüzü tıbbı",
     "note": "CDC: Soğuk algınlığında burun tıkanıklığı ve bazen ateş görülür.",
     "src": {
      "file": "Astronot_Sagligi_Belirti_Olcum.xlsx",
      "sheet": "Belirti ve ölçüm",
      "row": 59
     }
    }
   ]
  },
  {
   "id": "burun_kanamasi",
   "name": "Burun kanaması",
   "group": "gorme_ve_burun",
   "card": {
    "first": {
     "text": "Yeryüzü ilk yardımı: Burnun yumuşak kısmını 10–15 dakika kesintisiz sık. Ekip arkadaşı süreyi tutsun ve solunumu izlesin. Mikro yerçekiminde vücut konumu ve kanın kontrolü ayrıca doğrulanmalı.",
     "src": {
      "file": "Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx",
      "sheet": "Belirti kartları",
      "row": 28,
      "col": "C"
     }
    },
    "next": {
     "text": "Kanama fazlaysa veya sürüyorsa ya da nefes darlığı veya baygınlık hissi gelişirse ekip arkadaşı yanında kalsın, solunum ve yanıtı izlesin, ilgili karta geçsin. Kanama durur durmaz burnunu sümkürme.",
     "src": {
      "file": "Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx",
      "sheet": "Belirti kartları",
      "row": 28,
      "col": "D"
     }
    },
    "sourceUrls": [
     "https://www.nhs.uk/conditions/nosebleed/",
     "https://cpr.heart.org/en/resuscitation-science/2024-first-aid-guidelines"
    ]
   },
   "links": [
    {
     "id": "lnk_burun_kanamasi_52",
     "measures": [],
     "dataSource": "—",
     "where": "İlgili belirti kartı",
     "when": "İlk yardım için ölçüm beklenmez.",
     "role": "Ölçüm gerekmiyor",
     "cardEffect": "Kart kanamanın miktarı, sürmesi ve solunum durumuna göre ilerler. Süre takibi yapılabilir.",
     "src": {
      "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
      "sheet": "Belirti–ölçüm eşleştirmesi",
      "row": 52
     }
    }
   ],
   "factors": [
    {
     "id": "fac_burun_kanamasi_60",
     "cause": "—",
     "measures": [],
     "role": "Uygun ölçüm yok",
     "interpretation": "Nedeni değerlendirmeye yardımcı olan mevcut bir ölçüm yok.",
     "evidence": "Yeryüzü tıbbı",
     "note": "Mayo Clinic: Burun mukozasının kuruması kanamayı kolaylaştırır. Tek tansiyon ölçümü kanamanın nedenini değerlendirmek için yeterli bir dayanak sağlamaz.",
     "src": {
      "file": "Astronot_Sagligi_Belirti_Olcum.xlsx",
      "sheet": "Belirti ve ölçüm",
      "row": 60
     }
    }
   ]
  },
  {
   "id": "idrar_yapamama",
   "name": "İdrar yapamama",
   "group": "idrar",
   "card": {
    "first": {
     "text": "Birden hiç idrar yapamıyorsan başlangıç saatini ve alt karın ağrısı varsa bunu kaydet. Ekip arkadaşı yanında kalsın ve varsa eğitimli sağlık sorumlusunu ve uygun ekipmanı hazırlasın.",
     "src": {
      "file": "Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx",
      "sheet": "Belirti kartları",
      "row": 29,
      "col": "C"
     }
    },
    "next": {
     "text": "Fazladan su içip sonucu bekleme. Akut retansiyonda mesanenin boşaltılması gerekebilir. Kateter işlemi eğitimli kişi ve uygun ekipman gerektirir. Bunlar yoksa bu genel kartta doğrulanmış bir boşaltma adımı yoktur.",
     "src": {
      "file": "Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx",
      "sheet": "Belirti kartları",
      "row": 29,
      "col": "D"
     }
    },
    "sourceUrls": [
     "https://www.niddk.nih.gov/health-information/urologic-diseases/urinary-retention/definition-facts",
     "https://www.niddk.nih.gov/health-information/urologic-diseases/urinary-retention/treatment"
    ]
   },
   "links": [
    {
     "id": "lnk_idrar_yapamama_53",
     "measures": [],
     "dataSource": "—",
     "where": "İlgili belirti kartı",
     "when": "Ani ve tam idrar yapamamada ölçüm beklenmez.",
     "role": "Ölçüm gerekmiyor",
     "cardEffect": "Başlangıç ve eşlik eden ağrı kaydedilir. Sıvı tüketimi mesanenin boşalıp boşalmadığını göstermez.",
     "src": {
      "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
      "sheet": "Belirti–ölçüm eşleştirmesi",
      "row": 53
     }
    }
   ],
   "factors": [
    {
     "id": "fac_idrar_yapamama_61",
     "cause": "—",
     "measures": [],
     "role": "Uygun ölçüm yok",
     "interpretation": "Nedeni değerlendirmeye yardımcı olan mevcut bir ölçüm yok.",
     "evidence": "Yeryüzü tıbbı",
     "note": "NIDDK: İdrar retansiyonu mesanenin boşaltılamamasıdır. Sıvı tüketimi, mesanenin boşalıp boşalmadığını göstermez.",
     "src": {
      "file": "Astronot_Sagligi_Belirti_Olcum.xlsx",
      "sheet": "Belirti ve ölçüm",
      "row": 61
     }
    }
   ]
  },
  {
   "id": "idrar_kacirma",
   "name": "İdrar kaçırma",
   "group": "idrar",
   "card": {
    "first": {
     "text": "Olayın saatini ve yeni sırt ağrısı, kasık çevresinde uyuşma, bacak güçsüzlüğü veya idrar yapma güçlüğü olup olmadığını kaydet.",
     "src": {
      "file": "Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx",
      "sheet": "Belirti kartları",
      "row": 30,
      "col": "C"
     }
    },
    "next": {
     "text": "Bu belirtilerden biri yeni başladıysa Sırt ağrısı veya İdrar yapamama kartındaki acil adıma geç. Tek kaçırma olayına dayanarak sıvı alımını kısıtlama.",
     "src": {
      "file": "Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx",
      "sheet": "Belirti kartları",
      "row": 30,
      "col": "D"
     }
    },
    "sourceUrls": [
     "https://www.nhs.uk/conditions/back-pain/",
     "https://www.niddk.nih.gov/health-information/urologic-diseases/bladder-control-problems/symptoms-causes",
     "https://www.nhs.uk/conditions/urinary-incontinence/treatment/"
    ]
   },
   "links": [
    {
     "id": "lnk_idrar_kacirma_54",
     "measures": [],
     "dataSource": "—",
     "where": "İlgili belirti kartı",
     "when": "İlk değerlendirme için ölçüm beklenmez.",
     "role": "Ölçüm gerekmiyor",
     "cardEffect": "Yeni sırt ağrısı, uyuşma, bacak güçsüzlüğü veya idrar yapma güçlüğü varsa ilgili kart açılır.",
     "src": {
      "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
      "sheet": "Belirti–ölçüm eşleştirmesi",
      "row": 54
     }
    }
   ],
   "factors": [
    {
     "id": "fac_idrar_kacirma_62",
     "cause": "—",
     "measures": [],
     "role": "Uygun ölçüm yok",
     "interpretation": "Nedeni değerlendirmeye yardımcı olan mevcut bir ölçüm yok.",
     "evidence": "Yeryüzü tıbbı",
     "note": "NIDDK: Kaçırmanın birden fazla nedeni vardır. Tek glukoz ölçümü veya tahmini sıvı tüketimi kaçırmanın mekanizmasını belirlemek için yeterli değildir.",
     "src": {
      "file": "Astronot_Sagligi_Belirti_Olcum.xlsx",
      "sheet": "Belirti ve ölçüm",
      "row": 62
     }
    }
   ]
  }
 ],
 "commonSteps": [
  {
   "id": "cs_tum_kartlar",
   "condition": "Tüm kartlar",
   "first": "Acil belirti varsa ölçümü bekleme. Hazır ölçümün saatini kaydet. Sensör veri vermiyorsa eski değeri güncel kabul etme.",
   "next": "Ani bilinç değişikliği, yanıtsızlık veya ciddi solunum güçlüğünde ilgili kartın ilk adımını hemen başlat.",
   "src": {
    "file": "Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx",
    "sheet": "Ortak adımlar",
    "row": 4
   }
  },
  {
   "id": "cs_dusuk_glukoz",
   "condition": "Düşük glukoz",
   "first": "Kişi uyanıksa, güvenle yutabiliyorsa ve önceden belirlenmiş hipoglisemi planı varsa hızlı etkili karbonhidrat al ve plandaki sürede tekrar ölç. NHS diyabet rehberinde bu süre 10–15 dakikadır.",
   "next": "Güvenle yutamayan kişiye glukoz verme. Ekip arkadaşı yanıtı ve solunumu kontrol etsin ve Bayılma kartına geçsin.",
   "src": {
    "file": "Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx",
    "sheet": "Ortak adımlar",
    "row": 5
   }
  },
  {
   "id": "cs_resmi_kabin_alarmi",
   "condition": "Resmî kabin alarmı",
   "first": "Diğer ekip üyelerini uyar; belirti girişi veya kişisel ölçüm bekleme. Resmî araç göstergesindeki alarm türünü doğrula.",
   "next": "Maske, güvenli bölge, tahliye ve sistem kontrol adımları araç tipine bağlıdır. Bu genel kart, belirli bir rota veya ekipman komutu içermez.",
   "src": {
    "file": "Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx",
    "sheet": "Ortak adımlar",
    "row": 6
   }
  },
  {
   "id": "cs_tibbi_uygulama_siniri",
   "condition": "Tıbbi uygulama sınırı",
   "first": "İleri işlemlerde eğitimli ekip üyesi ve uygun donanımın bulunması gerekir.",
   "next": "Mikro yerçekiminde CPR tekniği ve sonlandırma kararı, burun kanamasında konum ve kan kontrolü, oksijen veya ilaç uygulaması ve kateter için araca özgü ayrıntılar doğrulanmadı.",
   "src": {
    "file": "Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx",
    "sheet": "Ortak adımlar",
    "row": 7
   }
  }
 ],
 "decisionRules": [
  {
   "id": "dr_01",
   "condition": "Acil belirti veya birden fazla kart açılması",
   "behaviour": "Acil eylemi ölçüm isteminden önce göster. Normal, eksik veya eski SpO₂, tansiyon ya da nabız bu eylemi gizlemez. Ekip arkadaşına yönelik ilk adım görünür kalır.",
   "limit": "Örn. şiddetli nefes darlığı + SpO₂ yok → nefes darlığının ilk adımı hemen görünür.",
   "src": {
    "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
    "sheet": "Karar kuralları",
    "row": 4
   }
  },
  {
   "id": "dr_02",
   "condition": "Resmî araç alarmı",
   "behaviour": "Araçtan doğrulanmış alarmı üst sırada göster. Ekip diğer mürettebatı uyarır. Belirti girişi ve kişisel ölçüm beklenmez. Acil tıbbi belirti varsa ilgili yerel adım da görünür.",
   "limit": "Kabin grafiğindeki tek anormal değer otomatik tahliye, maske veya ekipman komutuna dönüşmez.",
   "src": {
    "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
    "sheet": "Karar kuralları",
    "row": 5
   }
  },
  {
   "id": "dr_03",
   "condition": "Kabin eğiliminde değişim, resmî alarm doğrulanmamış",
   "behaviour": "Güvenilir zaman serisini ve ölçüm saatlerini göster. Uygunsa araç atmosfer göstergesini kontrol etme adımını aç. Alarmla ilgili durum bilinmiyorsa bunu açıkça belirt.",
   "limit": "Örn. baş ağrısı + ppCO₂ artışı → eğilim + kontrol adımı. Bireysel neden veya tedavi çıkarılmaz.",
   "src": {
    "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
    "sheet": "Karar kuralları",
    "row": 6
   }
  },
  {
   "id": "dr_04",
   "condition": "Düşük glukoz adımı",
   "behaviour": "Güncel glukoz değeri, kişiye tanımlı planın koşullarını karşılıyor ve kişi uyanık ve güvenle yutabiliyorsa, planın hızlı etkili karbonhidrat ve yeniden ölçüm adımı açılır.",
   "limit": "Güvenli yutma yoksa ağızdan adım açılmaz. Plan veya güncel ölçüm yoksa sayısal eşik ve doz uydurulmaz. Acil eylem öne alınır.",
   "src": {
    "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
    "sheet": "Karar kuralları",
    "row": 7
   }
  },
  {
   "id": "dr_05",
   "condition": "Ölçüm yok, eski veya geçersiz",
   "behaviour": "Son geçerli saati ve veri durumunu göster. Eski değer geçmişte kalır. Değerin güncelliği, kaynak ve belirtiye ait zaman aralığına göre değerlendirilir.",
   "limit": "Güncellik aralığı, veri kaynağına ve görev ayarına göre belirlenir. Aralık tanımlı değilse yalnızca zamanı göster ve otomatik karar verme.",
   "src": {
    "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
    "sheet": "Karar kuralları",
    "row": 8
   }
  },
  {
   "id": "dr_06",
   "condition": "Zaman eşleşmesi ve takip",
   "behaviour": "Belirtinin başlangıç saatini ölçüm saatinden ayrı kaydet. Belirti öncesi, sırası ve sonrası kayıtları ayır. Çevresel değişimleri zaman serisi olarak göster.",
   "limit": "Birlikte ortaya çıkması neden ilişkisini doğrulamaz. Örn. çarpıntı geçtikten sonraki nabız, atak sırasındaki ölçüm olarak etiketlenmez.",
   "src": {
    "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
    "sheet": "Karar kuralları",
    "row": 9
   }
  },
  {
   "id": "dr_07",
   "condition": "Ölçüm gerekmiyor",
   "behaviour": "İlgili kartı doğrudan aç. Ölçüm alanını zorunlu yapma. Gerekirse başlangıç zamanını ve eşlik eden belirtileri kaydet.",
   "limit": "Örn. ani ve tam idrar yapamamada değerlendirme bir sıvı kaydını veya herhangi bir sensörü beklemez.",
   "src": {
    "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
    "sheet": "Karar kuralları",
    "row": 10
   }
  },
  {
   "id": "dr_08",
   "condition": "Çevrimdışı çalışma",
   "behaviour": "Kart metnini, kuralları ve erişilebilir ölçüm geçmişini cihazda sakla. Yeni yerel kayıtları çevrimdışı ekle. İnternet gerektiren kaynak bağlantıları kanıt içindir.",
   "limit": "Dünya ile iletişim kesilmesi ve sensör verisinin kesilmesi ayrı durumlardır. İkisi birden olsa bile kartın ilk adımı açılır.",
   "src": {
    "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
    "sheet": "Karar kuralları",
    "row": 11
   }
  }
 ],
 "measureMap": [
  {
   "measure": "cabin_pressure",
   "name": "Kabin basıncı",
   "dataSource": "Otomatik · kabin telemetrisi",
   "usage": "Ana arayüzde son değer, saat ve zaman serisi. Kulak ağrısı gibi ilgili kartlarda olay çevresindeki eğilim.",
   "src": {
    "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
    "sheet": "Ölçüm haritası",
    "row": 4
   }
  },
  {
   "measure": "cabin_ppo2",
   "name": "ppO₂",
   "dataSource": "Otomatik · kabin telemetrisi",
   "usage": "Kabin oksijeninin kısmi basıncı. İlgili kartta çevresel bağlam veya araç göstergesini doğrulama.",
   "src": {
    "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
    "sheet": "Ölçüm haritası",
    "row": 5
   }
  },
  {
   "measure": "cabin_ppco2",
   "name": "ppCO₂",
   "dataSource": "Otomatik · kabin telemetrisi",
   "usage": "Kabin CO₂ kısmi basıncı. İlgili kartta olayla aynı dönemdeki eğilim. Kandaki CO₂ için kullanılmaz.",
   "src": {
    "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
    "sheet": "Ölçüm haritası",
    "row": 6
   }
  },
  {
   "measure": "Kabin bağıl nemi (%RH)",
   "name": "Kabin bağıl nemi (%RH)",
   "dataSource": "Simülasyon / kabin sensörü",
   "usage": "Güncel değer, zaman damgası ve eğilim gösterilir. Kabin sıcaklığıyla birlikte değerlendirilir. Burun kanaması ve burun tıkanıklığı kartlarında ilgili olduğunda çevresel bağlam olarak gösterilir; nedeni doğrulamaz.",
   "src": {
    "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
    "sheet": "Ölçüm haritası",
    "row": 7
   }
  },
  {
   "measure": "Kabin sıcaklığı (°C)",
   "name": "Kabin sıcaklığı (°C)",
   "dataSource": "Simülasyon / kabin sensörü",
   "usage": "Güncel değer, zaman damgası ve eğilim gösterilir. Bağıl nem ile birlikte kabinin termal koşullarını değerlendirmek için kullanılır. Vücut sıcaklığından ayrı tutulur.",
   "src": {
    "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
    "sheet": "Ölçüm haritası",
    "row": 8
   }
  },
  {
   "measure": "pulse",
   "name": "Nabız",
   "dataSource": "Kişisel cihaz bağlantısı varsa otomatik; yoksa manuel",
   "usage": "Belirtiyle eşzamanlı kayıt varsa göster. Örnek: çarpıntı atağı.",
   "src": {
    "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
    "sheet": "Ölçüm haritası",
    "row": 9
   }
  },
  {
   "measure": "spo2",
   "name": "SpO₂",
   "dataSource": "Kişisel cihaz bağlantısı varsa otomatik; yoksa manuel",
   "usage": "Güncel ve güvenilir değer varsa göster. Örnek: nefes darlığında izlem.",
   "src": {
    "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
    "sheet": "Ölçüm haritası",
    "row": 10
   }
  },
  {
   "measure": "resp_rate",
   "name": "Solunum sayısı",
   "dataSource": "Manuel · ekip üyesi sayımı",
   "usage": "İlk adımı geciktirmeden istenir. Örnek: nefes darlığı.",
   "src": {
    "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
    "sheet": "Ölçüm haritası",
    "row": 11
   }
  },
  {
   "measure": "bp",
   "name": "Tansiyon",
   "dataSource": "Manuel · manşonla ölçüm",
   "usage": "Durum stabilse ve ilgili kart ölçümü öneriyorsa istenir. Örnek: baş dönmesi.",
   "src": {
    "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
    "sheet": "Ölçüm haritası",
    "row": 12
   }
  },
  {
   "measure": "body_temp",
   "name": "Vücut sıcaklığı",
   "dataSource": "Manuel · termometre",
   "usage": "Ateşin eşlik edip etmediği yararlıysa istenir. Örnek: ateş şüphesiyle birlikte öksürük.",
   "src": {
    "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
    "sheet": "Ölçüm haritası",
    "row": 13
   }
  },
  {
   "measure": "glucose",
   "name": "Parmak ucu kan şekeri",
   "dataSource": "Manuel · glukometre",
   "usage": "Ölçüm istemi kişisel plana bağlıdır. Ani bilinç değişikliğinde ilk yardımı geciktirmiyorsa eğitimli ekip üyesi ölçebilir.",
   "src": {
    "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
    "sheet": "Ölçüm haritası",
    "row": 14
   }
  },
  {
   "measure": "log_sleep",
   "name": "Uyku süresi ve kalitesi",
   "dataSource": "Öz bildirim · uyku dönemi kaydı",
   "usage": "Önceki gece veya ilgili uyku dönemi kartta görünür. Örnek: gündüz uykululuğu.",
   "src": {
    "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
    "sheet": "Ölçüm haritası",
    "row": 15
   }
  },
  {
   "measure": "log_fluid",
   "name": "Sıvı tüketimi",
   "dataSource": "Öz bildirim · yaklaşık tüketim",
   "usage": "İlgili zaman aralığındaki kayıt gösterilir. Kayıt yoksa sıfır kabul edilmez.",
   "src": {
    "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
    "sheet": "Ölçüm haritası",
    "row": 16
   }
  },
  {
   "measure": "log_meal",
   "name": "Son öğün saati",
   "dataSource": "Öz bildirim · öğün saati",
   "usage": "İlgili kart glukoz olayından önceki son öğünü veya iştahsızlıkta son öğün kaydını gösterir.",
   "src": {
    "file": "Astronot_Sagligi_Olcum_Haritasi.xlsx",
    "sheet": "Ölçüm haritası",
    "row": 17
   }
  }
 ],
 "personal": [
  {
   "id": "N01",
   "measure": "Nabız · atım/dk",
   "kind": "Referans",
   "info": "Dinlenmiş, sakin ve kendini iyi hisseden yetişkinde 60–100 atım/dk. Uyku, antrenman ve ilaçlar kişisel değeri değiştirebilir.",
   "app": "60 ≤ nabız ≤ 100 yalnızca bu bağlamda referans içidir; ciddi belirtileri dışlamaz.",
   "evidence": "Yeryüzü tıbbı; uygulama sütunu prototip uyarlamasıdır.",
   "src": {
    "file": "Kisisel_Olcumler_Referans_ve_Kurallar.xlsx",
    "sheet": "Ölçüm bilgileri",
    "row": 6
   }
  },
  {
   "id": "N02",
   "measure": "Nabız · atım/dk",
   "kind": "Referans dışı",
   "info": "Dinlenmede <60 veya >100 referans dışıdır. Atletlerde düşük nabız fizyolojik olabilir; tek sayı ritim tanısı değildir.",
   "app": "Belirti yoksa dinlenme koşulunu ve tekniği kontrol edip yeniden ölç. Salt bu sınırlarla acil durum veya ilaç kararı verme.",
   "evidence": "Yeryüzü tıbbı; uygulama sütunu prototip uyarlamasıdır.",
   "src": {
    "file": "Kisisel_Olcumler_Referans_ve_Kurallar.xlsx",
    "sheet": "Ölçüm bilgileri",
    "row": 7
   }
  },
  {
   "id": "N03",
   "measure": "Nabız · atım/dk",
   "kind": "Ölçüm ve tekrar",
   "info": "Rutin dinlenme ölçümü öncesi 5 dakika dinlen. Bilekte işaret ve orta parmakla nabzı bul; tam 60 saniye say. Özellikle düzensizse kısa sayımı çarparak tahmin etme.",
   "app": "Atak sırasında hazır ölçümü ve zamanı kaydet; önce 5 dakika beklemek şart değildir. Dinlenme ölçümü ile atak ölçümünü ayrı etiketle.",
   "evidence": "Yeryüzü tıbbı; uygulama sütunu prototip uyarlamasıdır.",
   "src": {
    "file": "Kisisel_Olcumler_Referans_ve_Kurallar.xlsx",
    "sheet": "Ölçüm bilgileri",
    "row": 8
   }
  },
  {
   "id": "N04",
   "measure": "Nabız · atım/dk",
   "kind": "Acil belirti / eylem",
   "info": "Süren çarpıntı veya çarpıntıyla göğüs ağrısı, nefes darlığı, bayılma hissi/bayılma acil değerlendirme gerektirir.",
   "app": "Riskli işi durdur, güvenli biçimde sabitlen; ekip arkadaşı yanıtı ve solunumu izlesin. Uygulama ilgili belirti adımlarını doğrudan göstersin. Nabız normal diye adımı kapatma.",
   "evidence": "Yeryüzü tıbbı; uygulama sütunu prototip uyarlamasıdır.",
   "src": {
    "file": "Kisisel_Olcumler_Referans_ve_Kurallar.xlsx",
    "sheet": "Ölçüm bilgileri",
    "row": 9
   }
  },
  {
   "id": "N05",
   "measure": "Nabız · atım/dk",
   "kind": "Sınır ve izlem",
   "info": "Kişisel bazale göre belirgin değişim ve tekrar eden ataklar önemlidir. İncelenen kaynaklardan tüm yetişkinler için tek bir sayısal acil nabız sınırı çıkarılamaz.",
   "app": "Atak başlangıcı, süresi, ölçüm zamanı ve eşlik eden belirtileri sakla. Dinlenmede tekrar hâlâ referans dışıysa izlem uyarısını sürdür; otomatik ritim tanısı üretme.",
   "evidence": "Yeryüzü tıbbı; uygulama sütunu prototip uyarlamasıdır.",
   "src": {
    "file": "Kisisel_Olcumler_Referans_ve_Kurallar.xlsx",
    "sheet": "Ölçüm bilgileri",
    "row": 10
   }
  },
  {
   "id": "S01",
   "measure": "SpO₂ · %",
   "kind": "Referans",
   "info": "Çoğu sağlıklı kişide %95–100. Akciğer/kalp hastalığı ve daha düşük çevresel oksijen koşulları yorumu değiştirebilir.",
   "app": "95 ≤ SpO₂ ≤ 100 referans içi olarak gösterilebilir; normal sonuç ciddi belirtiyi geçersiz kılmaz. Oksijen tedavi hedefiyle karıştırma.",
   "evidence": "Yeryüzü tıbbı; uygulama sütunu prototip uyarlamasıdır.",
   "src": {
    "file": "Kisisel_Olcumler_Referans_ve_Kurallar.xlsx",
    "sheet": "Ölçüm bilgileri",
    "row": 11
   }
  },
  {
   "id": "S02",
   "measure": "SpO₂ · %",
   "kind": "Düşük değer / eylem",
   "info": "MedlinePlus: ≤%92 tıbbi değerlendirme; ≤%88 hemen tıbbi müdahale gerektiren düzey. Bunlar yeryüzü ev izlemi önerileridir, uzay uçuş alarmı değildir.",
   "app": "≤92: işi durdur, ekip arkadaşıyla yanıt/solunumu değerlendir; düşük satürasyon uyarısını aç. ≤88 veya ciddi belirti: acil adımı hemen göster; doğrulama için bekletme. Oksijen akışı bu sayıdan otomatik belirlenmez.",
   "evidence": "Yeryüzü tıbbı; uygulama sütunu prototip uyarlamasıdır.",
   "src": {
    "file": "Kisisel_Olcumler_Referans_ve_Kurallar.xlsx",
    "sheet": "Ölçüm bilgileri",
    "row": 12
   }
  },
  {
   "id": "S03",
   "measure": "SpO₂ · %",
   "kind": "Ara bölge / yorum",
   "info": "%92 üstü ve %95 altı genel sağlıklı referansın dışındadır. Bu aralık tek başına herkes için aynı acil durum anlamına gelmez.",
   "app": "Doğru teknikle yeniden ölç; eğilimi ve belirtileri birlikte göster. Kalıcı düşüşü normal sayma. Bu satır referanslardan türetilmiş arayüz kuralıdır; yayımlanmış uzay eşiği değildir.",
   "evidence": "Yeryüzü tıbbı; uygulama sütunu prototip uyarlamasıdır.",
   "src": {
    "file": "Kisisel_Olcumler_Referans_ve_Kurallar.xlsx",
    "sheet": "Ölçüm bilgileri",
    "row": 13
   }
  },
  {
   "id": "S04",
   "measure": "SpO₂ · %",
   "kind": "Ölçüm ve tekrar",
   "info": "El sıcak ve gevşek olsun; uygun parmak yerleşimi sağla, ojeyi çıkar, hareket etme. Değer sabitlenene kadar bekle. Soğuk, düşük dolaşım ve cilt pigmentasyonu doğruluğu etkileyebilir.",
   "app": "Hatalı yerleşimi düzeltip tekrar ölç. Tek bir anlık sıçramayı kesin sonuç yapma. Sabitlenme için evrensel saniye sayısı yerine cihazın koşullarını kullan.",
   "evidence": "Yeryüzü tıbbı; uygulama sütunu prototip uyarlamasıdır.",
   "src": {
    "file": "Kisisel_Olcumler_Referans_ve_Kurallar.xlsx",
    "sheet": "Ölçüm bilgileri",
    "row": 14
   }
  },
  {
   "id": "S05",
   "measure": "SpO₂ · %",
   "kind": "Sınır / ciddi belirti",
   "info": "Konuşmayı engelleyen solunum güçlüğü, göğüste ağırlık, morarma veya ani kafa karışıklığı ölçümden bağımsız acil bulgulardır.",
   "app": "Eforu durdur; ekip arkadaşı rahat solunabilen konumu korumaya yardım etsin, yanıt ve solunumu izlesin. Normal SpO₂ veya sensör yokluğu acil adımı gizlemez.",
   "evidence": "Yeryüzü tıbbı; uygulama sütunu prototip uyarlamasıdır.",
   "src": {
    "file": "Kisisel_Olcumler_Referans_ve_Kurallar.xlsx",
    "sheet": "Ölçüm bilgileri",
    "row": 15
   }
  },
  {
   "id": "P01",
   "measure": "Tansiyon · mmHg",
   "kind": "Referans ve kategori",
   "info": "AHA sınıflaması: sistolik <120 VE diyastolik <80 normal kategoridir. Bu kategori tek başına alt güvenlik sınırı tanımlamaz.",
   "app": "Önce düşük basınç kuralını da kontrol et; örneğin 80/50 değerini yalnızca <120/<80 olduğu için normal gösterme. Tek okumayla hipertansiyon tanısı koyma.",
   "evidence": "Yeryüzü tıbbı; uygulama sütunu prototip uyarlamasıdır.",
   "src": {
    "file": "Kisisel_Olcumler_Referans_ve_Kurallar.xlsx",
    "sheet": "Ölçüm bilgileri",
    "row": 16
   }
  },
  {
   "id": "P02",
   "measure": "Tansiyon · mmHg",
   "kind": "Yüksek kategoriler",
   "info": "AHA: 120–129 ve diyastolik <80 yükselmiş; sistolik 130–139 VEYA diyastolik 80–89 evre 1; sistolik ≥140 VEYA diyastolik ≥90 evre 2 kategorisidir.",
   "app": "Daha yüksek kategori önceliklidir. Bunlar tekrarlı değerlendirmeye yönelik kategorilerdir; tek ölçümde tanı veya otomatik ilaç komutu değildir. Acil kural ayrı değerlendirilir.",
   "evidence": "Yeryüzü tıbbı; uygulama sütunu prototip uyarlamasıdır.",
   "src": {
    "file": "Kisisel_Olcumler_Referans_ve_Kurallar.xlsx",
    "sheet": "Ölçüm bilgileri",
    "row": 17
   }
  },
  {
   "id": "P03",
   "measure": "Tansiyon · mmHg",
   "kind": "Düşük değer",
   "info": "NHS düşük basıncı <90/60 olarak tanımlar. Blood Pressure UK tek bileşenin düşük olmasının yeterli olduğunu belirtir. Sınırdaki değerlerin yazımı kaynakta farklıdır.",
   "app": "Prototip düşük değer uyarısı: sistolik <90 VEYA diyastolik <60. Tam 90 veya 60 tek başına acil değildir; belirtiler önceliklidir. Baş dönmesi/bayılma varsa işi durdurup sabitlen ve yanıt/solunumu izle.",
   "evidence": "Yeryüzü tıbbı; uygulama sütunu prototip uyarlamasıdır.",
   "src": {
    "file": "Kisisel_Olcumler_Referans_ve_Kurallar.xlsx",
    "sheet": "Ölçüm bilgileri",
    "row": 18
   }
  },
  {
   "id": "P04",
   "measure": "Tansiyon · mmHg",
   "kind": "Çok yüksek / tekrar",
   "info": "AHA: sistolik >180 VEYA diyastolik >120. Ciddi belirti yoksa en az 1 dakika sonra tekrar ölç; yüksek kalması hızlı klinik değerlendirme gerektirir.",
   "app": "Ciddi belirti yoksa dinlenerek tekrar ölç ve kalıcı yüksek değer uyarısını sürdür. Kendi kendine ilaç başlatma veya doz değiştirme. Yeryüzündeki ileri değerlendirmeyi bu genel çevrimdışı kart tamamlayamaz.",
   "evidence": "Yeryüzü tıbbı; uygulama sütunu prototip uyarlamasıdır.",
   "src": {
    "file": "Kisisel_Olcumler_Referans_ve_Kurallar.xlsx",
    "sheet": "Ölçüm bilgileri",
    "row": 19
   }
  },
  {
   "id": "P05",
   "measure": "Tansiyon · mmHg",
   "kind": "Acil belirti / eylem",
   "info": ">180 sistolik veya >120 diyastolik ile göğüs ağrısı, nefes darlığı, yeni görme/konuşma değişikliği, uyuşma veya güçsüzlük acildir. Ciddi belirtiler daha düşük basınçta da önemlidir.",
   "app": "İşi durdur; ekip arkadaşı yanında kalsın, başlangıcı kaydetsin ve yanıt/solunumu izlesin. Uygulama ilgili acil adımı hemen göstersin; tekrar ölçümü bekleme.",
   "evidence": "Yeryüzü tıbbı; uygulama sütunu prototip uyarlamasıdır.",
   "src": {
    "file": "Kisisel_Olcumler_Referans_ve_Kurallar.xlsx",
    "sheet": "Ölçüm bilgileri",
    "row": 20
   }
  },
  {
   "id": "P06",
   "measure": "Tansiyon · mmHg",
   "kind": "Ölçüm ve hata",
   "info": "Doğrulanmış üst kol cihazı, uygun manşon, çıplak kol. Rutin ölçümde 5 dakika sessiz dinlen; önceki 30 dakikada egzersiz/kafein/sigara olmasın. Kolu destekle, konuşma; 1 dakika arayla iki ölçüm kaydet.",
   "app": "Yanlış manşon ve hareketi düzelt. AHA oturma/kalp hizası tarifi yeryüzü içindir; mikro yerçekiminde sabitleme ve cihaz kullanımı ayrıca doğrulanmalıdır. Acil belirti varsa hazırlık sürelerini bekleme.",
   "evidence": "Yeryüzü tıbbı; uygulama sütunu prototip uyarlamasıdır.",
   "src": {
    "file": "Kisisel_Olcumler_Referans_ve_Kurallar.xlsx",
    "sheet": "Ölçüm bilgileri",
    "row": 21
   }
  },
  {
   "id": "T01",
   "measure": "Vücut sıcaklığı · °C",
   "kind": "Referans",
   "info": "MedlinePlus genel örneği: yaklaşık 36,1–37,2 °C; ortalama 37 °C. Kişi, saat, aktivite ve ölçüm yeri değeri değiştirir.",
   "app": "Bu aralığı her cihaz ve her ölçüm yeri için kesin normal bant yapma. Ölçüm yerini kaydet; farklı yerleri otomatik sabit farkla dönüştürme.",
   "evidence": "Yeryüzü tıbbı; uygulama sütunu prototip uyarlamasıdır.",
   "src": {
    "file": "Kisisel_Olcumler_Referans_ve_Kurallar.xlsx",
    "sheet": "Ölçüm bilgileri",
    "row": 22
   }
  },
  {
   "id": "T02",
   "measure": "Vücut sıcaklığı · °C",
   "kind": "Ateş / eylem",
   "info": "NHS: ≥38 °C genellikle ateştir. Ateş hissi veya titreme, <38 okumada da bulunabilir. Ölçüm tek başına enfeksiyon nedenini belirlemez.",
   "app": "Dinlen; tamamen uyanık ve güvenle yutabiliyorsan sıvı alımını sürdür. Belirtileri ve zamanı kaydet. İlaç/antibiyotik otomatik başlatılmaz. Kötüleşme varsa yeniden değerlendirme uyarısını sürdür.",
   "evidence": "Yeryüzü tıbbı; uygulama sütunu prototip uyarlamasıdır.",
   "src": {
    "file": "Kisisel_Olcumler_Referans_ve_Kurallar.xlsx",
    "sheet": "Ölçüm bilgileri",
    "row": 23
   }
  },
  {
   "id": "T03",
   "measure": "Vücut sıcaklığı · °C",
   "kind": "Düşük sıcaklık / eylem",
   "info": "<35 °C hipotermi tanımıdır ve acildir. Cihazın düşük sıcaklık aralığındaki ölçüm yeteneği bilinmelidir.",
   "app": "Soğuk maruziyetini kes; ıslak giysileri çıkarıp kuru örtüyle sar, ekip arkadaşı yanında kalsın. Uzuvları ovalama; doğrudan sıcak su torbası/ısı lambası kullanma. Uyanıklık/yutma bozuksa ağızdan hiçbir şey verme.",
   "evidence": "Yeryüzü tıbbı; uygulama sütunu prototip uyarlamasıdır.",
   "src": {
    "file": "Kisisel_Olcumler_Referans_ve_Kurallar.xlsx",
    "sheet": "Ölçüm bilgileri",
    "row": 24
   }
  },
  {
   "id": "T04",
   "measure": "Vücut sıcaklığı · °C",
   "kind": "Ölçüm ve tekrar",
   "info": "Dijital cihazın yerleşim ve bitiş sinyaline uy. Rutin ağız ölçümünde sıcak/soğuk içecek veya yemek sonrası 20–30 dakika; ağır egzersiz/sıcak banyo sonrası en az 1 saat beklemek ölçüm yanlılığını azaltır.",
   "app": "Bu beklemeler rutin doğru ölçüm içindir; acil durum veya sıcak çarpması şüphesinde müdahaleyi geciktirme. Beklenmedik değerde tekniği düzeltip aynı yöntemle tekrar ölç. Genel ateş takibi için evrensel tekrar dakikası bulunmadı.",
   "evidence": "Yeryüzü tıbbı; uygulama sütunu prototip uyarlamasıdır.",
   "src": {
    "file": "Kisisel_Olcumler_Referans_ve_Kurallar.xlsx",
    "sheet": "Ölçüm bilgileri",
    "row": 25
   }
  },
  {
   "id": "T05",
   "measure": "Vücut sıcaklığı · °C",
   "kind": "Acil belirti / sınır",
   "info": "Bilinç değişikliği veya ciddi solunum sorunu, sıcaklık hangi değerde olursa olsun önceliklidir. Ateş eşiği, sıcak çarpmasını dışlayan bir kural değildir.",
   "app": "Yanıt ve solunumu değerlendir; ilk güvenlik adımını başlat. Tek sayıya göre tüm nedenler için ortak bir üst acil sıcaklık eşiği veya otomatik ateş düşürücü kuralı tanımlanmadı.",
   "evidence": "Yeryüzü tıbbı; uygulama sütunu prototip uyarlamasıdır.",
   "src": {
    "file": "Kisisel_Olcumler_Referans_ve_Kurallar.xlsx",
    "sheet": "Ölçüm bilgileri",
    "row": 26
   }
  },
  {
   "id": "R01",
   "measure": "Solunum sayısı · nefes/dk",
   "kind": "Referans",
   "info": "Resuscitation Council UK yetişkin değerlendirmesinde normal hız 12–20 nefes/dk. Dinlenme ve klinik durumla birlikte yorumlanır.",
   "app": "12 ≤ hız ≤ 20 referans içidir; derinlik, düzen ve solunum çabası bozuksa güvenli anlamına gelmez.",
   "evidence": "Yeryüzü tıbbı; uygulama sütunu prototip uyarlamasıdır.",
   "src": {
    "file": "Kisisel_Olcumler_Referans_ve_Kurallar.xlsx",
    "sheet": "Ölçüm bilgileri",
    "row": 27
   }
  },
  {
   "id": "R02",
   "measure": "Solunum sayısı · nefes/dk",
   "kind": "Referans dışı / uyarı",
   "info": "<12 veya >20 referans dışıdır. RCUK, >25 veya artan solunum hızını hastalık ve ani kötüleşme uyarısı olarak belirtir. Kaynak >25 der; ≥25 diye değiştirilmedi.",
   "app": "Eforu durdur; stabilse tam dakika yeniden say. >25 veya artış varsa belirgin uyarı göster; ekip arkadaşı yanıtı, solunum çabasını ve hazır SpO₂ değerini değerlendirsin. Sayıdan neden çıkarma.",
   "evidence": "Yeryüzü tıbbı; uygulama sütunu prototip uyarlamasıdır.",
   "src": {
    "file": "Kisisel_Olcumler_Referans_ve_Kurallar.xlsx",
    "sheet": "Ölçüm bilgileri",
    "row": 28
   }
  },
  {
   "id": "R03",
   "measure": "Solunum sayısı · nefes/dk",
   "kind": "Ölçüm ve tekrar",
   "info": "Dinlenmede göğüs veya karın yükselmelerini tam 60 saniye say ve kaydet. Egzersizden hemen sonraki değeri dinlenme ölçümü olarak etiketleme.",
   "app": "Ekip arkadaşı sayabilir. Konuşma/hareket sayımı bozduysa yeniden say. Belirti kötüleştiğinde yeniden değerlendir; herkese uygulanacak sabit takip dakikası bu kaynakta verilmez.",
   "evidence": "Yeryüzü tıbbı; uygulama sütunu prototip uyarlamasıdır.",
   "src": {
    "file": "Kisisel_Olcumler_Referans_ve_Kurallar.xlsx",
    "sheet": "Ölçüm bilgileri",
    "row": 29
   }
  },
  {
   "id": "R04",
   "measure": "Solunum sayısı · nefes/dk",
   "kind": "Acil belirti / eylem",
   "info": "Ciddi solunum güçlüğü, konuşamama, morarma veya yanıtsızlık acildir. Ara sıra iç çekme normal solunum değildir.",
   "app": "Normal solunum yok ve kişi yanıtsızsa eğitimli ekip üyesi resüsitasyona başlasın; varsa diğer kişi defibrilatörü hazırlasın. Tam 60 saniyelik sayımı bekleme. Mikro yerçekimi tekniği bu dosyada doğrulanmış değildir.",
   "evidence": "Yeryüzü tıbbı; uygulama sütunu prototip uyarlamasıdır.",
   "src": {
    "file": "Kisisel_Olcumler_Referans_ve_Kurallar.xlsx",
    "sheet": "Ölçüm bilgileri",
    "row": 30
   }
  },
  {
   "id": "G01",
   "measure": "Parmak ucu kan şekeri · mg/dL",
   "kind": "Referansın sınırı",
   "info": "NIDDK açlık plazma glukozunda ≥8 saat açlık sonrası ≤99 mg/dL üst normal sınırını verir; bu laboratuvar sınıflamasıdır. Parmak ucu cihazıyla diyabet tanısı konmaz.",
   "app": "Tek bir evrensel tokluk/parmak ucu normal bandı tanımlama. Son öğün saatini kaydet. Laboratuvar açlık eşiğini rastgele parmak ölçümüne veya acil alarmına dönüştürme.",
   "evidence": "Yeryüzü tıbbı; uygulama sütunu prototip uyarlamasıdır.",
   "src": {
    "file": "Kisisel_Olcumler_Referans_ve_Kurallar.xlsx",
    "sheet": "Ölçüm bilgileri",
    "row": 31
   }
  },
  {
   "id": "G02",
   "measure": "Parmak ucu kan şekeri · mg/dL",
   "kind": "Düşük değer",
   "info": "<70 mg/dL düşük glukoz için yaygın müdahale sınırıdır; NIDDK kaynağı özellikle diyabet bağlamındadır. AHA ilk yardımı, uyanık ve yutabilen kişide şüpheli hipoglisemiyi kapsar.",
   "app": "Geçerli, olayla eşzamanlı <70 okumada uyanıklık ve güvenli yutmayı kontrol et. Bu koşullar varsa G03 adımını göster; yoksa G04. Diyabet tanısı veya kişisel plan yokluğu tek başına ilk yardımı engellemesin.",
   "evidence": "Yeryüzü tıbbı; uygulama sütunu prototip uyarlamasıdır.",
   "src": {
    "file": "Kisisel_Olcumler_Referans_ve_Kurallar.xlsx",
    "sheet": "Ölçüm bilgileri",
    "row": 32
   }
  },
  {
   "id": "G09",
   "measure": "Parmak ucu kan şekeri · mg/dL",
   "kind": "Klinik olarak önemli düşüklük",
   "info": "ADA 2026 diyabet sınıflaması: <54 mg/dL düzey 2 hipoglisemidir ve hemen düzeltici işlem gerektirir. Düzey 3 ise sayıdan bağımsız, bilinç/fiziksel işlev bozulması nedeniyle başkasının yardımına gereksinimdir.",
   "app": "<54 değerinde acil uyarı göster; ekip arkadaşı yanında kalsın. Yutma/uyanıklık uygunsa G03, değilse G04 uygulanır. Sayıdan tek başına bilinç durumu veya ilaç dozu çıkarma.",
   "evidence": "Yeryüzü tıbbı; uygulama sütunu prototip uyarlamasıdır.",
   "src": {
    "file": "Kisisel_Olcumler_Referans_ve_Kurallar.xlsx",
    "sheet": "Ölçüm bilgileri",
    "row": 33
   }
  },
  {
   "id": "G03",
   "measure": "Parmak ucu kan şekeri · mg/dL",
   "kind": "Düşük glukoz / ilk yardım",
   "info": "Tam uyanık ve güvenle yutabilen yetişkin: 20 g hızlı glukoz/karbonhidrat; 15 dakika sonra tekrar ölç. NIDDK 15–20 g ve 15 dakika; AHA destek metni ≥20 g belirtir.",
   "app": "20 g seçimi iki kaynağın ortak aralığından prototip uyarlamasıdır. Ürünün gram içeriğini doğrula. Hâlâ <70 ise, uyanıklık/yutma hâlâ güvenliyse tekrarla. Sonraki öğüne >1 saat varsa düzelme sonrası ara öğün al.",
   "evidence": "Yeryüzü tıbbı; uygulama sütunu prototip uyarlamasıdır.",
   "src": {
    "file": "Kisisel_Olcumler_Referans_ve_Kurallar.xlsx",
    "sheet": "Ölçüm bilgileri",
    "row": 34
   }
  },
  {
   "id": "G04",
   "measure": "Parmak ucu kan şekeri · mg/dL",
   "kind": "Acil durum / kötüleşme",
   "info": "Uyanıklık kaybı, nöbet veya güvenli yutamama: ağızdan glukoz verilmez. AHA, glukoz sonrası 10 dakika içinde düzelmeme durumunu da acil değerlendirme gereği sayar.",
   "app": "Ekip arkadaşı yanında kalsın, hava yolu/normal solunumu izlesin. Yanıtsız ve normal solunum yoksa eğitimli kişi resüsitasyona başlasın. Kötüleşmede 10 veya 15 dakikayı bekleme. Glukagon/IV tedavi bu genel dosyada otomatik başlatılmaz.",
   "evidence": "Yeryüzü tıbbı; uygulama sütunu prototip uyarlamasıdır.",
   "src": {
    "file": "Kisisel_Olcumler_Referans_ve_Kurallar.xlsx",
    "sheet": "Ölçüm bilgileri",
    "row": 35
   }
  },
  {
   "id": "G05",
   "measure": "Parmak ucu kan şekeri · mmol/L",
   "kind": "Yüksek değer / bağlam",
   "info": "NHS diyabet ev izlemi rehberi: uyanınca/öğün öncesi >7 mmol/L; yemekten en az 90 dakika sonra >11 mmol/L yüksek değer rehberidir. Kişisel hedefler değişebilir.",
   "app": "Bu eşikleri diyabeti olmayan tüm astronotlarda tanı veya evrensel acil alarm olarak kullanma. Doğru teknikle tekrar ölç; yemek zamanı ve belirtileri kaydet. Otomatik insülin ya da egzersiz tedavisi başlatma.",
   "evidence": "Yeryüzü tıbbı; uygulama sütunu prototip uyarlamasıdır.",
   "src": {
    "file": "Kisisel_Olcumler_Referans_ve_Kurallar.xlsx",
    "sheet": "Ölçüm bilgileri",
    "row": 36
   }
  },
  {
   "id": "G06",
   "measure": "Parmak ucu kan şekeri",
   "kind": "Yüksek glukoz + belirti",
   "info": "Yüksek glukoz şüphesine kusma/karın ağrısı, hızlı soluma, uyuklama veya kafa karışıklığı eşlik etmesi ciddi hastalık uyarısıdır.",
   "app": "İşi durdur; ekip arkadaşı yanıt ve solunumu izlesin. İlgili acil belirti adımları hemen gösterilsin. Tek glukoz değeriyle ketoasidoz tanısı konmaz; bu genel adım ileri tedavinin yerini tutmaz.",
   "evidence": "Yeryüzü tıbbı; uygulama sütunu prototip uyarlamasıdır.",
   "src": {
    "file": "Kisisel_Olcumler_Referans_ve_Kurallar.xlsx",
    "sheet": "Ölçüm bilgileri",
    "row": 37
   }
  },
  {
   "id": "G07",
   "measure": "Parmak ucu kan şekeri",
   "kind": "Ölçüm ve hata",
   "info": "Elleri yıka ve kurut; uygun, son kullanımı geçmemiş yeni strip ve yeterli kan damlası kullan. Parmağı zorla sıkma. Şüpheli sonucu yeni strip ile tekrar ölç.",
   "app": "Yiyecek kalıntısı, uygunsuz strip ve yetersiz damlayı kontrol et. Tekrar, belirgin hipoglisemi ilk yardımını geciktirmesin. Tek kullanımlık delici malzemeyi yeniden kullanma; kişisel cihazı paylaşma.",
   "evidence": "Yeryüzü tıbbı; uygulama sütunu prototip uyarlamasıdır.",
   "src": {
    "file": "Kisisel_Olcumler_Referans_ve_Kurallar.xlsx",
    "sheet": "Ölçüm bilgileri",
    "row": 38
   }
  },
  {
   "id": "G08",
   "measure": "Parmak ucu kan şekeri",
   "kind": "Cihaz sınırı",
   "info": "Şiddetli sıvı kaybı, bazı ilaçlar, sıcaklık/nem ve uygun olmayan saklama sonucu bozabilir. Parmak dışı bölgeler hızlı değişimde daha az güvenilir olabilir.",
   "app": "Cihazın ölçüm/çalışma aralığını kaydet. HI/LO metinlerini sayıya veya sıfıra çevirme; cihaz uyarısı olarak göster ve belirtileri değerlendir. Model bilinmeden HI/LO için sayı uydurma.",
   "evidence": "Yeryüzü tıbbı; uygulama sütunu prototip uyarlamasıdır.",
   "src": {
    "file": "Kisisel_Olcumler_Referans_ve_Kurallar.xlsx",
    "sheet": "Ölçüm bilgileri",
    "row": 39
   }
  }
 ],
 "personalCommon": [
  {
   "id": "K01",
   "topic": "Kapsam ve kanıt",
   "info": "Altı kişisel ölçüm; yetişkin, gebe olmayan kullanıcı için araştırma eki. Sayısal klinik eşikler yeryüzü kaynaklıdır; uzay görevinde doğrulanmış kişisel alarm sınırları olarak sunulmaz.",
   "app": "Uyku, sıvı ve son öğün kayıtları bağlamdır; yeni test veya sensör eklenmez. Kabin ölçümleri ayrı dosyadadır.",
   "basis": "Araştırma kapsamı / proje kararı",
   "src": {
    "file": "Kisisel_Olcumler_Referans_ve_Kurallar.xlsx",
    "sheet": "Ortak kurallar",
    "row": 6
   }
  },
  {
   "id": "K02",
   "topic": "Öncelik",
   "info": "Yanıtsızlık, normal solunumun kaybı ve ciddi acil belirtiler sayısal eşikten önce değerlendirilir.",
   "app": "Ölçüm bekleme veya normal sonuç nedeniyle acil kartı gizleme. Dünya bağlantısı kararın ön koşulu değildir. Yerel ilk adımların ileri tedaviyi tamamladığı iddia edilmez.",
   "basis": "Klinik ilke + çevrimdışı tasarım uyarlaması",
   "src": {
    "file": "Kisisel_Olcumler_Referans_ve_Kurallar.xlsx",
    "sheet": "Ortak kurallar",
    "row": 7
   }
  },
  {
   "id": "K03",
   "topic": "Güncellik: nabız, SpO₂, solunum",
   "info": "Araştırılan kaynaklar bütün cihazlar ve durumlar için 30 sn, 5 dk gibi evrensel bir geçerlilik süresi sağlamıyor.",
   "app": "Ölçüm zamanı ve canlı akış durumu gösterilir. Akış durunca son değer canlı sayılmaz. Yeni/kötüleşen belirtide olayla eşzamanlı ölçüm istenir; eylem geciktirilmez. Kesilme süresi cihaz veri sözleşmesinde ayrıca tanımlanır.",
   "basis": "Sabit klinik TTL doğrulanmadı; proje veri kuralı",
   "src": {
    "file": "Kisisel_Olcumler_Referans_ve_Kurallar.xlsx",
    "sheet": "Ortak kurallar",
    "row": 8
   }
  },
  {
   "id": "K04",
   "topic": "Güncellik: tansiyon, sıcaklık, glukoz",
   "info": "Aralıklı ölçüm yalnızca alındığı zamandaki durumu gösterir. Yeniden ölçüm aralığı, ölçümün kaç dakika geçerli olduğu anlamına gelmez.",
   "app": "Yeni olay, belirgin durum değişikliği veya bir müdahale sonrası eski değerden yeni karar üretme. Zamanı geçmişte göster. Belirli tekrar süreleri: rutin tansiyon 1 dk; düşük glukoz müdahalesinden sonra 15 dk.",
   "basis": "Kaynaklı tekrar süreleri + proje zaman kuralı",
   "src": {
    "file": "Kisisel_Olcumler_Referans_ve_Kurallar.xlsx",
    "sheet": "Ortak kurallar",
    "row": 9
   }
  },
  {
   "id": "K05",
   "topic": "Birim ve kayıt",
   "info": "Değer, birim, ölçüm zamanı, kaynak/cihaz, yöntem ve belirti başlangıcı ayrı alanlardır. Tansiyonun iki bileşeni ayrı sayıdır.",
   "app": "SpO₂ 97 olarak % biriminde saklanabilir; 0,97 ile karıştırma. Glukozda tek temel birim seç: mg/dL. mmol/L ×18 yaklaşık mg/dL dönüşümüdür; yaklaşık sınırları iki birimde bağımsız tetikleme.",
   "basis": "Birim dönüşümü ve veri modeli; klinik eşik değildir",
   "src": {
    "file": "Kisisel_Olcumler_Referans_ve_Kurallar.xlsx",
    "sheet": "Ortak kurallar",
    "row": 10
   }
  },
  {
   "id": "K06",
   "topic": "Geçersiz ve eksik veri",
   "info": "Eksik okuma sıfır değildir. Cihaz hatası, bilinmeyen birim veya bilinmeyen zaman otomatik karar için uygun değildir.",
   "app": "SpO₂ >100 gibi fiziksel olarak geçersiz veri hata olarak işaretlenir. Aykırı ama mümkün değer otomatik silinmez. Sensörün 0 göstermesi tek başına ölüm/solunum durması kararı değildir; kişiyi değerlendir.",
   "basis": "Proje veri doğrulama kuralı",
   "src": {
    "file": "Kisisel_Olcumler_Referans_ve_Kurallar.xlsx",
    "sheet": "Ortak kurallar",
    "row": 11
   }
  },
  {
   "id": "K07",
   "topic": "Eski dosyalarla glukoz uyumu",
   "info": "Önceki Ölçüm haritası Kural 04 ve Ortak adımlar/Düşük glukoz satırı kişisel planı zorunlu tutuyordu. AHA ilk yardım önerisi bu ön koşulu koymaz.",
   "app": "G02–G04, genel ilk yardım için önerilen güncellemedir. 20 g / 15 dk seçimini tek kural kaynağı yap; 10 dk düzelmeme uyarısını ayrı tut. Önceki dosyalar bu teslimde değiştirilmedi; çelişen eski kural birlikte çalıştırılmamalı.",
   "basis": "Kaynak incelemesine dayalı entegrasyon düzeltmesi",
   "src": {
    "file": "Kisisel_Olcumler_Referans_ve_Kurallar.xlsx",
    "sheet": "Ortak kurallar",
    "row": 12
   }
  },
  {
   "id": "K08",
   "topic": "Kaynaklar arası fark",
   "info": "Normal referans, kronik risk kategorisi, acil uyarı ve cihazın ölçüm aralığı aynı kavram değildir.",
   "app": "SpO₂ için COVID-19 özel ≥/≤ eşikleri buraya evrensel diye aktarılmadı. Nabız/solunum/ateş için uydurma kırmızı-sarı bant yok. Tüm değerleri tek bir min–maks normal alanına sıkıştırma.",
   "basis": "Kaynak bağlamı + proje tasarımı",
   "src": {
    "file": "Kisisel_Olcumler_Referans_ve_Kurallar.xlsx",
    "sheet": "Ortak kurallar",
    "row": 13
   }
  },
  {
   "id": "K09",
   "topic": "Sıcaklık yöntemi ve uzay uyarlaması",
   "info": "Ağız, koltukaltı, kulak ve alın okumaları birebir eşdeğer değildir. Yeryüzü ölçüm pozisyonları mikro yerçekimi prosedürü sayılmaz.",
   "app": "Cihaz/model ve yöntem seçilmeden tek başına sıcaklık bandını kesinleştirme. Sabitleme, CPR, ilaç/oksijen ve ileri işlem ayrıntıları bu araştırmadan tam uçuş protokolüne dönüşmez.",
   "basis": "Yöntem sınırı; görev uyarlaması açık",
   "src": {
    "file": "Kisisel_Olcumler_Referans_ve_Kurallar.xlsx",
    "sheet": "Ortak kurallar",
    "row": 14
   }
  },
  {
   "id": "K10",
   "topic": "Yazılımda sonuç etiketi",
   "info": "Önerilen durumlar: referans içinde; referans dışında; acil uyarı; bağlam eksik; veri eksik/geçersiz.",
   "app": "Bu durumlar tanı adı değildir. Kaynakta operatör <, ≤, > veya ≥ nasıl verilmişse koru. Sınır eşitliği, birim dönüşümü ve belirti önceliğini test et. İlk yardım metni çevrimdışı saklansın; kaynak bağlantısı açılmasa da görülsün.",
   "basis": "Proje tasarım kararı",
   "src": {
    "file": "Kisisel_Olcumler_Referans_ve_Kurallar.xlsx",
    "sheet": "Ortak kurallar",
    "row": 15
   }
  },
  {
   "id": "K11",
   "topic": "Araştırma durumu",
   "info": "Kaynak kontrol tarihi: 15.11.2026. Doğrulanabilen referanslar, ölçüm teknikleri ve tekrar süreleri eklendi.",
   "app": "Evrensel okuma geçerlilik süresi, tüm kişilere ortak sayısal acil nabız sınırı ve cihazdan bağımsız ölçüm aralıkları doğrulanmadı; bu alanlar uydurulmadı. Klinik/operasyonel doğrulama yapılmış uçuş yazılımı değildir.",
   "basis": "Araştırma sonucu / kapsam beyanı",
   "src": {
    "file": "Kisisel_Olcumler_Referans_ve_Kurallar.xlsx",
    "sheet": "Ortak kurallar",
    "row": 16
   }
  }
 ],
 "warnings": []
}; })(typeof window !== "undefined" ? window : globalThis);
