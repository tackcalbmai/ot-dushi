/* Local bilingual keyword search. No API or generated artwork. */
(function(root){
'use strict';
const normalize=s=>String(s??'').toLowerCase().replace(/ё/g,'е').normalize('NFD').replace(/\p{Diacritic}/gu,'').replace(/[^\p{L}\p{N}\s]/gu,' ').replace(/\s+/g,' ').trim();
const words=s=>normalize(s).split(' ').filter(Boolean);
const lex={
 church:['церковн*','православн*','религиозн*','христианск*','baznic*','pareiztic*','kristig*','orthodox'],
 recovery:['выздоравл*','выздоров*','поправля*','поправит*','поправк*','не болей*','не боле*','восстановления здоровья','atvesel*','izvesel*','veselo*','neslimo','get well','speedy recovery','recovery'],
 birthday:['день рождения','днем рождения','дня рождения','др','birthday','happy birthday','dzimsanas dien*'],
 morning:['доброе утро','с добрым утром','утр*','labrīt','labrit','rita','rīts','good morning','morning'],
 night:['спокойной ночи','доброй ночи','сладких снов','добрых снов','ночь','ar labunakti','labunakti','saldus sapnus','good night'],
 day:['хорошего дня','добрый день','хороший день','jauku dienu','labdien','nice day'],
 weekend:['выходн*','brivdien*','weekend','хорошего отдыха','jauku atputu'],
 'name-day':['именины','именин*','день ангела','днем ангела','varda dien*','nameday','name day'],
 jubilee:['юбиле*','jubilej*','anniversary celebration'],
 'new-year':['новый год','новым годом','нового года','jaunais gads','jauno gadu','new year'],
 christmas:['рождество','рождеством','рождества','рождеству','ziemassvetki','ziemassvetkiem','ziemassvetkus','christmas'],
 advent:['адвент*','advent*'],
 wedding:['свад*','молодожен*','годовщина свадьбы','kazu','kazas','kazam','kaz* gadadien*','wedding'],
 love:['любов*','люблю','романтик*','валентин*','milstib*','milu','valentin*','love'],
 thanks:['спасибо','благодар*','paldies','pateic*','thank you','thanks','поддержк*','atbalst*'],
 family:['семь*','семей*','родным','близким','gimen*','tuvakaj*','family'],
 work:['работ*','коллег*','начальник*','делов*','професси*','darba','darbs','lietisk*','kolēģ*','koleg*','business','corporate'],
 invitation:['приглаш*','пригласи*','пригласит*','ielug*','invitation','invite'],
 latvia:['лиго','лиго','янов день','janu dien*','ligo','латви*','latvij*'],
 women:['женщин*','девуш*','sieviet*','women'],
 men:['мужчин*','мужск*','viries*','men'],
 kids:['детск*','ребен*','ребён*','bernu','berniem','kids'],
 party:['вечерин*','ballit*','party']
};
const stop=new Set(words('фото фотография фотографии фотографий фотографию фотографиями фотка фотки фоток фотку изображение изображения рисунок рисунки тема теме тематике тематические тематическая картинкой фотографией attels atteli foto fotogrāfija fotografijas attelu photo photos image images picture pictures с со на в во к ко у о об по для от за из и или а не мне вам тебе своему свою мою моей пожалуйста хочу найди найти показать покажи отправить сделай ищу нужна нужно нужен открытка открытки открыток открытку пожелание пожелания пожеланий поздравление поздравления поздравить поздравь красивая красивые красивую красивое красивый нежная нежные теплые добрые скорейшего скорейшее скорейшего скорей быстрей быстрее скорее скорого поскорее скорого быстрого желаю пожелать желаем пусть очень картинка картинки gif гиф гифка гифки kartite kartites kartiti apsveikums apsveikumu velejums velejumu atrast mekleju ludzu atru atra atros drizu drizas drizu skaista skaistu skaistas man tev jums ar uz par no un lai velu atru drizu please card cards greeting greetings wish wishes find show me a the to for with and'));
const topicLex={"winter":["зим*","мороз*","ziema","ziemas","ziemu","ziemigs*","winter"],"snow":["снег*","снеж*","сугроб*","snieg*","snow","snowy"],"christmas-decor":["рождественск*","ziemassvetk*","christmas"],"christmas-tree":["елка","елки","елку","елкой","елочке","елочк*","eglite*","eglit*"],"newyear-decor":["новогодн*","jaungad*"],"spring":["весна","весной","весенн*","pavasar*","spring"],"summer":["лето","летом","летний","летняя","летние","летних","vasar*","summer"],"autumn":["осень","осенью","осенн*","ruden*","autumn"],"dog":["собак*","собач*","щен*","пес","песик*","пса","псу","псом","suns","suni","sunim","suna","suniem","sunus","suniti","sunits","kucen*","dog","dogs","puppy","puppies"],"retriever":["ретривер*","retriver*","retriever*"],"cat":["кот","кота","коту","котом","коты","котов","котик*","котен*","кошк*","кошеч*","kakis","kaki","kakim","kaka","kakeni","cat","cats","kitten*","kaken*","kakus","кошечк*","котя*","котят*","киск*","киса","кису"],"animals":["животн*","звер*","dzivniek*","animal*"],"coffee":["кофе","кофейн*","капучин*","эспрессо","латте","kafij*","kapucin*","espresso","latte","coffee"],"tea":["чай","чая","чаем","чайный","чайная","teja","tejas","teju","tea"],"breakfast":["завтрак*","brokast*","breakfast"],"cafe":["кафе","kafejnic*","cafe"],"flowers":["цветы","цветов","цветами","цветок","цветочн*","цветочк*","zied*","pukes","puku","pukem","flowers","flower"],"bouquet":["букет*","puski","puskis","bouquet*"],"peonies":["пион*","peonij*","peony","peonies"],"roses":["роза","розы","розу","розами","розах","розочк*","rozes","roze","rozu","rozem","rose","roses"],"tulips":["тюльпан*","tulp*","tulip*"],"daisies":["ромаш*","margriet*","daisy","daisies"],"plants":["растени*","зелень","augi","augus","augu","plant","plants"],"eucalyptus":["эвкалипт*","eikalipt*","eucalyptus"],"olive":["олива","оливы","оливк*","olivkok*","olive"],"forest":["лес","леса","лесу","лесом","лесной","лесная","лесные","лесах","mezs","meza","mezi","mezu","forest*"],"trees":["дерево","деревья","деревьев","деревьями","koks","koki","koku","kokiem","tree","trees"],"mountains":["гора","горы","горами","горах","горный","горная","горные","kaln*","mountain*"],"lake":["озер*","ezer*","lake","lakes"],"sea":["море","моря","морем","морской","морская","морские","jura","juras","juru","sea","ocean"],"water":["вода","воды","воду","водоем*","udens","udeni","water"],"sailboat":["парус*","яхт*","buras","buru","jaht*","sailboat*","yacht*"],"landscape":["пейзаж*","ainav*","landscape*"],"nature":["природ*","daba","dabas","dabu","nature"],"sunrise":["рассвет*","saullekt*","sunrise"],"sunset":["закат*","saulriet*","sunset"],"sun":["солнц*","солнечн*","saule","saules","sauli","sunshine","sun"],"sky":["небо","небес*","debesis","debesu","sky"],"moon":["луна","луной","лунн*","meness","menesi","moon"],"night":["ночн*","nakts","naksnig*"],"lantern":["фонар*","latern*","lantern*"],"candle":["свеч*","svece","sveces","sveci","candle*"],"fireplace":["камин*","kamin*","fireplace"],"cabin":["домик*","избушк*","maja","majina","cabin*","cottage"],"home":["домашн*","дом","дома","majas","home"],"table":["стол","столом","столе","столик*","gald*","table"],"cake":["торт*","torte","tortes","torti","cake*"],"chocolate":["шоколад*","sokolad*","chocolate"],"dessert":["десерт*","сладост*","desert*","dessert*"],"berries":["ягод*","ogas","ogu","ogam","berries","berry"],"balloons":["шары","шарами","шаров","шаром","шарики","шариков","шариками","balon*","balloon*"],"gift":["подар*","davan*","gift*","present*"],"teddy":["мишк*","плюшев*","lacit*","teddy"],"toys":["игруш*","rotalliet*","toy","toys"],"rings":["кольца","кольцо","кольцами","колец","gredzen*","ring","rings"],"paper":["бумаг*","papir*","paper"],"stationery":["конверт*","aploksn*","stationery","envelope"],"ribbon":["лент*","бант*","lent*","ribbon*"],"velvet":["бархат*","samt*","velvet"],"lace":["кружев*","mezgin*","lace"],"gold":["золот*","zelt*","gold*"],"romance":["романтичн*","romantisks","romantiska","romance"],"evening":["вечер","вечерний","вечерняя","vakar*","evening"],"garden":["сад","саду","садовый","садовые","darzs","darza","darzu","garden"],"outdoor":["ara","outdoors"],"wreath":["венок","венка","венки","vainag*","wreath"],"lights":["огоньки","огоньков","гирлянд*","gaismin*","lights"],"geometry":["геометр*","geometr*","geometry"],"cocoa":["какао","горячий шоколад","kakao","cocoa"],"mug":["кружк*","чашк*","krūz*","kruz*","tasit*","mug","cup"],"cookie":["печень*","cepum*","cookie*"],"blanket":["плед*","одеял*","sega","segas","sedz*","blanket*"],"heart":["сердечк*","sirsnin*","heart*"]};
const vocab={
 'пион':['пион*','peonij*','peony','peonies'],'розы':['роз*','roz*','rose','roses'],'тюльпаны':['тюльпан*','tulp*','tulip*'],'ромашки':['ромаш*','margriet*','daisy','daisies'],'цветы':['цвет*','zied*','flower*','bouquet','букет*','puk*'],'кофе':['кофе','kafij*','coffee'],'море':['мор*','jur*','sea','ocean'],'снег':['снег*','снеж*','snieg*','snow'],'кот':['кот*','кош*','kak*','cat','kitten'],'собака':['собак*','щен*','ретривер*','retriever*','sun*','dog','puppy'],'торт':['торт*','tort*','cake'],'шары':['шар*','balon*','balloon*'],'золото':['золот*','zelt*','gold*']
};
const recipients=[{forms:['мам*','маме','мать','mamm*','mate','mother','mom','бабуш*','бабул*','vecmamin*','grandma'],cats:['women','family']},{forms:['пап*','отец','отцу','tet*','tevs','father','dad','дедуш*','дедул*','vectet*','grandpa'],cats:['men','family']},{forms:['подруг*','draudzen*','friend'],cats:['women','thanks','family']},{forms:['друг*','друз*','draug*','friend'],cats:['thanks','family']},{forms:['сын*','доч*','del*','meit*','son','daughter'],cats:['family','kids']},{forms:['любим*','milot*','milak*'],cats:['love','family']}];
function oneEdit(a,b){if(a===b)return true;if(Math.abs(a.length-b.length)>1)return false;if(a.length===b.length){let d=[];for(let i=0;i<a.length;i++)if(a[i]!==b[i])d.push(i);return d.length===1||(d.length===2&&d[1]===d[0]+1&&a[d[0]]===b[d[1]]&&a[d[1]]===b[d[0]])}if(a.length>b.length)[a,b]=[b,a];let i=0,j=0,d=0;while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++}else{if(++d>1)return false;j++}}return true}
const pattern=s=>s.split(' ').map(w=>({prefix:w.endsWith('*'),value:normalize(w.replace(/\*$/,''))})).filter(w=>w.value);
function hit(w,p){return p.prefix?w.startsWith(p.value)||(p.value.length>=6&&w.length>=6&&oneEdit(w.slice(0,p.value.length),p.value)):w===p.value||(p.value.length>=6&&w.length>=6&&oneEdit(w,p.value))}
const patterns=Object.entries(lex).flatMap(([id,phrases])=>phrases.map(p=>({id,p:pattern(p)}))).sort((a,b)=>b.p.length-a.p.length);
const photoPatterns=Object.entries(topicLex).flatMap(([id,phrases])=>phrases.map(p=>({id,p:pattern(p)}))).filter(x=>x.p.length>0).sort((a,b)=>b.p.length-a.p.length);
const concepts=Object.values(vocab).map(v=>v.map(p=>pattern(p)[0]));
const people=recipients.map(x=>({...x,forms:x.forms.map(p=>pattern(p)[0])}));
function analyze(query){
 const all=words(query),used=new Set(),intents=[],topics=[];
 for(const {id,p} of patterns)for(let i=0;i<=all.length-p.length;i++){if(id==='christmas'&&/^(пресвят|богородиц|иоанн)/.test(all[i+p.length]||''))continue;if(p.every((v,j)=>!used.has(i+j)&&hit(all[i+j],v))){if(!intents.includes(id))intents.push(id);p.forEach((v,j)=>used.add(i+j));}}
 for(const {id,p} of photoPatterns)for(let i=0;i<=all.length-p.length;i++){if(p.every((v,j)=>!used.has(i+j)&&hit(all[i+j],v))){if(!topics.includes(id))topics.push(id);p.forEach((v,j)=>used.add(i+j));}}
 return {intents,topics,terms:all.filter((w,i)=>!used.has(i)&&!stop.has(w)),raw:normalize(query),hasQuery:all.length>0};
}
function categories(c){return [...new Set([c.category,...(c.categories||[]),...(c.invitationTags||[])].filter(Boolean))]}
function textFields(c,labels={}){const cats=categories(c),variants=[...(c.variants||[]),...Object.values(c.categoryVariants||{}).flat()];return [c.ru,c.lv,c.title,c.keywords,c.text,c.category_ru,c.category_lv,...cats.flatMap(k=>[k,...(labels[k]||[])]),...variants.flatMap(v=>[v.ru?.top,v.ru?.bottom,v.lv?.top,v.lv?.bottom])].filter(Boolean).join(' ')}
function tokenScore(term,tokens,cats){
 if(tokens.includes(term))return 8;
 if(term.length>=3&&tokens.some(k=>k.startsWith(term)))return 6;
 const concept=concepts.find(p=>p.some(x=>hit(term,x)));if(concept&&tokens.some(k=>concept.some(x=>hit(k,x))))return 5;
 const person=people.find(p=>p.forms.some(x=>hit(term,x)));if(person&&person.cats.some(k=>cats.includes(k)))return 3;
 if(term.length>=5&&tokens.some(k=>k.length>=5&&term.slice(0,-2)===k.slice(0,term.length-2)))return 2;
 if(term.length>=6&&tokens.some(k=>k.length>=6&&oneEdit(term,k)))return 1;
 return 0
}
function score(c,q,labels={}){
 const cats=categories(c),tokens=words(textFields(c,labels));if(q.intents.includes('invitation')&&c.section&&c.section!=='design')return -1;
 // The occasion must actually be supported by this card; generic "health" in a birthday greeting is not a recovery card.
 for(const intent of q.intents){if(!cats.includes(intent))return -1}
 const tags=c.photoTags||[];for(const topic of q.topics||[]){if(!tags.includes(topic))return -1}let total=q.intents.reduce((n,k)=>n+(c.category===k?16:10),0)+(q.topics||[]).length*18;
 for(const term of q.terms){const n=tokenScore(term,tokens,cats);if(!n)return -1;total+=n}
 const title=normalize([c.ru,c.lv,c.title].join(' '));if(q.raw&&title.includes(q.raw))total+=20;const preferred=q.intents.flatMap(k=>c.categoryVariants?.[k]||[]);const tops=preferred.map(v=>normalize((v.ru?.top||'')+' '+(v.lv?.top||'')));if(q.raw&&tops.some(top=>top.includes(q.raw)))total+=24;
 return total;
}
function search(cards,query,labels={},project){
 const q=typeof query==='string'?analyze(query):query;
 return cards.map((card,index)=>({card,index,score:score(card,q,labels)})).filter(x=>x.score>=0).sort((a,b)=>b.score-a.score||a.index-b.index).map(x=>{
 const intent=q.intents.find(k=>k!=='invitation'&&categories(x.card).includes(k));
 return intent&&project?project(x.card,intent):x.card;
 });
}
const api={normalize,analyze,score,search,topicKeys:Object.keys(topicLex)};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ODSearch=api;
})(typeof window!=='undefined'?window:globalThis);
