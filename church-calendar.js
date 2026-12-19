/* Original No sirds artwork and an expandable Orthodox calendar.
 * Fixed feasts: Julian-calendar observance shown in civil dates (1900–2099).
 * Reference: https://azbyka.ru/days/calendar/2026
 * Selected feast days, not an exhaustive menologion. */
(function(root){
'use strict';
const rows=[
 // id, artwork, fixed civil MM-DD or offset from Pascha, RU label, LV label, RU inscription, LV inscription, search aliases
 ['nicholas','nikolai','12-19','Николай Чудотворец','Svētais Nikolajs Brīnumdarītājs','С днём святителя Николая Чудотворца!','Sveicam svētā Nikolaja dienā!','день святого Николая святой Николай николу николин день зимний никола чудотворец svētais nikolajs'],
 ['nativity','nativity','01-07','Рождество Христово','Kristus Piedzimšana','С Рождеством Христовым!','Priecīgus Kristus Piedzimšanas svētkus!','рождество православное христово ziemassvētki'],
 ['christmas-eve','nativity','01-06','Рождественский сочельник','Kristus Piedzimšanas priekšvakars','Со светлым Сочельником!','Gaišu svētku priekšvakaru!','сочельник сочельником рождественский навечерие ziemassvētku priekšvakars'],
 ['epiphany','epiphany','01-19','Крещение Господне','Kunga Kristības','С Крещением Господним!','Sveicam Kunga Kristību svētkos!','крещение крещением богоявление святая вода kristības'],
 ['epiphany-eve','epiphany','01-18','Крещенский сочельник','Kunga Kristību priekšvakars','С Крещенским сочельником!','Gaišu Kunga Kristību priekšvakaru!','крещенский сочельник навечерие богоявления'],
 ['circumcision','blessing','01-14','Обрезание Господне','Kunga Apgraizīšana','С праздником Обрезания Господня!','Sveicam Kunga Apgraizīšanas svētkos!','обрезание господне'],
 ['presentation','blessing','02-15','Сретение Господне','Kunga Pretīņemšana','Со Сретением Господним!','Sveicam Kunga Pretīņemšanas svētkos!','сретение сретением'],
 ['annunciation','mother','04-07','Благовещение Пресвятой Богородицы','Vissvētākās Dievmātes Pasludināšana','С Благовещением!','Sveicam Pasludināšanas svētkos!','благовещение благовещением богородица'],
 ['forgiveness','blessing',-49,'Прощёное воскресенье','Piedošanas svētdiena','С Прощёным воскресеньем!','Gaišu Piedošanas svētdienu!','прощеное прощенным прости меня piedošana'],
 ['palm','palm',-7,'Вербное воскресенье','Pūpolsvētdiena','С Вербным воскресеньем!','Sveicam Pūpolsvētdienā!','вербное вербным вход господень в иерусалим pūpoli'],
 ['easter','easter',0,'Светлая Пасха','Kristus Augšāmcelšanās','Христос воскрес!','Kristus ir augšāmcēlies!','пасха пасхой пасхою пасхальные воскресение воистину воскрес lieldienas'],
 ['ascension','blessing',39,'Вознесение Господне','Kunga Debesbraukšana','С Вознесением Господним!','Sveicam Debesbraukšanas svētkos!','вознесение вознесением'],
 ['trinity','trinity',49,'День Святой Троицы','Svētās Trīsvienības diena','Со Святой Троицей!','Sveicam Svētās Trīsvienības svētkos!','троица троицей пятидесятница vasarsvētki'],
 ['all-saints','blessing',56,'Неделя Всех святых','Visu svēto svētdiena','С праздником Всех святых!','Sveicam Visu svēto dienā!','все святые всех святых'],
 ['nicholas-spring','blessing','05-22','Весенний Николай Чудотворец','Svētā Nikolaja pavasara diena','С днём Николая Чудотворца!','Sveicam svētā Nikolaja dienā!','святого Николая никола вешний весенний майский перенесение мощей николая'],
 ['john-nativity','blessing','07-07','Рождество Иоанна Предтечи','Jāņa Kristītāja Piedzimšana','С Рождеством Иоанна Предтечи!','Sveicam Jāņa Kristītāja Piedzimšanas svētkos!','иоанн иоанна крестителя предтечи рождество'],
 ['peter-paul','blessing','07-12','Апостолы Пётр и Павел','Apustuļi Pēteris un Pāvils','С днём Петра и Павла!','Sveicam Pētera un Pāvila dienā!','петров день петра павла апостолов'],
 ['transfiguration','blessing','08-19','Преображение Господне','Kunga Apskaidrošana','С Преображением Господним!','Sveicam Kunga Apskaidrošanas svētkos!','яблочный спас преображение'],
 ['dormition','mother','08-28','Успение Пресвятой Богородицы','Vissvētākās Dievmātes Aizmigšana','С Успением Пресвятой Богородицы!','Sveicam Dievmātes Aizmigšanas svētkos!','успение успением богородица'],
 ['beheading','blessing','09-11','Усекновение главы Иоанна Предтечи','Jāņa Kristītāja galvas nociršana','В день памяти Иоанна Предтечи','Jāņa Kristītāja piemiņas dienā','усекновение главы иоанна предтечи'],
 ['mary-nativity','mother','09-21','Рождество Пресвятой Богородицы','Vissvētākās Dievmātes Piedzimšana','С Рождеством Пресвятой Богородицы!','Sveicam Dievmātes Piedzimšanas svētkos!','богородица богородицы мария'],
 ['cross','blessing','09-27','Воздвижение Креста Господня','Kunga Krusta Paaugstināšana','С Воздвижением Креста Господня!','Gaišus Kunga Krusta Paaugstināšanas svētkus!','крест воздвижение'],
 ['protection','mother','10-14','Покров Пресвятой Богородицы','Vissvētākās Dievmātes Patvērums','С Покровом Пресвятой Богородицы!','Sveicam Dievmātes Patvēruma svētkos!','покров покровом богородицы'],
 ['entry','mother','12-04','Введение во храм Богородицы','Dievmātes Ieiešana templī','С Введением во храм Пресвятой Богородицы!','Sveicam Dievmātes Ieiešanas templī svētkos!','введение храм богородица'],
 ['kazan-summer','blessing','07-21','Казанская икона Божией Матери','Kazaņas Dievmātes ikona','С днём Казанской иконы Божией Матери!','Sveicam Kazaņas Dievmātes ikonas svētkos!','казанская божья матерь икона'],
 ['kazan-autumn','blessing','11-04','Казанская икона Божией Матери (осень)','Kazaņas Dievmātes ikona (rudens)','С днём Казанской иконы Божией Матери!','Sveicam Kazaņas Dievmātes ikonas svētkos!','казанская божья матерь икона осень'],
 ['matrona','matrona','05-02','Матрона Московская','Svētā Maskavas Matrona','С днём памяти Матроны Московской!','Sveicam svētās Maskavas Matronas piemiņas dienā!','матрона матронушка матроны'],
 ['xenia','xenia','02-06','Ксения Петербургская','Svētā Pēterburgas Ksenija','С днём памяти Ксении Петербургской!','Sveicam svētās Ksenijas piemiņas dienā!','ксения ксении ксеньюшка петербургская'],
 ['george','george','05-06','Георгий Победоносец','Svētais Georgijs Uzvarētājs','С днём святого Георгия Победоносца!','Sveicam svētā Georgija dienā!','георгий георгия победоносец'],
 ['seraphim','seraphim','08-01','Серафим Саровский','Svētais Sarovas Serafims','С днём памяти Серафима Саровского!','Sveicam svētā Sarovas Serafima dienā!','серафим серафима саровский'],
 ['andrew','blessing','12-13','Апостол Андрей Первозванный','Apustulis Andrejs Pirmaicinātais','С днём Андрея Первозванного!','Sveicam apustuļa Andreja dienā!','андрей андрея первозванный'],
 ['angel','blessing',null,'День ангела','Eņģeļa diena','С днём ангела!','Sveicam eņģeļa dienā!','именины ангел хранитель день ангела vārda diena'],
 ['blessing','blessing',null,'Божьего благословения','Dieva svētību','Божьего благословения!','Dieva svētību!','храни господь спаси и сохрани молитва вера благословение благодать'],
 ['mary','mother',null,'Под покровом Богородицы','Dievmātes aizsardzībā','Пусть Богородица хранит вас!','Lai Dievmāte jūs sargā!','божья матерь пресвятая богородица заступница покров'],
 ['saint','blessing',null,'Память святого','Svētā piemiņas diena','С днём памяти святого!','Sveicam svētā piemiņas dienā!','любого святого святая святых святитель чудотворец преподобный великомученик память редактировать имя'],
 ['radonitsa','blessing',9,'Радоница','Radonica – aizgājēju piemiņa','Светлая память усопшим','Gaiša piemiņa aizgājējiem','радоница радуница родительский день поминовение память'],
 ['trinity-saturday','blessing',48,'Троицкая родительская суббота','Trīsvienības piemiņas sestdiena','Светлая память нашим близким','Gaiša piemiņa mūsu tuviniekiem','родительская суббота поминовение усопших']
];
const entries=rows.map(([id,art,when,ru,lv,topRU,topLV,aliases])=>({id,art,when,ru,lv,topRU,topLV,aliases}));
const iso=d=>d.toISOString().slice(0,10);
function pascha(year){
 if(!Number.isInteger(year)||year<1900||year>2099)throw new RangeError('Supported years: 1900–2099');
 const a=year%4,b=year%7,c=year%19,d=(19*c+15)%30,e=(2*a+4*b-d+34)%7;
 const month=Math.floor((d+e+114)/31),day=(d+e+114)%31+1;
 return new Date(Date.UTC(year,month-1,day+13));
}
function events(year){const base=pascha(year);return entries.filter(e=>e.when!==null).map(e=>({...e,date:typeof e.when==='number'?iso(new Date(base.getTime()+e.when*86400000)):year+'-'+e.when})).sort((a,b)=>a.date.localeCompare(b.date));}
function dateKey(date=new Date()){const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Riga',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(date),get=t=>parts.find(p=>p.type===t).value;return get('year')+'-'+get('month')+'-'+get('day');}
function upcoming(date=new Date(),limit=5){let key=dateKey(date),year=Number(key.slice(0,4));return [...events(year),...(year<2099?events(year+1):[])].filter(e=>e.date>=key).slice(0,limit);}
function cards(){
 return entries.map(e=>{
 const memorial=['radonitsa','trinity-saturday'].includes(e.id), bodyRU=memorial?'Помним, любим, молимся.':e.id==='easter'?'Мира, любви и Божьей благодати!':'Мира, здоровья и Божьей благодати!',bodyLV=memorial?'Atceramies, mīlam, lūdzamies.':'Mieru, veselību un Dieva svētību!';
 const v={ru:{top:e.topRU,bottom:bodyRU},lv:{top:e.topLV,bottom:bodyLV}};
 const categories=['church',...(['nativity','christmas-eve'].includes(e.id)?['christmas']:e.id==='angel'?['name-day']:[])],asset='/templates/church/'+e.art+'.webp';
 const keywords=[e.ru,e.lv,e.topRU,e.topLV,e.aliases,'православные церковные христианские религиозные праздник бабушке дедушке маме pareizticīgie baznīcas kristīgie svētki'].join(' ');
 // The neutral church artwork is used for days without a dedicated depiction, not a purported icon of that saint.
 return {id:'church-'+e.id,asset,thumb:asset,ru:e.ru,lv:e.lv,kind:'design',section:'greeting',category:'church',categories,style:'classic',edition:'religious',collection:'whatsapp',format:'auto',color:'#f9df92',captionBox:[.735,.49,.44,.69],captionType:'religious',captionTreatment:'integrated',keywords,variants:[v],categoryVariants:Object.fromEntries(categories.map(k=>[k,[v]])),religious:true,holyDate:e.when,nativeSize:[768,512],layout:'design',price:0,rights:'original-image',composition:'photo',source:'Original AI artwork generated in ChatGPT 2026-12-19',photoTags:e.art==='nikolai'?['winter','snow','gold','trees']:e.art==='nativity'?['gold','christmas-decor','lights']:['gold','flowers',...(['blessing','easter'].includes(e.art)?['candle']:[])]};
 });
}
const api={entries,pascha,events,dateKey,upcoming,cards};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
else{root.ODChurch=api;root.CATEGORY_LABELS.church=['Церковные праздники','Baznīcas svētki'];root.VISUALS.push(...cards());}
})(typeof window!=='undefined'?window:globalThis);
