(function(root){
'use strict';
const normalize=s=>String(s??'').toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'').replace(/[^\p{L}\p{N}\s]/gu,' ').replace(/\s+/g,' ').trim();
const dateKey=(date=new Date())=>{const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Riga',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(date);const get=t=>parts.find(p=>p.type===t).value;return `${get('year')}-${get('month')}-${get('day')}`};
function daily(cards,lang,date=new Date()){
 const key=dateKey(date),m=Number(key.slice(5,7)),d=Number(key.slice(8)),pool=cards.filter(c=>!c.religious&&c.language===lang&&(!c.section||c.section==='greeting')&&c.style!=='humor');
 const season=m===12?['advent','christmas','new-year']:m===1&&d<=7?['new-year','christmas']:m===6&&d>=15&&d<=24?['latvia']:m===11&&d>=10&&d<=18?['latvia']:[];
 const subset=pool.filter(c=>season.includes(c.category));const list=(subset.length?subset:pool).slice().sort((a,b)=>a.id.localeCompare(b.id));const index=Math.floor(Date.parse(key+'T00:00:00Z')/86400000);return list.length?list[((index%list.length)+list.length)%list.length]:null;
}
const patterns=[
 ['expectation','Ожидание / реальность','Gaidas / realitāte','2000s–present','ожидание реальность планы не получилось провал gaidas realitate plans'],
 ['reaction','Реакция','Reakcija','2000s–present','удивление шок реакция неловко лицо pārsteigums soks reakcija neveikli'],
 ['two-choice','Два варианта','Divas izvēles','2010s–present','выбор выбрать дилемма лучше хуже izvele dilemma labak'],
 ['escalation','Всё хуже и хуже','Arvien trakāk','2010s–present','эскалация хуже проблемы хаос паника traki haoss problemas'],
 ['before-after','До / после','Pirms / pēc','2000s–present','до после результат перемены pirms pec rezultats'],
 ['pov','POV: ты в ситуации','POV: tu situācijā','2020s–present','pov когда ты ситуация kad tu situacija'],
 ['starter-pack','Типичный набор','Tipisks komplekts','2010s–present','набор типичный комплект признаки komplekts tipisks'],
 ['npc','Режим NPC','NPC režīms','2010s–present','npc автомат рутина робот одинаковый rutina robots'],
 ['brain','Великий план','Ģeniāls plāns','2010s–present','гений умный идея план genials gudrs ideja'],
 ['chat','Переписка','Sarakste','2010s–present','чат сообщение переписка игнор sarakste zina neatbild'],
 ['work','Рабочая жизнь','Darba dzīve','2000s–present','работа офис начальник коллега зарплата дедлайн darbs birojs prieksnieks alga'],
 ['sleep','Утро без сна','Rīts bez miega','2000s–present','утро сон будильник устал кофе rits miegs kafija noguris'],
 ['money','День зарплаты','Algas diena','2000s–present','деньги зарплата покупки бедный nauda alga pirkumi'],
 ['weekend','Пятница / понедельник','Piektdiena / pirmdiena','2000s–present','пятница понедельник выходные piektdiena pirmdiena brivdienas'],
 ['gaming','Игровой момент','Spēļu moments','2010s–present','игра геймер проиграл победа spele zaude uzvara'],
 ['food','Еда прежде всего','Vispirms ēdiens','2000s–present','еда диета голод холодильник ediens dieta izsalcis'],
 ['pet','Животные реагируют','Dzīvnieku reakcijas','2000s–present','кот кошка собака животные cat kakis suns dzivnieki'],
 ['awkward','Неловкий момент','Neveikls brīdis','2000s–present','стыд неловко случайно ошибка kauns neveikli kluda'],
 ['delulu','Мечты и факты','Sapņi un fakti','2020s–present','delulu мечты самообман фантазии sapni fantazijas'],
 ['absurd','Абсурд','Absurds','2020s–present','абсурд сюрреализм нелепо brainrot absurds mulkigi']
].map(([id,ru,lv,era,keywords])=>({id,ru,lv,era,keywords,rights:'original format description; no copied media'}));
function memeSearch(query,limit=5){const tokens=normalize(query).split(' ').filter(x=>x.length>1);if(!tokens.length)return [];return patterns.map(p=>({p,score:tokens.reduce((sum,t)=>sum+(normalize(p.keywords+' '+p.ru+' '+p.lv).split(' ').some(k=>k===t||k.length>=4&&t.length>=4&&(k.startsWith(t)||t.startsWith(k)))?1:0),0)})).filter(x=>x.score).sort((a,b)=>b.score-a.score).slice(0,limit).map(x=>x.p)}
function validCalendar(c){const days=c?.days;if(!days||Object.keys(days).length!==366)return false;return Array.from({length:366},(_,i)=>new Date(Date.UTC(2024,0,i+1)).toISOString().slice(5,10)).every(k=>Array.isArray(days[k])&&days[k].every(n=>typeof n==='string'&&n.trim())&&(k==='02-29'||days[k].length>0))}
function namesFor(calendar,date=new Date()){return calendar?.days?.[dateKey(date).slice(5)]??[]}
function extendedNamesFor(calendar,date=new Date()){const k=dateKey(date).slice(5),v=calendar?.extended?.[k];return Array.isArray(v)?v.filter(n=>typeof n==='string'&&n.trim()&&!namesFor(calendar,date).includes(n)):[]}
const api={normalize,dateKey,daily,patterns,memeSearch,namesFor,extendedNamesFor,validCalendar};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Discovery=api;
})(typeof window!=='undefined'?window:globalThis);

