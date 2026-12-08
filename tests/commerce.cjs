'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),{randomUUID,randomBytes,createHmac}=require('node:crypto'),{PGlite}=require('@electric-sql/pglite');
(async()=>{
const db=new PGlite();await db.exec('create role anon;create role authenticated;create role service_role bypassrls;');await db.exec(fs.readFileSync('database/access.sql','utf8'));await db.exec(fs.readFileSync('database/commerce.sql','utf8'));await db.exec(fs.readFileSync('database/commerce.sql','utf8'));
const q=async(sql,args=[])=> (await db.query(sql,args)).rows;
const rpc=async(name,args)=>{const vals=Object.values(args);return (await q('select public.'+name+'('+vals.map((_,i)=>'$'+(i+1)).join(',')+') as result',vals))[0].result};
assert.equal((await q("select has_table_privilege('anon','public.od_orders','select') as ok"))[0].ok,false);assert.equal((await q("select has_function_privilege('anon','public.od_credit_order(uuid,text,text,integer,text,boolean)','execute') as ok"))[0].ok,false);assert.equal((await q("select has_function_privilege('service_role','public.od_credit_order(uuid,text,text,integer,text,boolean)','execute') as ok"))[0].ok,true);console.log('PASS schema, reapply, private payment tables and RPC');
await db.exec('set role service_role');
Object.assign(process.env,{OD_SUPABASE_URL:'http://local-db.test',OD_SUPABASE_SERVICE_KEY:'test-only',OD_ADMIN_CODE:randomBytes(24).toString('hex'),OPENAI_API_KEY:'fake-provider',OD_PILOT_ENABLED:'1',OD_MONTHLY_CREDIT_LIMIT:'10',STRIP¶»§q«^