'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),{randomUUID,randomBytes,createHmac}=require('node:crypto'),{PGlite}=require('@electric-sql/pglite');
(async()=>{
const db=new PGlite();await db.exec('create role anon;create role authenticated;create role service_role bypassrls;');await db.exec(fs.readFileSync('database/access.sql','utf8'));await db.exec(fs.readFileSync('database/commerce.sql','utf8'));await db.exec(fs.readFileSync('database/commerce.sql','utf8'));
const q=async(sql,args=[])=> (await db.query(sql,args)).rows;
const rpc=async(name,args)=>{const vals=Object.values(args);return (await q('select public.'+name+'('+vals.map((_,i)=>'$'+(i+1)).join(',')+') as result',vals))[0].result};
assert.equal((await q("select has_table_privilege('anon','public.od_orders','select') as ok"))[0].ok,false);assert.equal((await q("select has_function_privilege('anon','public.od_credit_order(uuid,text,text,integer,text,boolean)','execute') as ok"))[0].ok,false);assert.equal((await q("select has_function_privilege('service_role','public.od_credit_order(uuid,text,text,integer,text,boolean)','execute') as ok"))[0].ok,true);console.log('PASS schema, reapply, private payment tables and RPC');
await db.exec(fs.readFileSync('database/variants.sql','utf8'));await db.exec(fs.readFileSync('database/variants.sql','utf8'));await db.exec(fs.readFileSync('database/archive.sql','utf8'));await db.exec('set role service_role');
Object.assign(process.env,{OD_SUPABASE_URL:'http://local-db.test',OD_SUPABASE_SERVICE_KEY:'test-only',OD_ADMIN_CODE:randomBytes(24).toString('hex'),OPENAI_API_KEY:'fake-provider',OD_PILOT_ENABLED:'1',OD_MONTHLY_CREDIT_LIMIT:'10',STRIPE_TEST_SECRET_KEY:'sk_test_mock',STRIPE_TEST_WEBHOOK_SECRET:'whsec_mock',OD_TEST_CHECKOUT_ENABLED:'1'});
const access=require('../lib/access'),pay=require('../lib/payments'),studio=require('../api/studio'),api=require('../api/access'),paymentAPI=require('../api/payments'),hook=require('../api/stripe-webhook');
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jR1cAAAAASUVORK5CYII=','base64');
const reply=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json'}});
let batchFail=false;let imageCalls=0,guardCalls=0,checkoutCalls=0,quota=false,paid=false,session=null,checkoutIdem=null;
global.fetch=async (url,opt={})=>{
const u=new URL(url);const b=opt.body&&typeof opt.body==='string'?JSON.parse(opt.body):{};
if(u.host==='local-db.test'){
 if(u.pathname.includes('/rpc/'))return reply(await rpc(u.pathname.split('/').pop(),b));
 if(u.pathname.endsWith('/od_access_grants')){
  if(opt.method==='POST')return reply(await q('insert into public.od_access_grants(label,balance,code_hash,expires_at) values($1,$2,$3,$4) returning id,label,balance,expires_at,revoked_at,created_at',[b.label,b.balance,b.code_hash,b.expires_at]),201);
  return reply(await q('select id,label,balance,expires_at,revoked_at,created_at from public.od_access_grants where code_hash=$1',[u.searchParams.get('code_hash').slice(3)]));
 }
 if(u.pathname.endsWith('/od_orders'))return reply(await q('select id,client_request_id,plan,credits,amount,state,stripe_session,created_at,paid_at from public.od_orders where grant_id=$1',[u.searchParams.get('grant_id').slice(3)]));
 if(u.pathname.endsWith('/od_provider_state')&&opt.method==='PATCH'){await q('update public.od_provider_state set blocked_until=$1,reason=$2 where id=1',[b.blocked_until,b.reason]);return reply([])}
 throw Error('unhandled database route '+u.pathname);
}
if(u.host==='api.openai.com'&&u.pathname==='/v1/responses'){
 guardCalls++;if(quota)return reply({error:{code:'credit_balance_exhausted',type:'insufficient_quota'}},429);
 const visual=b.input[0].content.some(c=>c.type==='input_image');
 const prompt=visual?'':JSON.parse(b.input[0].content[0].text).brief;
 const decision=prompt.includes('логотип')?'reject':prompt==='кот'?'clarify':'allow';
 return reply({status:'completed',output:[{type:'message',content:[{type:'output_text',text:JSON.stringify(visual?{allowed:true}:{decision,type:'greeting',scene:decision==='allow'?'kitten and coffee':'',heading:decision==='allow'?'Labrīt!':'',message:decision==='allow'?'Jauku dienu!':''})}]}]});
}
if(u.host==='api.openai.com'&&u.pathname==='/v1/images/generations'){imageCalls++;assert.equal(b.n,1);assert.equal(b.quality,'medium');if(batchFail&&b.prompt.includes('fresh fourth'))return reply({error:{code:'test_failure'}},500);return reply({data:[{b64_json:png.toString('base64')}],usage:{total_tokens:10}})}
if(u.host==='api.stripe.com'){
 if(opt.method==='POST'){checkoutCalls++;const p=opt.body;assert.equal(p.has('payment_method_types[0]'),false);assert.equal(p.get('integration_identifier'),'nosirds-wallets-kmzdqvra');checkoutIdem=opt.headers['Idempotency-Key'];session={id:'cs_test_MockOne',livemode:false,mode:'payment',metadata:{od_order:p.get('metadata[od_order]'),od_mode:'test'},amount_total:Number(p.get('line_items[0][price_data][unit_amount]')),currency:'eur',payment_status:'unpaid',status:'open',url:'https://checkout.stripe.com/c/pay/mock',payment_intent:'pi_mock1'};return reply(session)}
 return reply({...session,payment_status:paid?'paid':'unpaid',status:paid?'complete':'open'});
}
throw Error('unexpected network request '+u.host)
};
async function req(h,body,headers={},method='POST',raw){let status=200,data;const out={};const res={setHeader(k,v){out[k]=v},status(n){status=n;return this},json(x){data=x;return this},send(x){data=x;return this}};const request={method,body,headers};if(raw)request[Symbol.asyncIterator]=async function*(){yield raw};await h(request,res);return{status,data,headers:out}}
const made=await req(api,{action:'create',label:'isolated test',credits:50,days:1},{'x-od-admin':process.env.OD_ADMIN_CODE});assert.equal(made.status,201);const code=made.data.code,headers={'x-od-pilot':code};
const bal=async()=>{const r=await req(api,{action:'check'},headers);assert.equal(r.status,200);return r.data.balance};
const gen=(prompt,requestId=randomUUID(),extra={},h=headers)=>req(studio,{prompt,style:'modern',format:'square',quality:'medium',requestId,...extra},h);
assert.equal(await bal(),50);
assert.equal((await gen('Labrīt!',randomUUID(),{},{})).status,401);assert.equal((await gen('Labrīt!',randomUUID(),{quality:'high'})).status,403);assert.equal(imageCalls,0);assert.equal(guardCalls,0);
let r=await gen('Создай логотип');assert.equal(r.status,422);assert.equal(r.data.error,'card_only');assert.equal(r.data.refunded,true);assert.equal(await bal(),50);assert.equal(imageCalls,0);
console.log('PASS unauthorized, scope refusal and confirmed refund');
const id=randomUUID();r=await gen('Labrīt! Kartīte ar kaķēnu',id);assert.equal(r.status,200);assert(Buffer.isBuffer(r.data));assert.equal(r.headers['X-OD-Credits'],'40');assert.equal(await bal(),40);assert.equal(imageCalls,1);
r=await gen('Labrīt! Kartīte ar kaķēnu',id);assert.equal(r.status,200);assert.equal(imageCalls,1);assert.equal(await bal(),40);assert.equal((await gen('different',id)).status,409);
r=await req(studio,{action:'result',requestId:id},headers);assert.equal(r.status,200);assert(r.data.equals(png));const other=await access.create('other',10,1);assert.equal((await req(studio,{action:'result',requestId:id},{'x-od-pilot':other.code})).status,404);
console.log('PASS durable PNG, duplicate request idempotency, other-wallet isolation');
let start=await access.start(code,randomUUID(),'a'.repeat(64));assert.equal(start.state,'new');assert.equal((await access.start(code,randomUUID(),'b'.repeat(64))).error,'generation_busy');
await q("update public.od_generation_requests set created_at=now()-interval '11 minutes' where id=$1",[start.id]);
assert.equal(await bal(),40);assert.equal((await access.finish(start.id,false,null,null,'test')).balance,40);console.log('PASS stale reservation refund once');
const orderReq=randomUUID();r=await req(paymentAPI,{action:'checkout',requestId:orderReq,plan:'small',lang:'ru'},headers);assert.equal(r.status,200);assert.match(r.data.url,/checkout.stripe.com/);assert.equal(checkoutCalls,1);assert.equal(await bal(),40);assert.equal(checkoutIdem,'od-order-'+session.metadata.od_order);
r=await req(paymentAPI,{action:'checkout',requestId:orderReq,plan:'small',lang:'ru'},headers);assert.equal(r.status,200);assert.equal(checkoutCalls,1);
const evt={id:'evt_mock',type:'checkout.session.completed',livemode:false,data:{object:{...session,payment_status:'paid',status:'complete'}}};
function signed(e){const raw=Buffer.from(JSON.stringify(e)),t=String(Math.floor(Date.now()/1000)),v=createHmac('sha256',process.env.STRIPE_TEST_WEBHOOK_SECRET).update(t+'.').update(raw).digest('hex');return {raw,header:'t='+t+',v1='+v}}
const signedEvent=signed(evt);assert.equal((await req(hook,null,{'stripe-signature':'wrong'},'POST',signedEvent.raw)).status,400);
const wrong=signed({...evt,data:{object:{...evt.data.object,amount_total:1}}});assert.equal((await req(hook,null,{'stripe-signature':wrong.header},'POST',wrong.raw)).status,503);assert.equal(await bal(),40);
assert.equal((await req(hook,null,{'stripe-signature':signedEvent.header},'POST',signedEvent.raw)).status,200);assert.equal(await bal(),140);assert.equal((await req(hook,null,{'stripe-signature':signedEvent.header},'POST',signedEvent.raw)).status,200);assert.equal(await bal(),140);paid=true;
r=await req(paymentAPI,{action:'reconcile',sessionId:session.id},headers);assert.equal(r.status,200);assert.equal(await bal(),140);
assert.equal((await req(paymentAPI,{action:'reconcile',sessionId:session.id},{'x-od-pilot':other.code})).status,503);
console.log('PASS checkout idempotency, signed webhook, exact amount, replay and reconciliation');
quota=true;r=await gen('Доброе утро!');assert.equal(r.status,502);assert.equal(r.data.error,'provider_quota');assert.equal(await bal(),140);
r=await req(studio,null,{},'GET');assert.equal(r.data.generation,false);assert.equal(r.data.checkout,false);assert.equal(r.data.availability.reason,'provider_quota');const before=guardCalls;r=await gen('Labrīt!');assert.equal(r.status,503);assert.equal(guardCalls,before);r=await req(paymentAPI,{action:'checkout',requestId:randomUUID(),plan:'small'},headers);assert.equal(r.status,503);assert.equal(checkoutCalls,1);
console.log('PASS provider quota pauses generation AND checkout without charges');
const ledger=await q("select g.balance,coalesce(sum(e.delta),0)::int as journal from public.od_access_grants g left join public.od_credit_events e on e.grant_id=g.id where g.id=$1 group by g.balance",[made.data.grant.id]);assert.equal(ledger[0].balance,ledger[0].journal);assert.equal(ledger[0].balance,140);
console.log('PASS credit journal balances',JSON.stringify(ledger[0]));
quota=false;await access.resume();process.env.OD_MONTHLY_CREDIT_LIMIT='20';const buyer=await access.create('batch QA',100,1);const bh={'x-od-pilot':buyer.code};batchFail=true;const bid=randomUUID();const beforeBatch=imageCalls;let batch=await gen('Labrīt!',bid,{count:4},bh);assert.equal(batch.status,200);assert.equal(batch.data.delivered,3);assert.equal(batch.data.charged,25);assert.equal(batch.data.refundedUnits,5);assert.equal(batch.data.balance,75);assert.equal(imageCalls-beforeBatch,4);const repeat=await gen('Labrīt!',bid,{count:4},bh);assert.equal(repeat.data.balance,75);assert.equal(imageCalls-beforeBatch,4);assert.equal((await gen('Labrīt!',randomUUID(),{count:5},bh)).status,400);const part=await req(studio,{action:'variant',requestId:bid,variant:1},bh);assert.equal(part.status,200);assert(part.data.equals(png));const otherPart=await req(studio,{action:'variant',requestId:bid,variant:1},headers);assert.equal(otherPart.status,404);const balanceJournal=await q('select g.balance,sum(e.delta)::int as journal from public.od_access_grants g join public.od_credit_events e on e.grant_id=g.id where g.id=$1 group by g.balance',[buyer.grant.id]);assert.equal(balanceJournal[0].balance,balanceJournal[0].journal);console.log('PASS 4 variants, partial result 3, 25 charged, 5 refunded, private recovery, no repeat debit');const history=await req(studio,{action:'history',offset:0},bh);assert.equal(history.status,200);assert.equal(history.data.total,1);assert.deepEqual(history.data.items[0].variants,[1,2,3]);assert.equal(history.data.items[0].requestId,bid);assert(!JSON.stringify(history.data).includes('iVBOR'));assert.equal((await req(studio,{action:'history'},{})).status,401);assert.equal((await req(studio,{action:'favorite',requestId:bid,favorite:true},headers)).status,404);assert.equal((await req(studio,{action:'favorite',requestId:bid,favorite:true},bh)).status,200);assert.equal((await req(studio,{action:'history',favorites:true},bh)).data.total,1);assert.equal((await req(studio,{action:'history',offset:6},bh)).data.items.length,0);assert.equal((await req(studio,{action:'history',offset:-1},bh)).status,400);assert.equal((await req(studio,{action:'history'},headers)).data.items.some(x=>x.requestId===bid),false);console.log('PASS archive metadata, pagination, favorites, wallet isolation, no image payload');await db.close();console.log('PASS isolated commerce suite (actual PostgreSQL SQL, simulated external services)')})().catch(e=>{console.error(e);process.exit(1)});
