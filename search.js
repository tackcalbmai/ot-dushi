/* Local bilingual keyword search. No API or generated artwork. */
(function(root){
'use strict';
const normalize=s=>String(s??'').toLowerCase().replace(/ё/g,'е').normalize('NFD').replace(/\p{Diacritic}/gu,'').replace(/[^\p{L}\p{N}\s]/gu,' ').replace(/\s+/g,' ').trim();
const words=s=>normalize(s).split(' ').filter(Boolean);
const lex={
 recovery:['выздоравл*','выздоров*','поправля*','поправит*','поправк*','не болей*','не боле*','восстановления здоровья','atvesel*','izvesel*','veselo*','neslimo','get well','speedy recovery','recovery'],
 birthday:['день рождения','днем рождения','дня рождения','др','birthday','happy birthday','dzimsanas dien*'],
 morning:['доброе утро','с добрым утром','утр*','labrīt','labrit','rita','rīts','good morning','morning'],
 night:['спокойной ночи','доброй ночи','сладких снов','добрых снов','ночь','ar labunakti','labunakti','saldus sapnus','good night'],
 day:['хорошего дня','добрый день','хороший день','jauku dienu','labdien','nice day'],
 weekend:['выходн*','brivdien*','weekend','хорошего отдыха','jauku atputu'],
 'name-day':['именины','именин*','день ангела','днем ангела','varda dien*','nameday','name day'],
 jubilee:['юбиле*','jubilej*','anniversary celebration'],
 'new-year':['новый год','новым годом','нового года','новогодн*','jaunais gads','jauno gadu','jaungad*','new year'],
 christmas:['рождеств*','ziemassvetk*','christmas'],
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
const stop=new Set(words('с со на в во к ко у о об по для от за из и или а не мне вам тебе своему свою мою моей пожалуйста хочу найди найти показать покажи отправить сделай ищу нужна нужно нужен открытка открытки открыток открытку пожелание пожелания пожеланий поздравление поздравления поздравить поздравь красивая красивые красивую красивое красивый нежная нежные теплые добрые скорейшего скорейшее скорейшего скорей быстрей быстрее скорее скорого поскорее скорого быстрого желаю пожелать желаем пусть очень картинка картинки gif гиф гифка гифки kartite kartites kartiti apsveikums apsveikumu velejums velejumu atrast mekleju ludzu atru atra atros drizu drizas drizu skaista skaistu skaistas man tev jums ar uz par no un lai velu atru drizu please card cards greeting greetings wish wishes find show me a the to for with and'));
const vocab={
 'пион':['пион*','peonij*','peony','peonies'],'розы':['роз*','roz*','rose','roses'],'тюльпаны':['тюльпан*','tulp*','tulip*'],'ромашки':['ромаш*','margriet*','daisy','daisies'],'цветы':['цвет*','zied*','flower*','bouquet','букет*','puk*'],'кофе':['кофе','kafij*','coffee'],'море':['мор*','jur*','sea','ocean'],'снег':['снег*','снеж*','snieg*','snow'],'кот':['кот*','кош*','kak*','cat','kitten'],'собака':['собак*','щен*','ретривер*','retriever*','sun*','dog','puppy'],'торт':['торт*','tort*','cake'],'шары':['шар*','balon*','balloon*'],'золото':['золот*','zelt*','gold*']
};
const recipients=[{forms:['мам*','маме','мать','mamm*','mate','mother','mom','бабуш*','бабул*','vecmamin*','grandma'],cats:['women','family']},{forms:['пап*','отец','отцу','tet*','tevs','father','dad','дедуш*','дедул*','vectet*','grandpa'],cats:['men','family']},{forms:['подруг*','draudzen*','friend'],cats:['women','thanks','family']},{forms:['друг*','друз*','draug*','friend'],cats:['thanks','family']},{forms:['сын*','доч*','del*','meit*','son','daughter'],cats:['family','kids']},{forms:['любим*','milot*','milak*'],cats:['love','family']}];
function oneEdit(a,b){if(a===b)return true;if(Math.abs(a.length-b.length)>1)return false;if(a.length===b.length){let d=[];for(let i=0;i<a.length;i++)if(a[i]!==b[i])d.push(i);return d.length===1||(d.length===2&&d[1]===d[0]+1&&a[d[0]]===b[d[1]]&&a[d[1]]===b[d[0]])}if(a.length>b.length)[a,b]=[b,a];let i=0,j=0,d=0;while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++}else{if(++d>1)return false;j++}}return true}
const pattern=s=>s.split(' ').map(w=>({prefix:w.endsWith('*'),value:normalize(w.replace(/\*$/,''))})).filter(w=>w.value);
function hit(w,p){return p.prefix?w.startsWith(p.value)||(p.value.length>=6&&w.length>=6&&oneEdit(w.slice(0,p.value.length),p.value)):w===p.value||(p.value.length>=6&&w.length>=6&&oneEdit(w,p.value))}
const patterns=Object.entries(lex).flatMap(([id,phrases])=>phrases.map(p=>({id,p:pattern(p)}))).sort((a,b)=>b.p.length-a.p.length);
const concepts=Object.values(vocab).map(v=>v.map(p=>pattern(p)[0]));
const people=recipients.map(x=>({...x,forms:x.forms.map(p=>pattern(p)[0])}));
function analyze(query){
 const all=words(query),used=new Set(),intents=[];
 for(const {id,p} of patterns)for(let i=0;i<=all.length-p.length;i++){if(p.every((v,j)=>!used.has(i+j)&&hit(all[i+j],v))){if(!intents.includes(id))intents.push(id);p.forEach((v,j)=>used.add(i+j));}}
 return {intents,terms:all.filter((w,i)=>!used.has(i)&&!stop.has(w)),raw:normalize(query),hasQuery:all.length>0};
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
 const cats=categories(c),tokens=words(textFields(c,labels));
 // The occasion must actually be supported by this card; generic "health" in a birthday greeting is not a recovery card.
 for(const intent of q.intents){if(!cats.includes(intent))return -1}
 let total=q.intents.reduce((n,k)=>n+(c.category===k?16:10),0);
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
const api={normalize,analyze,score,search};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ODSearch=api;
})(typeof window!=='undefined'?window:globalThis);