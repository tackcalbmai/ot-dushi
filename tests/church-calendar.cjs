const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const C=require('../church-calendar.js');
const S=require('../search.js');
const cards=C.cards();
const ids=new Set(cards.map(c=>c.id));
assert.equal(ids.size,cards.length,'unique card IDs');
assert(cards.length>=35);
assert.equal(new Set(cards.map(c=>c.asset)).size,12,'12 original artwork files');
for(const c of cards){
 assert.equal(c.category,'church');
 assert.equal(c.religious,true);
 assert(c.variants[0].ru.top&&c.variants[0].lv.top);
 assert(fs.statSync(path.join(__dirname,'..',c.asset)).size>50000,'asset exists');
}
const date=(year,id)=>C.events(year).find(e=>e.id===id).date;
assert.equal(date(2026,'nicholas'),'2026-12-19');
assert.equal(date(2026,'easter'),'2026-04-12');
assert.equal(date(2026,'palm'),'2026-04-05');
assert.equal(date(2026,'trinity'),'2026-05-31');
assert.equal(date(2026,'ascension'),'2026-05-21');
assert.equal(date(2027,'easter'),'2027-05-02');
assert.equal(C.dateKey(new Date('2026-12-18T22:30:00Z')),'2026-12-19','Riga local day');
assert.equal(C.upcoming(new Date('2026-12-19T10:00:00Z'))[0].id,'nicholas');
assert.equal(C.upcoming(new Date('2026-12-31T12:00:00Z'))[0].id,'christmas-eve');
for(const [q,id] of [
 ['С днем святителя Николая Чудотворца','nicholas'],
 ['бабушке с днем святого Николая','nicholas'],
 ['рождественский сочельник','christmas-eve'],
 ['крещенский сочельник','epiphany-eve'],
 ['Вербное воскресенье','palm'],
 ['Пасха','easter'],
 ['Троица','trinity'],
 ['Рождество Пресвятой Богородицы','mary-nativity'],
 ['с днем памяти Матроны Московской','matrona'],
 ['Svētā Nikolaja dienā','nicholas']
])assert(S.search(cards,q).slice(0,3).some(c=>c.id==='church-'+id),q);
assert.equal(S.search(cards,'православные открытки').length,cards.length);
console.log('Church calendar, artwork, RU/LV search: OK');
