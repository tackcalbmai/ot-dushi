/* No sirds original meme collection. Each row is a separately authored joke
   in both locales. Photos are original generated assets; no viral images copied.
   Reference records are links, not permissions to republish third-party artwork. */
(function(root,factory){const data=factory();if(typeof module==='object')module.exports=data;else root.ODMemeCatalog=data})(typeof window==='undefined'?globalThis:window,function(){
const photos={
'cat-laptop':'кот кошка котик ноутбук усталость kaķis runcis dators nogurums cat laptop tired',
'receipt':'чек магазин касса покупки деньги цены чека čeks veikals iepirkšanās cenas money supermarket',
'dog':'собака щенок грязь радость suns kucēns dubļi prieks dog pet',
'office':'офис работа кофе бумаги darbs birojs kafija dokumenti office coffee',
'grandma':'бабушка чай кухня советы vecmāmiņa ome tēja virtuve granny',
'tram':'дождь снег холод остановка трамвай Рига lietus sniegs aukstums pietura tramvajs Rīga weather',
'gamer':'игра геймер комп наушники spēles geimeris dators austiņas gaming',
'cat-dinner':'кот еда картошка стол кошка kaķis ēdiens kartupeļi galds cat food',
'dad':'папа дети игрушки семья tēvs tētis bērni rotaļlietas ģimene dad kids',
'hockey':'хоккей спорт болельщик хоккеист hokejs sports līdzjutējs Latvia fan',
'ligo':'Лиго Янов день лето костер сыр венок Līgo Jāņi vasara ugunskurs siers vainags',
'potato':'картошка огород дача урожай kartupelis kartupeļi dārzs raža potato',
'phone':'телефон сообщение переписка шок telefons ziņa sarakste pārsteigums phone',
'couple':'отношения пара свидание любовь attiecības pāris randiņš mīlestība couple',
'mechanic':'машина автомобиль ремонт сервис авто auto mašīna remonts serviss car',
'student':'учеба студент школа экзамен студенты studijas skola eksāmens students',
'birthday':'день рождения енот подарок праздник dzimšanas diena jenots dāvana svētki',
'pigeon':'голубь птица остановка ожидание balodis putns pietura gaidīšana pigeon'
};
// photo | region (LV/RU/INT) | themes | Russian caption parts | Latvian caption parts
const lines=`
cat-laptop|INT|work,tech|Когда пришло письмо «быстрый вопрос»|И к нему таблица на 14 листов|Kad atnāk e-pasts par ātru jautājumu|Un pielikumā ir 14 tabulas
cat-laptop|INT|work,mood|Понедельник. 08:01.|Уже морально в пятнице|Pirmdiena. 08:01.|Domās jau piektdiena
cat-laptop|INT|pets,tech|Кот проверил твою историю поиска|И решил, что ему пора к психологу|Kaķis apskatīja tavu meklēšanas vēsturi|Un nolēma pierakstīties pie psihologa
cat-laptop|INT|tech,work|Я сохранил файл|Только не знаю, в какой из вселенных|Es saglabāju failu|Tikai nezinu, kurā Visumā
cat-laptop|INT|mood,night|Мой режим сна|Ещё один ролик. Уже утро.|Mans miega režīms|Vēl viens video. Jau rīts.
cat-laptop|RU|work,mood|Работал на себя|Теперь и начальник недоволен, и зарплаты нет|Strādāju sev|Tagad priekšnieks neapmierināts un algas nav
cat-laptop|INT|pets,work|Когда человек открыл ноутбук на диване|И коту опять надо работать с этим человеком|Kad cilvēks dīvānā atver datoru|Un kaķim atkal jāstrādā ar viņu
receipt|LV|money,latvia|Зашёл за хлебом и молоком|На кассе оформил ипотеку|Iegāju pēc maizes un piena|Pie kases noformēju hipotēku
receipt|INT|money,food|Я ничего лишнего не купил|Чек: предлагаю обсудить|Neko lieku nenopirku|Čeks: iesaku parunāt
receipt|LV|money,latvia|Когда скидка по карте|Но цена забыла про скидку|Kad atlaide ar karti|Bet cena par atlaidi aizmirsa
receipt|INT|money,work|Зарплата пришла|Зарплата познакомилась с коммуналкой и ушла|Alga ienāca|Iepazinās ar rēķiniem un aizgāja
receipt|INT|money,food|Купил кофе на вынос|В комплекте бюджет на неделю|Nopirku kafiju līdzņemšanai|Komplektā nedēļas budžets
receipt|LV|money,latvia|Раньше считали в латах|Теперь считаю, чем платить|Agrāk rēķinājām latos|Tagad rēķinu, ar ko maksāt
receipt|RU|money|Экономлю по списку|Список расширился прямо у кассы|Taupu pēc saraksta|Saraksts pie kases pēkšņi izauga
dog|INT|pets,home|Помыл полы|Хозяин, я принёс ещё немного улицы!|Izmazgāju grīdu|Saimniek, atnesu vēl mazliet āra!
dog|INT|pets,mood|Мне сказали быть собой|Вот. Грязная, но счастливая версия.|Man teica būt pašam|Lūk. Dubļaina, bet laimīga versija.
dog|INT|pets,food|Когда слышишь слово «колбаса»|Даже если оно прозвучало в соседнем доме|Kad izdzirdi vārdu desa|Pat ja kaimiņmājā
dog|INT|pets,home|Я на диван не залезал|Диван просто оказался подо мной|Es uz dīvāna nekāpu|Dīvāns vienkārši patrāpījās apakšā
dog|INT|pets,sport|Тренировка закончена|Кардио сделал хозяин, пока ловил меня|Treniņš pabeigts|Saimnieks skrēja, kamēr mani ķēra
dog|INT|pets,work|В отпуске я продуктивен|Два сна, три прогулки, четыре перекуса|Atvaļinājumā esmu produktīvs|Divas snaudas, trīs pastaigas, četras uzkodas
dog|INT|pets,friend|Когда друг сказал, что заедет на пять минут|И ты уже придумал планы до утра|Kad draugs iebrauks uz piecām minūtēm|Un plāni jau līdz rītam
office|INT|work|Когда начальник добавил «не срочно»|И через минуту спросил, готово ли|Kad priekšnieks saka, ka nav steidzami|Un pēc minūtes prasa, vai gatavs
office|INT|work,coffee|Кофе не решит все проблемы|Но без него они даже не начнут решаться|Kafija visas problēmas neatrisinās|Bet bez tās pat nesākšu
office|LV|work,money|Рабочий день закончился в пять|Работа об этом не в курсе|Darba diena beidzās piecos|Darbs par to nav informēts
office|INT|work,tech|Совещание, чтобы обсудить совещание|Нужна ещё одна встреча|Sapulce par sapulci|Vajadzīga vēl viena sapulce
office|INT|work,night|Обещала лечь рано|Но вспомнила, что завтра дедлайн|Apsolīju agri iet gulēt|Tad atcerējos rītdienas termiņu
office|INT|work,mood|Коллега: отдохни немного|Мой список дел: забавная мысль|Kolēģis: atpūties mazliet|Mans darbu saraksts: laba anekdote
office|RU|work,coffee|Первый кофе для жизни|Второй — для вежливости|Pirmā kafija dzīvei|Otrā — pieklājībai
grandma|LV|family,food|Бабушка: еды больше нет|Через минуту на столе три блюда|Ome: ēst vairs nekā nav|Pēc minūtes galdā trīs ēdieni
grandma|INT|family,relationships|Сказал бабушке, что сыт|Она услышала сигнал бедствия|Omei pateicu, ka esmu paēdis|Viņa sadzirdēja trauksmes signālu
grandma|RU|family,tech|Бабушка увидела мою новую стрижку|Интернет тут ни при чём, внучек|Ome ieraudzīja manu jauno frizūru|Internetam te nav nekāda sakara
grandma|INT|family,money|Мама спросила, сколько стоило|И я внезапно стал специалистом по скидкам|Mamma prasīja, cik maksāja|Pēkšņi kļuvu par atlaižu ekspertu
grandma|INT|family,home|Семейный чат в 6 утра|Доброе утро уже стало обязательным|Ģimenes čats sešos no rīta|Labrīts vairs nav brīvprātīgs
grandma|LV|family,holiday|На праздники поедим совсем немного|Три дома, пять салатов, семь десертов|Svētkos ēdīsim tikai nedaudz|Trīs mājas, pieci salāti, septiņi deserti
grandma|INT|family,food|Когда сказал, что на диете|Бабушка уже подогревает котлеты|Kad pateici, ka ēdīsi mazāk|Ome jau silda kotletes
tram|LV|latvia,weather|Латвийское лето|Оба дня были прекрасны|Latvijas vasara|Abas dienas bija brīnišķīgas
tram|LV|latvia,transport,weather|Вышел на трамвай без зонта|Прогноз погоды лично меня предал|Izgāju uz tramvaju bez lietussarga|Laika prognoze mani personīgi nodeva
tram|LV|latvia,weather|В Риге выпал снег|Город перешёл в пошаговый режим|Rīgā uzsniga sniegs|Pilsēta ieslēdza gājienu režīmu
tram|LV|latvia,transport|Автобус через две минуты|Это уже третьи две минуты|Autobuss pēc divām minūtēm|Jau trešās divas minūtes
tram|INT|weather,work|Утром было тепло|Вечером вернулся в другую климатическую зону|No rīta bija silti|Vakarā atgriezos citā klimata joslā
tram|LV|latvia,weather|Март в Латвии|Весна в календаре, зима по подписке|Marts Latvijā|Pavasaris kalendārā, ziema abonementā
tram|INT|weather,transport|Когда пропустил автобус|Но остался наедине с природой|Kad nokavēji autobusu|Toties paliki divatā ar dabu
gamer|INT|gaming,tech|Ещё одна катка и спать|Солнце: доброе утро, чемпион|Vēl viena spēle un gulēt|Saule: labrīt, čempion
gamer|INT|gaming,mood|Когда тиммейт написал «я прикрою»|И ты услышал только тишину|Kad komandas biedrs sola piesegt|Un pēc tam dzirdi tikai klusumu
gamer|RU|gaming,tech|Пинг 15. Всё прекрасно.|Нажал «начать» — пинг 999|Ping 15. Viss lieliski.|Spiedu sākt — ping 999
gamer|INT|gaming,relationships|Она: мы можем поговорить?|Игра: начался решающий раунд|Viņa: varam parunāt?|Spēle: sākas izšķirošā kārta
gamer|INT|gaming,work|В игре умею управлять городом|В жизни не нашёл чистые носки|Spēlē protu vadīt pilsētu|Dzīvē neatradu tīras zeķes
gamer|INT|gaming,mood|Когда победил босса с первой попытки|И случайно вышел без сохранения|Kad uzvarēji bosu ar pirmo reizi|Un nejauši izgāji bez saglabāšanas
gamer|INT|gaming,friend|Друг: я сегодня вообще не играю|Онлайн 7 часов|Draugs: šodien vispār nespēlēšu|Tiešsaistē jau septiņas stundas
cat-dinner|LV|latvia,food,pets|Когда на ужин картошка|Наконец-то серьёзная кухня|Kad vakariņās kartupeļi|Beidzot nopietna virtuve
cat-dinner|INT|food,pets|Я не попрошайничаю|Я контролирую качество|Es nediedelēju|Es kontrolēju kvalitāti
cat-dinner|INT|food,mood|Собрался заказать салат|Но пельмени смотрели слишком грустно|Gribēju pasūtīt salātus|Bet pelmeņi izskatījās pārāk skumji
cat-dinner|INT|pets,relationships|Когда человек ест без тебя|Теперь мы просто соседи|Kad cilvēks ēd bez tevis|Tagad esam tikai kaimiņi
cat-dinner|LV|latvia,food|Январь. Остатки праздничного стола.|Салат тоже получил продление контракта|Janvāris. Svētku pārpalikumi.|Salātiem arī pagarināts līgums
cat-dinner|INT|food,home|Купил полезную еду на неделю|Съел вкусную часть за вечер|Nopirku veselīgu ēdienu nedēļai|Garšīgo daļu apēdu vienā vakarā
cat-dinner|RU|pets,food|Кот требует уважения к личным границам|Кроме границ твоей тарелки|Kaķis prasa cienīt personīgās robežas|Izņemot tava šķīvja robežas
dad|INT|family,home|Убрал игрушки пять минут назад|Дети: новый сезон вышел|Pirms piecām minūtēm savācu mantas|Bērni: iznākusi jaunā sezona
dad|INT|family,night|Когда ребёнок уснул|И ты боишься дышать|Kad bērns aizmieg|Un tu baidies elpot
dad|INT|family,work|Отпуск с детьми|Рабочий день хотя бы заканчивается|Atvaļinājums ar bērniem|Darba diena vismaz beidzas
dad|INT|family,mood|Оставили папу с детьми на час|Папа повзрослел на четыре года|Tēti uz stundu atstāja ar bērniem|Tētis novecoja par četriem gadiem
dad|INT|family,home|Где пульт?|В игрушечной кухне. Логично.|Kur pults?|Rotaļu virtuvē. Loģiski.
dad|INT|family,night|План на вечер: фильм и тишина|Фильм остался в планах|Vakara plāns: filma un klusums|Filma palika plānos
dad|INT|family,holiday|Дети открыли подарки|Самый интересный подарок — коробка|Bērni atvēra dāvanas|Interesantākā dāvana — kaste
hockey|LV|latvia,sport|Я не кричу на телевизор|Я помогаю сборной тактически|Es nekliedzu uz televizoru|Es taktiski palīdzu izlasei
hockey|LV|latvia,sport|Латвия сравняла счёт|На секунду соседи стали семьёй|Latvija izlīdzina rezultātu|Uz sekundi kaimiņi kļūst par ģimeni
hockey|LV|latvia,sport|Когда матч дошёл до овертайма|Сердце запросило замену|Kad spēle aiziet papildlaikā|Sirds pieprasīja maiņu
hockey|LV|latvia,sport|Смотрю хоккей спокойно|Пока шайба не у наших ворот|Hokeju skatos mierīgi|Kamēr ripa nav pie mūsu vārtiem
hockey|LV|latvia,sport|Все эксперты после матча|Я тоже тренер с дивана|Pēc spēles visi eksperti|Es arī esmu dīvāna treneris
hockey|INT|sport,friend|Друзья сказали, что просто посмотрим матч|Уже обсуждаем состав следующего чемпионата|Draugi teica, ka tikai skatīsimies spēli|Jau apspriežam nākamā čempionāta sastāvu
hockey|LV|latvia,sport|Один сейв вратаря|Миллион виртуальных объятий|Viens vārtsarga seivs|Miljons virtuālu apskāvienu
ligo|LV|latvia,holiday,food|На Лиго я буду культурно отдыхать|Через час ищу сыр и соседей|Līgo vakarā atpūtīšos kulturāli|Pēc stundas meklēju sieru un kaimiņus
ligo|LV|latvia,holiday|Я обещал вернуться до темноты|Хорошо, что на Янов день почти не темнеет|Apsolīju atgriezties pirms tumsas|Labi, ka Jāņos gandrīz nesatumst
ligo|LV|holiday,latvia,weather|На Лиго обещают дождь|Традиции соблюдены|Līgo solīts lietus|Tradīcijas ievērotas
ligo|LV|latvia,holiday,food|Купили сыр на всю компанию|Компания пока не приехала, сыра уже нет|Nopirkām sieru visiem|Draugi vēl nav atbraukuši, siera vairs nav
ligo|LV|latvia,holiday|Венок получился огромным|Зато ни одной мысли о работе|Vainags sanāca milzīgs|Toties nevienas domas par darbu
ligo|LV|latvia,holiday|Говорили, будет тихий вечер|А мы нашли аккордеон|Teica, ka būs kluss vakars|Bet atradām akordeonu
ligo|LV|latvia,holiday|В 4 утра на Янов день|Кто-то ещё спрашивает, где кофе|Četros no rīta Jāņos|Kāds vēl jautā, kur kafija
potato|LV|latvia,food,home|Посадил один картофель|Семейный стартап запущен|Iestādīju vienu kartupeli|Ģimenes jaunuzņēmums palaists
potato|LV|latvia,food|Изысканный гарнир|Картошка. Но на этот раз красиво.|Izsmalcināta piedeva|Kartupelis. Šoreiz skaisti.
potato|LV|latvia,home,weather|Прогноз обещал сухо|Огород выбрал другое мнение|Prognoze solīja sausu laiku|Dārzam bija cits viedoklis
potato|INT|money,food|Собрал урожай|Стоимость: три выходных и спина|Novācu ražu|Cena: trīs brīvdienas un mugura
potato|LV|latvia,food|Когда дома нет картошки|План ужина аннулирован|Kad mājās nav kartupeļu|Vakariņu plāns atcelts
potato|INT|home,mood|Садоводство успокаивает|Пока слизни не увидели твою рассаду|Dārza darbi nomierina|Kamēr gliemeži nav atraduši stādus
potato|LV|latvia,food|Дача: отдых на природе|Природа вручила лопату|Lauki: atpūta dabā|Daba iedeva lāpstu
phone|INT|tech,relationships|Сообщение прочитано|Мозг уже написал три сезона сериала|Ziņa izlasīta|Smadzenes jau sarakstīja trīs seriāla sezonas
phone|INT|tech,mood|Когда случайно лайкнул фото пятилетней давности|Переезд в другой город кажется разумным|Kad nejauši ieliki patīk piecu gadu vecam foto|Pārcelšanās uz citu pilsētu šķiet saprātīga
phone|INT|tech,friend|Друг отправил голосовое на восемь минут|Я заказал попкорн|Draugs atsūtīja astoņu minūšu balss ziņu|Pasūtīju popkornu
phone|INT|tech,work|Рабочий чат ожил в воскресенье|Я никогда не видел это уведомление|Darba čats atdzīvojās svētdienā|Šo paziņojumu es nekad neredzēju
phone|INT|tech,money|Телефон предложил обновление|Память предложила мне взрослеть|Telefons piedāvāja atjauninājumu|Atmiņa piedāvāja izaugt
phone|INT|tech,mood|Когда банковское приложение просит оценку|После просмотра баланса|Kad bankas lietotne prasa vērtējumu|Pēc atlikuma apskates
phone|RU|tech,friend|Скинул один смешной ролик|Теперь у нас общий архив из 600 видео|Aizsūtīju vienu smieklīgu video|Tagad mums ir kopīgs arhīvs ar 600 video
couple|INT|relationships,food|Мы оба не хотим есть|Заказали три блюда на двоих|Mēs abi negribam ēst|Pasūtījām trīs ēdienus uz diviem
couple|INT|relationships,home|Она сказала: выбери фильм сам|Я выбрал неправильный уровень сложности|Viņa teica: izvēlies filmu pats|Izvēlējos nepareizo grūtības līmeni
couple|INT|relationships,friend|Когда познакомился с её друзьями|Начинается устный экзамен|Kad iepazinies ar viņas draugiem|Sākas mutiskais eksāmens
couple|INT|relationships,money|Романтический ужин|Затем романтическая проверка банковского счёта|Romantiskas vakariņas|Pēc tam romantiska konta atlikuma pārbaude
couple|INT|relationships,home|«Нам нечего надеть»|В шкафу свой маленький торговый центр|Mums nav ko vilkt|Skapī savs mazais tirdzniecības centrs
couple|INT|relationships,holiday|Забыл дату знакомства|Но дата следующего ТО в голове навсегда|Aizmirsu iepazīšanās datumu|Toties auto apkopes datumu zinu no galvas
couple|RU|relationships,mood|Мы решили не спорить|Теперь спорим, кто предложил не спорить|Nolēmām nestrīdēties|Tagad strīdamies, kurš to ierosināja
mechanic|INT|transport,money|Механик: мелочь, ничего серьёзного|Счёт пришёл с высшим образованием|Meistars: sīkums, nekas nopietns|Rēķins ieradās ar augstāko izglītību
mechanic|INT|transport,home|Звук появился только вчера|И исчез, когда приехал в сервис|Skaņa parādījās tikai vakar|Un pazuda, kad atbraucu uz servisu
mechanic|LV|latvia,transport|Техосмотр пройден|Машина тоже отмечает праздник|Tehniskā apskate izieta|Arī mašīna svin svētkus
mechanic|INT|transport,weather|В мороз завёл машину с первого раза|Это моя сегодняшняя личная победа|Salā auto iedarbojās ar pirmo reizi|Mana šodienas personīgā uzvara
mechanic|INT|transport,money|Купил машину, чтобы экономить время|Теперь живу в очереди на сервис|Nopirku auto, lai taupītu laiku|Tagad dzīvoju servisa rindā
mechanic|INT|transport,tech|Загорелась новая лампочка|Машина решила украсить салон|Iedegās jauna lampiņa|Auto nolēma izrotāt salonu
mechanic|RU|transport,mood|Починил одну деталь|Остальные решили познакомиться друг с другом|Salaboju vienu detaļu|Pārējās nolēma savā starpā iepazīties
student|INT|school,night|Готовлюсь к экзамену заранее|Заранее — это вечером накануне|Gatavojos eksāmenam laikus|Laikus — vakarā pirms eksāmena
student|INT|school,coffee|Учёба идёт отлично|На кофе уже можно защитить диплом|Studijas iet lieliski|Par kafiju jau varētu aizstāvēt diplomu
student|LV|school,latvia|Сессия в университете|Календарь перестал различать дни недели|Sesija universitātē|Kalendārs vairs neatšķir nedēļas dienas
student|INT|school,tech|Скопировал конспект|Знания почему-то не скопировались|Nokopēju pierakstus|Zināšanas nez kāpēc nenokopējās
student|INT|school,mood|Когда выучил билет номер три|И вытянул тринадцать|Kad iemācījies trešo biļeti|Un izvilki trīspadsmito
student|INT|school,work|Преподаватель: это элементарно|Я даже название темы понял не сразу|Pasniedzējs: tas ir elementāri|Es pat tēmas nosaukumu uzreiz nesapratu
student|RU|school,night|Утром я точно буду бодрым|Утром: где мой диплом по недосыпу?|No rīta noteikti būšu možs|No rīta: kur mans diploms par negulēšanu?
birthday|INT|holiday,birthday,friend|С днём рождения!|Пусть денег будет больше, чем свечей|Daudz laimes dzimšanas dienā!|Lai naudas vairāk nekā svecīšu
birthday|INT|holiday,birthday|Ещё один год опыта|И ни одного года скуки|Vēl viens pieredzes gads|Un neviens garlaicības gads
birthday|INT|holiday,birthday,friend|Желаю счастья, здоровья|И чтобы доставка приходила раньше обещанного|Novēlu laimi un veselību|Un lai kurjers atbrauc ātrāk, nekā solīts
birthday|INT|holiday,birthday,money|Подарок не главное|Главное, что чек потерялся|Dāvana nav galvenais|Galvenais, ka čeks pazuda
birthday|INT|holiday,birthday,food|Празднуем скромно|Енот уже заказал торт|Svinam pieticīgi|Jenots jau pasūtīja kūku
birthday|LV|holiday,birthday,latvia|С днём именин!|Пусть сегодня угощают тебя, а не ты всех|Sveiciens vārda dienā!|Lai šodien cienā tevi, nevis tu visus
birthday|INT|holiday,birthday|Возраст — просто число|Торт — уже инженерный проект|Vecums ir tikai skaitlis|Kūka jau ir inženierprojekts
pigeon|LV|latvia,transport|В Риге жду автобус|Голубь уже успел сменить маршрут|Rīgā gaidu autobusu|Balodis jau nomainījis maršrutu
pigeon|INT|mood,transport|Когда пришёл на встречу раньше|И теперь притворяешься занятым|Kad ieradies uz tikšanos agrāk|Un tagad izliecies aizņemts
pigeon|INT|mood,friend|Друг: я уже выхожу|Я через двадцать минут всё ещё здесь|Draugs: es jau eju ārā|Pēc divdesmit minūtēm joprojām šeit
pigeon|INT|transport,mood|Планировал короткую поездку|GPS нашёл новый смысл жизни|Plānoju īsu braucienu|GPS atrada jaunu dzīves jēgu
pigeon|LV|latvia,weather|Солнечный день в феврале|Не спугните его|Saulaina diena februārī|Tik nenobiedējiet to
pigeon|INT|mood,food|Когда сказал, что не голоден|Но кто-то открыл пакет чипсов|Kad teici, ka neesi izsalcis|Bet kāds atvēra čipsu paku
pigeon|INT|mood,tech|Мне объяснили всё простыми словами|Я запомнил только интонацию|Man visu izskaidroja vienkāršiem vārdiem|Atceros tikai intonāciju
`.trim().split('\n');
const originals=lines.map((line,i)=>{const [photo,region,topics,rt,rb,lt,lb]=line.split('|');return {id:'ns-meme-'+String(i+1).padStart(3,'0'),kind:'original',region,topics:topics.split(','),photo,url:'/templates/memes/'+photo+'.webp',title:{ru:rt,lv:lt},caption:{ru:{top:rt,bottom:rb},lv:{top:lt,bottom:lb}},keywords:photos[photo],rights:'original-generated-photo-and-copy',year:2026}});
const source={
lv2009:'https://knowyourmeme.com/memes/aizver-muti',
lvknife:'https://knowyourmeme.com/memes/translate-sharp-knife-into-latvian',
lv2013:'https://jauns.lv/raksts/zinas/98512-vini-mus-uzjautrinaja-un-sokeja-visvairak-latvijas-interneta-2013-gada-hiti-tops',
latgale:'https://deepbaltic.com/2021/05/11/meming-in-a-minority-language-young-latgalians-and-the-internet/',
lvsport:'https://tv3.lv/sports/hokejs/hokejs2024/godlevskis-radisies-murgos-slovakiem-un-hokejs-silda-ka-labs-sekss-soctiklu-lietotaji-sasniedz-agoniju-pec-latvijas-izlases-uzvaras-par-slovakiju/',
lvtram:'https://tv3.lv/zinas/ekonomika/soctiklos-kritize-svetku-tramvaja-noformejumu-riga-liepajas-tramvajs-ieliekot-kloki/',
lvpotato:'https://www.la.lv/kartupeli-ir-nabagu-ediens-kas-to-saka-kaut-kadi-rigas-svauksti-vai-soctiklos-uzvirmo-aizvainojuma-vetra',
lvtrue:'https://ir.lv/rubrika/personiba/terapija-ar-humoru-ka-true-latvian-video-arste-latviesu-kompleksus.221515',
lvbutterfly:'https://www.la.lv/foto-video-par-so-vinam-automatiski-pienakas-12-punkti-dons-sajusmina-pasauli-salidzinot-latviju-ar-taureni',
lvjokes:'https://lr1.lsm.lv/lv/raksts/labriit/madis-musts-tas-ka-latviesi-joko-par-vinu-lenumu-igauniem-ir-kas.a191303/',
lvstudy:'https://tv3.lv/zinas/zinatne-un-tehnologijas/tehnologijas/vai-tapis-jauns-folkloras-zanrs-petnieki-sakusi-petit-interneta-memes/',
lvkind:'https://lr1.lsm.lv/lv/raksts/kulturas-rondo/makslinieks-eriks-caune-izstade-caption-this-iepazistina-ar-meme.a127009/',
lv2018:'https://rebaltica.lv/2018/08/10-popularakas-politiskas-memes-sovasar/',
lvtenor:'https://tenor.com/en-GB/view/funny-latvija-latvia-latvian-meme-gif-8658796407373570013',
ruold:'https://trends.rbc.ru/trends/amp/news/693677519a79475e119438af',
ru24:'https://t-j.ru/list/best-memes-2024/',
rurank:'https://www.mlg.ru/ratings/research/13627/',
ru23:'https://t-j.ru/list/best-memes-2023/',
ru25:'https://t-j.ru/list/best-memes-2025/',
ru25vk:'https://www.mvideo.ru/blog/korotko/sam-reshu-okak-i-pu-pu-pu-samye-populyarnye-memy-2025-goda-po-versii-vkontakte',
ru21:'https://nokta.md/povezlo-povezlo-poiskovik-google-sobral-samye-yarkie-memy-runeta-2021/',
ru22:'https://www.mn.ru/smart/puzatyj-mask-pechal-nyj-makron-i-darkony-kakimi-memami-runetu-zapomnilsya-2022-j'
};
// Each source is an editorial/primary reference; year is coverage/viral period, not asserted origin.
const refs=`
LV|2009|lv2009|Aizver muti!|Aizver muti! — Ингмарс Лидака|reaction,latvia|aizver muti līdaka лидaка замолчи рот aizver muti shut up
LV|2009|lv2009|Kreisais zoodārzs|Крейсайс зоодарзс — реплика о зоопарке|reaction,latvia|kreisais zoodarzs lidaka zooloģiskais dārzs зоопарк
LV|2020|lvknife|Ass nazis / sharp knife|Латышский перевод sharp knife|tech,latvia|ass nazis ass nazi sharp knife nazis tulkojums перевод острый нож
LV|2013|lv2013|Paldies, Latiņam!|Прощание с латом|money,latvia|lats lati latins lata eiro nauda nostalģija лат латы евро
LV|2018|lv2018|PaKruto un Vējoņa angļu valoda|Ремиксы английского Вейониса (история)|latvia,reaction|pakruto vējonis vejonis angļu valoda английский
LV|2021|latgale|Latgaliešu memes|Латгальские мемы — подборка|latvia,home|latgale latgalieši latgaliski kopusvātki latgalian латгалия латгальские
LV|2024|lvsport|GODļevskis|Гудлевскис — реакция хоккейных фанатов|latvia,sport,reaction|gudļevskis gudlevskis godlevskis hokejs slovākija хоккей вратарь словaкия
LV|2022|lvtram|Rīgas un Liepājas svētku tramvaji|Рижский и Лиепайский рождественские трамваи|latvia,transport,holiday|rīga liepāja tramvajs ziemassvētki сравнение трамвай
LV|2024|lvpotato|Kartupeļi — nabagu ēdiens?|Картошка и спор в латышском интернете|latvia,food,money|kartupelis kartupeļi nabagu ēdiens картошка картофель
LV|2026|lvtrue|True Latvian / Knowyourlatvians|True Latvian — латышский бытовой юмор|latvia,home,food,holiday|true latvian knowyourlatvians dainis rijkuris latvieši ziemassvētki рига латыши
LV|2024|lvbutterfly|Dons un Latvijas taurenis|Донс — Латвия в форме бабочки|latvia,reaction|dons taurenis eirovīzija eurovision латвия бабочка евровидение
LV|2024|lvjokes|Joki par igauņiem|Латвийские интернет-шутки о соседях|latvia,home|igaunija igauņi igauņu joki эстонцы эстония
LV|2020|lvstudy|Studentu mīmi / LKA|Латвийские студенческие мемы|latvia,school|studenti sesija studijas eksāmens LKA учеба сессия
LV|2020|lvkind|Kindzulis|Киндзулис — предшественник мемов|latvia,reaction|kindzulis satīra folklora сатира
LV|2024|lvtenor|Tu smirdi, tu pirdi|Латышская рифмованная реакция|latvia,reaction|tu smirdi tu pirdi boja manu sirdi ulmanis
RU|2015|ruold|Ничоси|Ничоси|reaction|ничего себе удивление wow surprised pārsteigums
RU|2010|ruold|Кандибобер|Кандибобер|reaction,home|головной убор красная шапка имя странно cepure
RU|2016|ruold|Я думала, сова|Я думала, сова|pets,reaction|сова птица удивление pūce pārsteigums
RU|2012|ruold|Нельзя просто так взять и…|Нельзя просто так взять и…|reaction,work|боромир сложно нельзя просто так one does not simply nevar vienkārši
RU|2012|ruold|Расскажи мне ещё раз|Расскажи мне ещё раз|reaction,relationships|вилли вонка сарказм ну расскажи tell me again ironija
RU|2021|ru21|Повезло, повезло|Повезло, повезло|reaction,gaming|удача повезло gaming laime paveicās
RU|2021|ru21|Амогус|Амогус|gaming|among us амогус sus aizdomīgi
RU|2022|ru22|Дарконы|Дарконы|tech,reaction|скрещивание нейросеть гибрид драконы AI
RU|2023|ru23|Let me do it for you|Собака с длинным носом|pets,reaction|борзая нос собака lemme do it suns garš deguns
RU|2023|ru23|Шайлушай|Шайлушай|pets,reaction|синий гриб кот смурф cat smurf kaķis
RU|2024|ru24|Оплата у психолога не прошла|Оплата у психолога не прошла|money,mood|психолог терапия воспоминания оплата psihologs terapija
RU|2024|ru24|Мистер Фреш|Мистер Фреш|pets,food|кот кормушка косой взгляд mister fresh kaķis
RU|2024|ru24|Стоять, ковбой|Стоять, ковбой|reaction|ковбой стой остановка cowboy stāvi
RU|2024|ru24|Гооол|Гооол|sport,reaction|гол футбол радость vārti futbols
RU|2024|ru24|Причина тряски?|Причина тряски?|reaction,mood|тряска нервничать дрожь kāpēc trīci
RU|2024|ru24|Постой, а можно я с тобой?|Постой, а можно я с тобой?|relationships,friend|с тобой компания отношения draudzība
RU|2024|ru24|Грустный хомяк|Грустный хомяк|pets,mood|хомяк грусть глаза sad hamster skumjš kāmis
RU|2024|ru24|Педро (енот)|Педро — енот|pets,reaction|енот танцует круг pedro jenots
RU|2024|ru24|Шик шак шок|Шик шак шок|reaction|шок реакция šoks
RU|2024|ru24|Кот танцует тектоник|Кот танцует тектоник|pets,reaction|кот танец тектоник kaķis dejo
RU|2024|ru24|Чиназес, сюда|Чиназес, сюда|reaction,mood|чиназес радость удача prieks
RU|2024|ru24|Гном в торговом центре|Гном в торговом центре|reaction,home|гном торговый центр абсурд rūķis
RU|2024|ru24|Тапать хомяка|Тапать хомяка|gaming,money|hamster kombat тапать хомяк spēle kāmis
RU|2024|ru24|Кот-колдун Чизболл|Кот-колдун Чизболл|pets,reaction|кот волшебник cheeseball kaķis burvis
RU|2024|ru24|Николай Василенко|Николай Василенко|mood,reaction|улыбка спокойствие доброта smaids miers
RU|2024|rurank|Обоюдно / абаюдна|Обоюдно / абаюдна|friend,reaction|абаюдна обоюдно жест savstarpēji
RU|2024|rurank|Карась и прикормка|Карась и прикормка|food,reaction|рыбалка карась прикормка рыба makšķerēšana
RU|2024|rurank|Босс КФС|Босс КФС|food,work|kfc ресторан кассир bоss šefs
RU|2024|rurank|Каневский — никто ничего не…|Каневский — ироничная история|reaction|каневский следствие вели расследование izmeklēšana
RU|2024|rurank|Лучшая версия себя|Лучшая версия себя|mood,work|саморазвитие мотивация labākā versija
RU|2024|rurank|Чезабретто|Чезабретто|reaction|чезабретто абсурд странно
RU|2024|rurank|Блонды гламур|Блонды гламур|reaction,relationships|блонд гламур mode stils
RU|2025|ru25vk|Сам решу|Сам решу-у-у|reaction,family|сам решу решение pats izlemšu
RU|2025|ru25vk|Лев без удовольствия|Лев, который всё делает без удовольствия|work,mood,pets|лев без удовольствия усталость lauva bez prieka
RU|2025|ru25vk|А ничё тот факт, что|А ничё тот факт, что|reaction|адекватная а ниче факт fakts
RU|2025|ru25vk|Бро…|Бро…|friend,reaction|бро брат дружба bro draugs
RU|2025|ru25vk|Пу-пу-пу|Пу-пу-пу|reaction,mood|пупупу неловко замешательство neveikli
RU|2025|ru25|Бобр за столом|Бобр за столом|pets,food|бобр стол животное bebrs galds
`.trim().split('\n').map((line,i)=>{const [region,year,s,lv,ru,topics,keywords]=line.split('|');return {id:'ns-ref-'+String(i+1).padStart(3,'0'),kind:'reference',region,year:Number(year),title:{ru,lv},topics:topics.split(','),keywords,source:source[s],rights:'reference-only',usage:{ru:'История интернет-шутки и примеры у источника.',lv:'Mīma vēsture un piemēri avotā.'}}});
return {originals,refs,photos};
});
