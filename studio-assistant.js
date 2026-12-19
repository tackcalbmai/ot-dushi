'use strict';
(()=>{ 
const $=id=>document.getElementById(id);
const groups=[
['personal','Личные поздравления','Personīgi apsveikumi'],
['family','Семья и отношения','Ģimene un attiecības'],
['invite','Приглашения','Ielūgumi'],
['daily','На каждый день','Katrai dienai'],
['holiday','Праздники','Svētki'],
['other','Особые события','Īpaši notikumi']
];
// Topic-specific questions, not mandatory fields. Every prompt remains editable.
const data=
[
  [
    "auto",
    "personal",
    "Любой повод / по описанию",
    "Jebkurš notikums / pēc apraksta",
    "Кому предназначена открытка?|Какой повод и что пожелать?|Какое настроение, цвета или изображение нужны?",
    "Kam paredzēta kartīte?|Kāds ir notikums un ko novēlēt?|Kādas krāsas, noskaņa vai attēls vajadzīgs?",
    "Хочу тёплую открытку для близкого человека с цветами и коротким искренним пожеланием.",
    "Vēlos sirsnīgu kartīti tuvam cilvēkam ar ziediem un īsu novēlējumu."
  ],
  [
    "birthday",
    "personal",
    "День рождения",
    "Dzimšanas diena",
    "Имя, возраст (если уместно), кому?|Что пожелать: здоровье, счастье, успех?|Цветы, торт, хобби или любимые цвета?",
    "Vārds, vecums (ja piemērots), kam?|Ko novēlēt: veselību, laimi, panākumus?|Ziedi, kūka, hobiji vai mīļākās krāsas?",
    "Поздравь подругу Анну с днём рождения. Пожелай счастья и путешествий. Нежные пионы, светлые тона, современная надпись.",
    "Apsveic draudzeni Annu dzimšanas dienā. Novēli laimi un ceļojumus. Maigas peonijas, gaiši toņi, mūsdienīgs uzraksts."
  ],
  [
    "jubilee",
    "personal",
    "Юбилей",
    "Jubileja",
    "Сколько лет исполняется?|Кому и от кого поздравление?|Торжественный, душевный или юмористический стиль?",
    "Cik gadu aprit?|Kam un no kā ir apsveikums?|Svinīgs, sirsnīgs vai humoristisks stils?",
    "Поздравление папе с 60-летием от детей. Пожелай здоровья и радости. Элегантный тёмно-синий фон с золотыми деталями.",
    "Apsveikums tētim 60 gadu jubilejā no bērniem. Novēli veselību un prieku. Elegants tumši zils fons ar zelta detaļām."
  ],
  [
    "name-day",
    "personal",
    "Именины",
    "Vārda diena",
    "Как зовут человека?|Какие пожелания и какой стиль?|Любимые цветы или символы?",
    "Kāds ir cilvēka vārds?|Kādi vēlējumi un stils?|Mīļākie ziedi vai simboli?",
    "Поздравь Лигу с именинами. Полевые цветы, тёплый свет и короткое пожелание на латышском.",
    "Apsveic Līgu vārda dienā. Pļavas ziedi, silta gaisma un īss vēlējums latviešu valodā."
  ],
  [
    "child-birthday",
    "personal",
    "Детский день рождения",
    "Bērna dzimšanas diena",
    "Имя и возраст ребёнка?|Любимая тема: динозавры, космос, животные?|От кого поздравление и что пожелать?",
    "Bērna vārds un vecums?|Mīļākā tēma: dinozauri, kosmoss, dzīvnieki?|No kā ir apsveikums un ko novēlēt?",
    "Поздравь Макса с 7-летием. Весёлые динозавры, воздушные шары, яркое пожелание от родителей.",
    "Apsveic Maksu 7 gadu jubilejā. Jautri dinozauri, baloni un košs vecāku vēlējums."
  ],
  [
    "thanks",
    "personal",
    "Благодарность",
    "Pateicība",
    "Кому и за что спасибо?|Личный или официальный тон?|Какой образ передаёт благодарность?",
    "Kam un par ko pateikties?|Personīgs vai lietišķs tonis?|Kāds attēls pauž pateicību?",
    "Поблагодари учителя за терпение и поддержку. Аккуратная открытка с букетом и искренними словами.",
    "Pateicies skolotājam par pacietību un atbalstu. Gaumīga kartīte ar ziediem un sirsnīgiem vārdiem."
  ],
  [
    "wedding",
    "family",
    "Свадьба",
    "Kāzas",
    "Имена молодожёнов?|От кого пожелание?|Какой стиль: романтичный, классический, современный?",
    "Jaunlaulāto vārdi?|No kā ir vēlējums?|Romantisks, klasisks vai mūsdienīgs stils?",
    "Поздравь молодожёнов с днём свадьбы, пожелай любви и взаимопонимания. Белые розы и золотые кольца.",
    "Apsveic jaunlaulātos kāzu dienā, novēli mīlestību un sapratni. Baltas rozes un zelta gredzeni."
  ],
  [
    "wedding-anniversary",
    "family",
    "Годовщина свадьбы",
    "Kāzu gadadiena",
    "Сколько лет вместе? Какая годовщина?|Кому: супругам, родителям, любимому человеку?|Какие общие воспоминания и пожелания?|Кольца, цветы, фотообраз или другое оформление?",
    "Cik gadu kopā? Kura gadadiena?|Kam: laulātajiem, vecākiem, mīļotajam cilvēkam?|Kādas kopīgas atmiņas un vēlējumi?|Gredzeni, ziedi, foto noskaņa vai cits noformējums?",
    "Поздравь родителей с 25-летием свадьбы. Пожелай ещё много счастливых лет вместе. Серебряные детали, белые розы, тёплая семейная атмосфера.",
    "Apsveic vecākus sudrabkāzās, 25 gadu kāzu gadadienā. Novēli daudz laimīgu gadu kopā. Sudraba detaļas, baltas rozes un silta ģimenes noskaņa."
  ],
  [
    "love",
    "family",
    "Любовь и романтика",
    "Mīlestība un romantika",
    "Кому признание?|Что хочется сказать своими словами?|Нежное, страстное или минималистичное оформление?",
    "Kam veltīts mīlestības apliecinājums?|Ko vēlies pateikt saviem vārdiem?|Maigs, kaislīgs vai minimālistisks noformējums?",
    "Романтическая открытка любимому человеку. Скажи, что я ценю наши общие моменты. Тёплый свет и розы.",
    "Romantiska kartīte mīļotajam cilvēkam. Pasaki, ka novērtēju mūsu kopīgos mirkļus. Silta gaisma un rozes."
  ],
  [
    "family",
    "family",
    "Для родных",
    "Ģimenei",
    "Маме, папе, бабушке или другому близкому?|По какому поводу?|Что ценишь в этом человеке?",
    "Mammai, tētim, vecmāmiņai vai citam tuviniekam?|Kāds ir notikums?|Ko novērtē šajā cilvēkā?",
    "Бабушке от внуков. Спасибо за заботу, пожелание здоровья. Полевые цветы.",
    "Vecmāmiņai no mazbērniem. Paldies par rūpēm, veselības vēlējums. Pļavas ziedi."
  ],
  [
    "new-baby",
    "family",
    "Рождение ребёнка",
    "Bērna piedzimšana",
    "Имя малыша (необязательно)?|Кого поздравить?|Нежный стиль, игрушки, цветы, пастель?",
    "Mazuļa vārds (nav obligāts)?|Ko apsveikt?|Maigs stils, rotaļlietas, ziedi, pasteļtoņi?",
    "Поздравление молодым родителям с рождением малыша. Здоровья и семейного счастья. Пастель и мягкие игрушки.",
    "Apsveikums jaunajiem vecākiem ar mazuļa piedzimšanu. Veselību un ģimenes laimi. Pasteļtoņi un rotaļlietas."
  ],
  [
    "mothers-day",
    "family",
    "День матери",
    "Mātes diena",
    "Для мамы или бабушки?|За что хочешь поблагодарить?|Тёплые слова и любимые цветы?",
    "Mammai vai vecmāmiņai?|Par ko vēlies pateikties?|Silti vārdi un mīļākie ziedi?",
    "Поздравь маму с Днём матери. Спасибо за любовь и поддержку. Нежные тюльпаны.",
    "Apsveic mammu Mātes dienā. Paldies par mīlestību un atbalstu. Maigas tulpes."
  ],
  [
    "fathers-day",
    "family",
    "День отца",
    "Tēva diena",
    "Кому: папе, дедушке?|Что ценишь в нём?|Какой визуальный стиль или хобби?",
    "Kam: tētim, vectēvam?|Ko viņā novērtē?|Kāds vizuālais stils vai hobijs?",
    "Папе от детей на День отца. Пожелай здоровья и приключений. Горы и лес.",
    "Tētim no bērniem Tēva dienā. Novēli veselību un piedzīvojumus. Kalni un mežs."
  ],
  [
    "invitation",
    "invite",
    "Приглашение на праздник",
    "Ielūgums uz svētkiem",
    "Название события и кому приглашение?|Дата, время, место (точно как написать).|Дресс-код, RSVP или контакты, если нужны.",
    "Notikuma nosaukums un adresāts?|Datums, laiks, vieta (precīzi).|Apģērba stils, RSVP vai kontakti, ja vajag.",
    "Приглашение друзей на семейный праздник 12 июня в 15:00. Место сообщим отдельно. Летний сад.",
    "Ielūgums draugiem uz ģimenes svētkiem 12. jūnijā plkst. 15.00. Vietu paziņosim atsevišķi. Vasaras dārzs."
  ],
  [
    "birthday-invite",
    "invite",
    "Приглашение на день рождения",
    "Dzimšanas dienas ielūgums",
    "Имя именинника и возраст (если нужен)?|Когда и где праздник?|Тематика, дресс-код, подтверждение участия?",
    "Jubilāra vārds un vecums (ja vajag)?|Kad un kur ir svētki?|Tēma, apģērbs, dalības apstiprinājums?",
    "Приглашение на 30-летие Анны, 15 августа в 18:00. Место уточним. Просьба подтвердить участие. Золотые детали.",
    "Ielūgums uz Annas 30 gadu jubileju 15. augustā plkst. 18.00. Vietu precizēsim. Lūgums apstiprināt dalību. Zelta detaļas."
  ],
  [
    "wedding-invite",
    "invite",
    "Свадебное приглашение",
    "Kāzu ielūgums",
    "Имена пары?|Дата, время, адрес церемонии и банкета?|RSVP, дресс-код, предпочтения по стилю?",
    "Pāra vārdi?|Datums, laiks, ceremonijas un svinību vieta?|RSVP, apģērbs, vēlamais stils?",
    "Свадебное приглашение для Анны и Яниса. 15 июня, 16:00, Рига, место уточним. Кремовый фон, эвкалипт, тонкая каллиграфия. Не придумывай адрес.",
    "Annas un Jāņa kāzu ielūgums. 15. jūnijā plkst. 16.00, Rīga, vietu precizēsim. Krēmkrāsas fons, eikalipts, smalka kaligrāfija. Neizdomā adresi."
  ],
  [
    "formal-invite",
    "invite",
    "Официальное приглашение",
    "Oficiāls ielūgums",
    "Кто приглашает и на какое мероприятие?|Имя или должность адресата?|Дата, время, место, порядок подтверждения участия?|Строгий стиль, фирменные цвета (без создания логотипа)?",
    "Kas aicina un uz kādu pasākumu?|Adresāta vārds vai amats?|Datums, laiks, vieta, dalības apstiprināšana?|Lietišķs stils, organizācijas krāsas (bez logotipa veidošanas)?",
    "Официальное приглашение на торжественный вечер организации. 20 декабря, 18:00, Рига. Деловой тон, тёмно-синий фон и тонкая золотая рамка. Без вымышленных деталей.",
    "Oficiāls ielūgums uz organizācijas svinīgo vakaru. 20. decembrī plkst. 18.00, Rīga. Lietišķs tonis, tumši zils fons un smalka zelta apmale. Bez izdomātām detaļām."
  ],
  [
    "children-invite",
    "invite",
    "Детский праздник / приглашение",
    "Bērnu svētku ielūgums",
    "Имя, возраст, тема праздника?|Дата, время и место?|Что взять с собой, контакт родителей?",
    "Vārds, vecums, svētku tēma?|Datums, laiks un vieta?|Ko ņemt līdzi, vecāku kontakts?",
    "Приглашение на 7-летие Макса, 10 мая в 14:00. Адрес уточним. Динозавры и яркие шары.",
    "Ielūgums uz Maksa 7 gadu ballīti 10. maijā plkst. 14.00. Adresi precizēsim. Dinozauri un koši baloni."
  ],
  [
    "party-invite",
    "invite",
    "Вечеринка / встреча",
    "Ballīte / tikšanās",
    "Что отмечаем и кого зовём?|Дата, время, место?|Тематика, музыка или дресс-код?",
    "Ko svinam un ko aicinām?|Datums, laiks, vieta?|Tēma, mūzika vai apģērbs?",
    "Приглашение друзей на летнюю вечеринку 20 июля в 19:00. Место сообщим отдельно. Неоновый закат.",
    "Ielūgums draugiem uz vasaras ballīti 20. jūlijā plkst. 19.00. Vietu paziņosim atsevišķi. Neona saulriets."
  ],
  [
    "corporate-invite",
    "invite",
    "Корпоратив / деловое событие",
    "Korporatīvs / lietišķs pasākums",
    "Организатор и название мероприятия?|Для сотрудников, партнёров или гостей?|Дата, время, адрес, RSVP?",
    "Organizators un pasākuma nosaukums?|Darbiniekiem, partneriem vai viesiem?|Datums, laiks, adrese, RSVP?",
    "Приглашение сотрудникам на праздничный вечер 19 декабря, 18:00. Адрес сообщим отдельно. Деловой стиль и подтверждение участия.",
    "Ielūgums darbiniekiem uz svinīgo vakaru 19. decembrī plkst. 18.00. Adresi paziņosim atsevišķi. Lietišķs stils un dalības apstiprinājums."
  ],
  [
    "morning",
    "daily",
    "Доброе утро",
    "Labrīt",
    "Кому отправить?|Пожелание дня: бодрость, удача, спокойствие?|Кофе, цветы, рассвет или животные?",
    "Kam nosūtīt?|Dienas vēlējums: možums, veiksme, miers?|Kafija, ziedi, saullēkts vai dzīvnieki?",
    "Пожелай доброго утра подруге. Рыжий котёнок рядом с кофе, солнечный свет, пожелание удачного дня.",
    "Novēli draudzenei labrītu. Ruds kaķēns pie kafijas tases, saules gaisma un veiksmīgas dienas vēlējums."
  ],
  [
    "day",
    "daily",
    "Хорошего дня",
    "Jauku dienu",
    "Кому пожелание?|Какое настроение?|Природа, кофе, цветы или юмор?",
    "Kam vēlējums?|Kāda noskaņa?|Daba, kafija, ziedi vai humors?",
    "Пожелай хорошего дня коллеге. Яркие цветы и короткая позитивная фраза.",
    "Novēli kolēģim jauku dienu. Koši ziedi un īsa pozitīva frāze."
  ],
  [
    "night",
    "daily",
    "Добрый вечер / спокойной ночи",
    "Labvakar / ar labu nakti",
    "Вечернее пожелание или спокойной ночи?|Кому?|Уютный свет, звёзды, луна, спокойные цвета?",
    "Vakara vēlējums vai ar labu nakti?|Kam?|Mājīga gaisma, zvaigznes, mēness, mierīgi toņi?",
    "Спокойной ночи любимой. Луна над озером, мягкие синие тона, пожелание сладких снов.",
    "Ar labu nakti mīļotajai. Mēness virs ezera, maigi zilie toņi un saldu sapņu vēlējums."
  ],
  [
    "weekend",
    "daily",
    "Хороших выходных",
    "Jauku nedēļas nogali",
    "Кому?|Отдых, приключения или семейное время?|Природа, путешествия, уют?",
    "Kam?|Atpūta, piedzīvojumi vai laiks ģimenei?|Daba, ceļojumi, mājīgums?",
    "Пожелай друзьям прекрасных выходных. Домик у леса, горячий чай и тёплые слова.",
    "Novēli draugiem lielisku nedēļas nogali. Mājiņa pie meža, karsta tēja un silti vārdi."
  ],
  [
    "support",
    "daily",
    "Поддержка / выздоравливай",
    "Atbalsts / veseļojies",
    "Что хочется сказать человеку?|Нежный или ободряющий тон?|Какие спокойные, приятные образы?",
    "Ko vēlies pateikt cilvēkam?|Maigs vai uzmundrinošs tonis?|Kādi mierīgi, patīkami tēli?",
    "Подруге, которая болеет. Пожелай скорейшего выздоровления и сил. Нежные цветы и спокойный фон.",
    "Draudzenei, kura slimo. Novēli drīzu izveseļošanos un spēku. Maigi ziedi un mierīgs fons."
  ],
  [
    "christmas",
    "holiday",
    "Рождество",
    "Ziemassvētki",
    "Для семьи, друзей или коллег?|Тёплое, религиозное или нейтральное пожелание?|Ёлка, свечи, снег, уют?",
    "Ģimenei, draugiem vai kolēģiem?|Sirsnīgs, reliģisks vai neitrāls vēlējums?|Egle, sveces, sniegs, mājīgums?",
    "Рождественская открытка для семьи. Пожелай мира, здоровья и домашнего тепла. Ёлка, свечи, снег.",
    "Ziemassvētku kartīte ģimenei. Novēli mieru, veselību un mājas siltumu. Egle, sveces un sniegs."
  ],
  [
    "new-year",
    "holiday",
    "Новый год",
    "Jaunais gads",
    "Какой год и кому пожелание?|Что пожелать в новом году?|Салют, зимний пейзаж, праздничный стол?",
    "Kurš gads un kam vēlējums?|Ko novēlēt jaunajā gadā?|Salūts, ziemas ainava, svētku galds?",
    "Поздравь друзей с Новым годом. Пожелай новых возможностей и счастливых моментов. Золотые огни.",
    "Apsveic draugus Jaunajā gadā. Novēli jaunas iespējas un laimīgus mirkļus. Zeltainas gaismas."
  ],
  [
    "church", "holiday", "Церковные праздники и святые", "Baznīcas svētki un svētie",
    "Какой святой или праздник?|Кому отправляем открытку?|Традиционная позолота, икона, цветы или более спокойный стиль?",
    "Kurš svētais vai svētki?|Kam kartīte paredzēta?|Tradicionāls zeltījums, ikona, ziedi vai atturīgāks stils?",
    "Бабушке с днём Николая Чудотворца. Православная праздничная открытка с золотой рамкой, снежинками и крупной надписью.",
    "Vecmāmiņai svētā Nikolaja dienā. Tradicionāla pareizticīgo kartīte ar zelta rāmi, sniegpārslām un lielu uzrakstu."
  ],
  [
    "easter",
    "holiday",
    "Пасха",
    "Lieldienas",
    "Кому поздравление?|Светское или религиозное пожелание?|Весна, яйца, цветы, зайчики?",
    "Kam apsveikums?|Laicīgs vai reliģisks vēlējums?|Pavasaris, olas, ziedi, zaķi?",
    "Пасхальная открытка для семьи. Весенние цветы, крашеные яйца, пожелание радости.",
    "Lieldienu kartīte ģimenei. Pavasara ziedi, krāsotas olas un prieka vēlējums."
  ],
  [
    "advent",
    "holiday",
    "Адвент",
    "Advente",
    "Какая неделя Адвента?|Кому пожелание?|Свечи, венок, зимняя атмосфера?",
    "Kura Adventes nedēļa?|Kam vēlējums?|Sveces, vainags, ziemas noskaņa?",
    "Открытка ко второму Адвенту для близких. Венок с двумя горящими свечами, пожелание мира.",
    "Otrās Adventes kartīte tuviniekiem. Vainags ar divām degošām svecēm, miera vēlējums."
  ],
  [
    "midsummer",
    "holiday",
    "Лиго / Янов день",
    "Līgo / Jāņi",
    "Кому поздравление?|Пожелание на латышском или русском?|Дубовый венок, костёр, луг, традиции?",
    "Kam apsveikums?|Vēlējums latviski vai krieviski?|Ozolu vainags, ugunskurs, pļava, tradīcijas?",
    "Поздравь друзей с Лиго на латышском. Дубовый венок, костёр, цветущий луг.",
    "Apsveic draugus Līgo svētkos latviski. Ozolu vainags, ugunskurs un ziedoša pļava."
  ],
  [
    "latvia",
    "holiday",
    "Праздники Латвии",
    "Latvijas svētki",
    "Какой праздник: 4 мая, 18 ноября или другой?|Кому адресовано?|Флаг, природа, Рига, торжественный стиль?",
    "Kuri svētki: 4. maijs, 18. novembris vai citi?|Kam adresēts?|Karogs, daba, Rīga, svinīgs stils?",
    "Поздравление с 18 ноября на латышском. Флаг Латвии, вечерняя Рига, торжественный дизайн.",
    "Apsveikums 18. novembrī latviski. Latvijas karogs, vakara Rīga un svinīgs dizains."
  ],
  [
    "women",
    "holiday",
    "Женский день / 8 марта",
    "Sieviešu diena / 8. marts",
    "Кому: маме, коллеге, подруге?|Какие пожелания?|Цветы и стиль оформления?",
    "Kam: mammai, kolēģei, draudzenei?|Kādi vēlējumi?|Ziedi un noformējuma stils?",
    "Поздравь коллегу с 8 марта. Радости и вдохновения. Тюльпаны, элегантный стиль.",
    "Apsveic kolēģi 8. martā. Prieku un iedvesmu. Tulpes, elegants stils."
  ],
  [
    "men",
    "other",
    "Поздравление мужчине",
    "Apsveikums vīrietim",
    "Кому и по какому поводу?|Интересы и характер?|Сдержанный, спортивный, классический или смешной стиль?",
    "Kam un kādā notikumā?|Intereses un raksturs?|Atturīgs, sportisks, klasisks vai jautrs stils?",
    "Поздравь друга с днём рождения. Он любит рыбалку. Озеро на рассвете, пожелание удачи.",
    "Apsveic draugu dzimšanas dienā. Viņam patīk makšķerēšana. Ezers saullēktā, veiksmes vēlējums."
  ],
  [
    "graduation",
    "other",
    "Выпускной / окончание учёбы",
    "Izlaidums / mācību pabeigšana",
    "Кого поздравить и с окончанием чего?|От кого пожелание?|Что пожелать на новом этапе?",
    "Ko apsveikt un ar kā pabeigšanu?|No kā ir vēlējums?|Ko novēlēt jaunajā dzīves posmā?",
    "Поздравь выпускницу с окончанием университета от семьи. Пожелай смелости и успехов. Цветы и светлый фон.",
    "Apsveic absolventi ar universitātes pabeigšanu no ģimenes. Novēli drosmi un panākumus. Ziedi un gaišs fons."
  ],
  [
    "work",
    "other",
    "Работа / повышение / успех",
    "Darbs / paaugstinājums / panākumi",
    "Кому и с каким достижением?|Деловой или дружеский тон?|Что пожелать дальше?",
    "Kam un ar kādu sasniegumu?|Lietišķs vai draudzīgs tonis?|Ko novēlēt turpmāk?",
    "Поздравь коллегу с повышением. Пожелай уверенности и успешных проектов. Строгий современный стиль.",
    "Apsveic kolēģi ar paaugstinājumu. Novēli pārliecību un veiksmīgus projektus. Lietišķs, mūsdienīgs stils."
  ],
  [
    "retirement",
    "other",
    "Выход на пенсию",
    "Došanās pensijā",
    "Имя и профессия (если хочется)?|За что поблагодарить?|Что пожелать в новом этапе жизни?",
    "Vārds un profesija (ja vēlas)?|Par ko pateikties?|Ko novēlēt jaunajā dzīves posmā?",
    "Поздравление коллеге с выходом на пенсию. Благодарность за годы работы, пожелание путешествий. Природный фон.",
    "Apsveikums kolēģim, dodoties pensijā. Pateicība par darba gadiem, ceļojumu vēlējums. Dabas fons."
  ],
  [
    "housewarming",
    "other",
    "Новоселье",
    "Sālsmaize",
    "Кого поздравить с новым домом?|Пожелания уюта и благополучия?|Дом, ключи, растения, тёплые тона?",
    "Ko apsveikt ar jaunajām mājām?|Mājīguma un labklājības vēlējumi?|Māja, atslēgas, augi, silti toņi?",
    "Поздравь друзей с новосельем. Пожелай уюта и счастья. Светлая гостиная, растения.",
    "Apsveic draugus ar jaunajām mājām. Novēli mājīgumu un laimi. Gaiša viesistaba, augi."
  ],
  [
    "sympathy",
    "other",
    "Соболезнование",
    "Līdzjūtība",
    "Кому выразить поддержку?|Короткие уважительные слова, без лишних подробностей.|Спокойный сдержанный дизайн, свеча или цветы?",
    "Kam izteikt atbalstu?|Īsi, cieņpilni vārdi bez liekām detaļām.|Mierīgs, atturīgs dizains, svece vai ziedi?",
    "Вырази соболезнование близкому человеку. Короткие слова поддержки. Белые цветы и спокойный фон.",
    "Izsaki līdzjūtību tuvam cilvēkam. Īsi atbalsta vārdi. Balti ziedi un mierīgs fons."
  ],
  [
    "fun",
    "other",
    "Шуточное поздравление",
    "Jautrs apsveikums",
    "Кому и какой повод?|Какой безобидный юмор или общая шутка?|Какой смешной образ нужен?",
    "Kam un kāds notikums?|Kāds nekaitīgs humors vai kopīgs joks?|Kāds jautrs tēls vajadzīgs?",
    "Шуточная открытка другу на день рождения. Смешной кот в шляпе, добрая шутка про кофе.",
    "Jautra dzimšanas dienas kartīte draugam. Kaķis svētku cepurē un labsirdīgs joks par kafiju."
  ],
  [
    "engagement",
    "family",
    "Помолвка",
    "Saderināšanās",
    "Кто обручился?|Что пожелать паре?|Кольцо, цветы, стиль?",
    "Kas saderinājās?|Ko novēlēt pārim?|Gredzens, ziedi, stils?",
    "Поздравь пару с помолвкой. Пожелай любви и счастливого будущего. Нежные цветы и кольцо.",
    "Apsveic pāri ar saderināšanos. Novēli mīlestību un laimīgu nākotni. Maigi ziedi un gredzens."
  ],
  [
    "christening",
    "family",
    "Крещение ребёнка",
    "Kristības",
    "Имя ребёнка?|Кому поздравление?|Светский или религиозный стиль?",
    "Bērna vārds?|Kam apsveikums?|Laicīgs vai reliģisks stils?",
    "Поздравь семью с крещением малыша. Пожелай любви, света и здоровья. Белые цветы.",
    "Apsveic ģimeni mazuļa kristībās. Novēli mīlestību, gaismu un veselību. Balti ziedi."
  ],
  [
    "valentine",
    "holiday",
    "День святого Валентина",
    "Valentīndiena",
    "Кому признание?|Что хочется сказать?|Романтичные детали или минимализм?",
    "Kam apliecinājums?|Ko vēlies pateikt?|Romantiskas detaļas vai minimālisms?",
    "Валентинка любимому человеку. Пожелай счастливых моментов вместе. Розовые цветы и короткий текст.",
    "Valentīndienas kartīte mīļotajam cilvēkam. Novēli laimīgus mirkļus kopā. Rozā ziedi un īss teksts."
  ],
  [
    "teachers-day",
    "holiday",
    "День учителя",
    "Skolotāju diena",
    "Как зовут учителя?|За что поблагодарить?|Цветы, книги, школьная атмосфера?",
    "Kā sauc skolotāju?|Par ko pateikties?|Ziedi, grāmatas, skolas noskaņa?",
    "Поздравление учителю от учеников. Спасибо за знания и терпение. Осенние цветы и книги.",
    "Apsveikums skolotājam no skolēniem. Paldies par zināšanām un pacietību. Rudens ziedi un grāmatas."
  ],
  [
    "apology",
    "personal",
    "Извинение / примирение",
    "Atvainošanās / izlīgums",
    "Кому извинение?|Что хочешь сказать?|Спокойное оформление?",
    "Kam atvainošanās?|Ko vēlies pateikt?|Mierīgs noformējums?",
    "Открытка другу. Я жалею о своей ошибке и ценю нашу дружбу. Спокойный светлый фон.",
    "Kartīte draugam. Nožēloju savu kļūdu un novērtēju mūsu draudzību. Mierīgs, gaišs fons."
  ],
  [
    "farewell",
    "other",
    "Прощание / новый этап",
    "Atvadas / jauns posms",
    "Кто уезжает или меняет работу?|За что поблагодарить?|Что пожелать?",
    "Kas aizbrauc vai maina darbu?|Par ko pateikties?|Ko novēlēt?",
    "Открытка коллеге, который меняет работу. Спасибо за совместные проекты и удачи. Современный стиль.",
    "Kartīte kolēģim, kurš maina darbu. Paldies par kopīgajiem projektiem un veiksmi. Mūsdienīgs stils."
  ],
  [
    "save-the-date",
    "invite",
    "Save the date / объявление даты",
    "Save the date / datuma paziņojums",
    "Какое событие и чьи имена?|Точная дата?|Место, если известно, и стиль?",
    "Kāds notikums un kuru personu vārdi?|Precīzs datums?|Vieta, ja zināma, un stils?",
    "Объявление даты свадьбы Анны и Яниса, 15 июня. «Сохраните дату». Место пока не указывать. Кремовый фон.",
    "Annas un Jāņa kāzu datuma paziņojums, 15. jūnijs. «Rezervējiet datumu». Vietu pagaidām nenorādi. Krēmkrāsas fons."
  ],
  [
    "open-invite",
    "invite",
    "Открытие / выставка / презентация",
    "Atklāšana / izstāde / prezentācija",
    "Кто организует и что открывается?|Дата, время, место?|Кого приглашаем и нужен ли RSVP?",
    "Kas organizē un kas tiek atklāts?|Datums, laiks, vieta?|Ko aicinām un vai vajag RSVP?",
    "Приглашение на открытие выставки 14 сентября в 17:00. Адрес сообщим отдельно. Минимализм.",
    "Ielūgums uz izstādes atklāšanu 14. septembrī plkst. 17.00. Adresi paziņosim atsevišķi. Minimālisms."
  ]
];
const t=(ru,lv)=>lang==='lv'?lv:ru;
const occasion=$('studioOccasion'),brief=$('brief'),voice=$('voiceButton'),note=$('voiceNote'),choice=$('voiceLanguage'),cancel=$('voiceCancel');
const find=()=>data.find(d=>d[0]===occasion.value)||data[0];
let initial=window.odCheckoutOccasion||new URLSearchParams(location.search).get('category')||'auto';
if(!data.some(d=>d[0]===initial))initial='auto';
let lastLang='',selected=initial,mode='idle',stream=null,context=null,node=null,source=null,muted=null,frames=[],frameCount=0,limit=0,rate=0,timer=null,tick=null,begin=0,token=0,recognizer=null,baseText='',partial='',message='',manualLanguage=false,requestController=null;
const isActive=()=>mode!=='idle';
function changeNote(s){message=s;note.textContent=s}
function showHints(){const d=find();$('studioHintList').replaceChildren();for(const line of d[lang==='lv'?5:4].split('|')){const li=document.createElement('li');li.textContent=line;$('studioHintList').append(li)}const ex=d[lang==='lv'?7:6];$('studioExample').hidden=!ex;$('studioExample').textContent=ex||'';$('studioUseExample').hidden=!ex;$('studioUseExample').disabled=!!brief.value.trim()||busy||isActive();$('studioHintsTitle').textContent=t('Что лучше указать?','Ko labāk norādīt?');$('studioUseExample').textContent=t('Вставить пример','Ievietot piemēru');}
function update(){if(lastLang!==lang){selected=occasion.value==='auto'&&lastLang===''?initial:occasion.value;occasion.replaceChildren();const a=new Option(t(data[0][2],data[0][3]),'auto');occasion.append(a);for(const g of groups){const group=document.createElement('optgroup');group.label=t(g[1],g[2]);for(const d of data.filter(d=>d[1]===g[0]&&d[0]!=='auto'))group.append(new Option(t(d[2],d[3]),d[0]));occasion.append(group)}occasion.value=selected;if(!manualLanguage&&!isActive())choice.value='auto';lastLang=lang;showHints();}
$('studioOccasionLabel').textContent=t('Что создаём? (необязательно)','Ko veidojam? (nav obligāti)');$('studioHintsTitle').textContent=t('Что лучше указать?','Ko labāk norādīt?');$('studioUseExample').disabled=!!brief.value.trim()||busy||isActive();occasion.disabled=busy||isActive();choice.disabled=isActive()||busy;
$('voiceLabel').textContent=mode==='recording'||mode==='native'?t('Готово · '+Math.max(0,Math.ceil((45000-(Date.now()-begin))/1000))+' с','Pabeigt · '+Math.max(0,Math.ceil((45000-(Date.now()-begin))/1000))+' s'):mode==='processing'?t('Распознаём…','Atpazīstam…'):mode==='permission'?t('Микрофон…','Mikrofons…'):t('Надиктовать','Diktēt');
voice.dataset.recording=String(mode==='recording'||mode==='native');voice.disabled=busy||mode==='processing'||mode==='permission';voice.setAttribute('aria-pressed',String(mode==='recording'||mode==='native'));cancel.hidden=!isActive();cancel.textContent=t('Отмена','Atcelt');
if(isActive())$('studioButton').disabled=true;
const catBtn=$('categoryToStudio');catBtn.hidden=!(typeof category!=='undefined'&&category!=='all'&&data.some(d=>d[0]===category));catBtn.textContent=t('Создать свою открытку по этому поводу','Izveidot savu kartīti šim notikumam');if(!message&&!isActive())note.textContent=t('Говорите до 45 секунд. Текст можно проверить и исправить перед созданием.','Runājiet līdz 45 sekundēm. Pirms izveides tekstu var pārbaudīt un labot.');
}
occasion.addEventListener('change',()=>{selected=occasion.value;showHints();if(selected!=='auto')$('studioHints').open=true});
brief.addEventListener('input',()=>{ $('studioUseExample').disabled=!!brief.value.trim()||busy||isActive() });
$('studioUseExample').onclick=()=>{if(brief.value.trim())return;brief.value=find()[lang==='lv'?7:6]||'';brief.dispatchEvent(new Event('input',{bubbles:true}));brief.focus()};
choice.addEventListener('change',()=>{manualLanguage=true});
function append(text){const now=brief.value.trim(),space=now?' ':'';const available=brief.maxLength-now.length-space.length;if(available<=0){changeNote(t('Поле заполнено. Сократите текст.','Lauks ir pilns. Saīsiniet tekstu.'));return}brief.value=now+space+text.trim().slice(0,available);brief.dispatchEvent(new Event('input',{bubbles:true}));changeNote(text.trim().length>available?t('Текст добавлен не полностью: достигнут лимит поля. Проверьте окончание.','Teksts pievienots daļēji: sasniegts lauka limits. Pārbaudiet beigas.'):t('Текст добавлен. Проверьте имена, даты и пожелания.','Teksts pievienots. Pārbaudiet vārdus, datumus un vēlējumus.'));}
function cleanup(){clearTimeout(timer);clearInterval(tick);timer=tick=null;try{node?.disconnect();source?.disconnect();muted?.disconnect()}catch{}try{context?.close().catch(()=>{})}catch{}stream?.getTracks().forEach(x=>x.stop());stream=context=node=source=muted=null;}
function idle(s){cleanup();mode='idle';if(s!==undefined)changeNote(s);studioLanguage()}
function abortVoice(){token++;requestController?.abort();requestController=null;if(recognizer){try{recognizer.abort()}catch{}recognizer=null}frames=[];idle(t('Запись отменена.','Ieraksts atcelts.'))}
function encodeWav(samples,inRate){const n=Math.min(720000,Math.floor(samples.length*16000/inRate));const b=new ArrayBuffer(44+n*2),v=new DataView(b);const s=(offset,text)=>[...text].forEach((ch,i)=>v.setUint8(offset+i,ch.charCodeAt(0)));s(0,'RIFF');v.setUint32(4,b.byteLength-8,true);s(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,16000,true);v.setUint32(28,32000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);s(36,'data');v.setUint32(40,n*2,true);for(let i=0;i<n;i++){const start=Math.floor(i*inRate/16000),end=Math.max(start+1,Math.floor((i+1)*inRate/16000));let sum=0;for(let j=start;j<Math.min(end,samples.length);j++)sum+=samples[j];const val=Math.max(-1,Math.min(1,sum/(end-start)));v.setInt16(44+2*i,val<0?val*32768:val*32767,true)}return new Blob([b],{type:'audio/wav'});}
const b64=blob=>new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result).split(',')[1]);reader.onerror=reject;reader.readAsDataURL(blob)});
async function finishAudio(){if(mode!=='recording')return;const id=token,code=$('pilotCode').value.trim(),language=choice.value;mode='processing';const collected=frames,number=frameCount,sampleRate=rate;frames=[];cleanup();changeNote(t('Распознаём речь…','Atpazīstam runu…'));update();try{if(number<sampleRate*.15)throw Error('voice_empty');const samples=new Float32Array(number);let p=0;for(const f of collected){samples.set(f,p);p+=f.length}const audio=await b64(encodeWav(samples,sampleRate));if(id!==token)return;const controller=new AbortController();requestController=controller;const timeout=setTimeout(()=>controller.abort(),35000);let r;try{r=await fetch('/api/voice',{signal:controller.signal,method:'POST',headers:{'Content-Type':'application/json','X-OD-Pilot':code},body:JSON.stringify({audio,language})});}finally{clearTimeout(timeout);if(requestController===controller)requestController=null}const d=await r.json();if(id!==token)return;if(!r.ok||!d.text)throw Error(d.error||'voice_unavailable');if(code!==$('pilotCode').value.trim())throw Error('pilot_code');append(d.text);idle()}catch(e){if(id!==token)return;idle(e.message==='voice_limit'?t('Лимит голосового ввода исчерпан. Можно использовать диктовку клавиатуры.','Balss ievades limits sasniegts. Izmantojiet tastatūras diktēšanu.'):e.message==='pilot_code'?t('Для серверной диктовки нужен действующий код доступа.','Servera diktēšanai vajadzīgs derīgs piekļuves kods.'):e.message==='voice_empty'?t('Речь не распознана. Попробуйте ещё раз.','Runa nav atpazīta. Mēģiniet vēlreiz.'):t('Не удалось распознать запись. Попробуйте ещё раз или используйте клавиатуру.','Neizdevās atpazīt ierakstu. Mēģiniet vēlreiz vai izmantojiet tastatūru.'))}}
function capture(input){if(mode!=='recording')return;const take=Math.min(input.length,limit-frameCount);if(take>0){frames.push(new Float32Array(input.subarray(0,take)));frameCount+=take}if(frameCount>=limit)finishAudio()}
async function startAudio(){const id=++token;mode='permission';changeNote(t('Разрешите доступ к микрофону. Запись обрабатывается OpenAI.','Atļaujiet piekļuvi mikrofonam. Ierakstu apstrādā OpenAI.'));update();try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC||!navigator.mediaDevices?.getUserMedia)throw Error('unsupported');const ctx=new AC();context=ctx;await ctx.resume();const mic=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true},video:false});if(id!==token){mic.getTracks().forEach(x=>x.stop());return}stream=mic;rate=ctx.sampleRate;limit=Math.floor(rate*45);frames=[];frameCount=0;source=ctx.createMediaStreamSource(mic);muted=ctx.createGain();muted.gain.value=0;muted.connect(ctx.destination);
try{if(!ctx.audioWorklet)throw Error('unsupported');await ctx.audioWorklet.addModule('/voice-capture.js');if(id!==token)return;node=new AudioWorkletNode(ctx,'od-voice-capture');node.port.onmessage=e=>capture(e.data);}catch{if(id!==token)return;node=ctx.createScriptProcessor(4096,1,1);node.onaudioprocess=e=>capture(e.inputBuffer.getChannelData(0));}
source.connect(node);node.connect(muted);mode='recording';begin=Date.now();timer=setTimeout(finishAudio,45000);tick=setInterval(update,500);changeNote(t('Запись идёт. Нажмите «Готово», когда закончите.','Notiek ieraksts. Kad pabeigts, nospiediet «Pabeigt».'));update()}catch(e){if(id!==token)return;idle(t('Микрофон недоступен. Разрешите его в браузере или используйте диктовку клавиатуры.','Mikrofons nav pieejams. Atļaujiet to pārlūkā vai izmantojiet tastatūras diktēšanu.'))}}
function startNative(){const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){changeNote(t('Для голосового ввода в этом браузере введите код доступа или используйте микрофон клавиатуры.','Šajā pārlūkā ievadiet piekļuves kodu vai izmantojiet tastatūras mikrofonu.'));return}
const id=++token;const sr=new SR();recognizer=sr;const spoken=choice.value==='auto'?lang:choice.value;sr.lang=({lv:'lv-LV',ru:'ru-RU',en:'en-US'})[spoken]||'ru-RU';sr.continuous=true;sr.interimResults=true;partial='';baseText='';mode='native';begin=Date.now();changeNote(t('Говорите. Распознавание выполняет браузер.','Runājiet. Atpazīšanu veic pārlūks.'));update();sr.onresult=e=>{if(id!==token)return;let final='',interim='';for(let i=0;i<e.results.length;i++){const r=e.results[i];if(r.isFinal)final+=r[0].transcript+' ';else interim+=r[0].transcript+' '}baseText=final;partial=interim;changeNote((final+interim).trim()||t('Слушаем…','Klausāmies…'))};sr.onend=()=>{if(id!==token)return;recognizer=null;const text=(baseText+' '+partial).trim().replace(/\s+/g,' ');if(text){append(text);idle()}else idle(t('Речь не распознана. Можно попробовать с кодом доступа или клавиатурой.','Runa nav atpazīta. Mēģiniet ar piekļuves kodu vai tastatūru.'))};sr.onerror=e=>{if(id!==token)return;token++;recognizer=null;idle(t('Распознавание браузером недоступно. Введите код для серверной диктовки или используйте клавиатуру.','Pārlūka atpazīšana nav pieejama. Ievadiet kodu servera diktēšanai vai izmantojiet tastatūru.'))};try{sr.start();timer=setTimeout(()=>{try{sr.stop()}catch{}},45000);tick=setInterval(update,500)}catch{idle(t('Не удалось запустить микрофон.','Neizdevās ieslēgt mikrofonu.'))}}
voice.onclick=()=>{if(mode==='recording'){finishAudio();return}if(mode==='native'){try{recognizer?.stop()}catch{abortVoice()}return}if(isActive()||busy)return;if(brief.value.trim().length>=brief.maxLength){changeNote(t('Поле заполнено. Сократите текст.','Lauks ir pilns. Saīsiniet tekstu.'));return}if($('pilotCode').value.trim()&&navigator.mediaDevices?.getUserMedia&&(window.AudioContext||window.webkitAudioContext))startAudio();else startNative()};
cancel.onclick=abortVoice;document.addEventListener('visibilitychange',()=>{if(document.hidden&&(mode==='recording'||mode==='permission'||mode==='native'))abortVoice()});window.addEventListener('pagehide',()=>{if(isActive())abortVoice()});
window.ODStudioAssist={compose(text){const d=find();return (d[0]==='auto'?text:(t('Повод: ','Notikums: ')+t(d[2],d[3])+'. '+text));},setOccasion(id){if(data.some(d=>d[0]===id)){occasion.value=id;occasion.dispatchEvent(new Event('change'))}},count:data.length};
$('categoryToStudio').onclick=()=>{const id=category;pickView('studio');window.ODStudioAssist.setOccasion(id);brief.focus()};
const inv=$('invitationOccasion');if(inv){const btn=document.createElement('button');btn.type='button';btn.className='od-topic-action';inv.parentElement.after(btn);const updateBtn=()=>btn.textContent=t('Создать своё приглашение с AI','Izveidot savu ielūgumu ar MI');updateBtn();btn.onclick=()=>{const map={wedding:'wedding-invite',birthday:'birthday-invite',work:'formal-invite',kids:'children-invite',party:'party-invite',jubilee:'invitation',all:'invitation'};const id=map[inv.value]||'invitation';pickView('studio');window.ODStudioAssist.setOccasion(id);brief.focus()};document.addEventListener('click',e=>{if(e.target.id==='ru'||e.target.id==='lv')updateBtn()})}
const prev=studioLanguage;studioLanguage=function(){prev();update()};const oldFilters=filters;filters=function(){oldFilters();update()};update();
})();
