// Neon SQL adapter. The browser never receives the connection string.
// Keep a small, explicit mapping of repository operations. No arbitrary client SQL.
const {neon}=require('@neondatabase/serverless');
let sql;
const fields='id,label,balance,expires_at,revoked_at,created_at';
const functions={
 od_reserve_generation:['p_hash','p_credits','p_monthly_limit'],
 od_settle_generation:['p_id','p_success','p_usage'],
 od_service_status:['p_limit'],od_wallet:['p_hash'],
 od_start_generation:['p_hash','p_request','p_fingerprint','p_limit'],
 od_finish_generation:['p_id','p_success','p_usage','p_image','p_error','p_block'],
 od_get_generation:['p_hash','p_request'],
 od_start_order:['p_hash','p_request','p_plan','p_limit'],
 od_bind_order:['p_order','p_session'],
 od_credit_order:['p_order','p_session','p_intent','p_amount','p_currency','p_test'],
 od_close_order:['p_order','p_session','p_state']
};
async function query(statement,params=[]){if(!sql)sql=neon(process.env.OD_DATABASE_URL,{fetchOptions:{signal:undefined}});return sql.query(statement,params,{fetchOptions:{signal:AbortSignal.timeout(15000)}})}
module.exports=async function db(path,method='GET',body){
const u=new URL('https://internal.invalid/'+path);
const filter=k=>{const v=u.searchParams.get(k);return v?.startsWith('eq.')?v.slice(3):null};
if(u.pathname.startsWith('/rpc/')&&method==='POST'){
 const name=u.pathname.slice(5);if(!Object.hasOwn(functions,name))throw Error('database_error');
 const args=functions[name].map(k=>k==='p_usage'&&body[k]!=null?JSON.stringify(body[k]):body[k]);
 const placeholders=args.map((_,i)=>'$'+(i+1)).join(',');
 const rows=await query('select public.'+name+'('+placeholders+') as result',args);return rows[0].result;
}
if(u.pathname==='/od_access_grants'){
 if(method==='POST')return query('insert into public.od_access_grants(label,balance,code_hash,expires_at) values($1,$2,$3,$4) returning '+fields,[body.label,body.balance,body.code_hash,body.expires_at]);
 if(method==='PATCH'&&filter('id'))return query('update public.od_access_grants set revoked_at=$1 where id=$2 returning '+fields,[body.revoked_at,filter('id')]);
 if(method==='GET'&&filter('code_hash'))return query('select '+fields+' from public.od_access_grants where code_hash=$1 limit 1',[filter('code_hash')]);
 if(method==='GET'&&u.searchParams.get('order')==='created_at.desc')return query('select '+fields+' from public.od_access_grants order by created_at desc limit 200');
}
if(u.pathname==='/od_orders'&&method==='GET'&&filter('grant_id'))return query('select id,client_request_id,plan,credits,amount,state,stripe_session,created_at,paid_at from public.od_orders where grant_id=$1 order by created_at desc limit 20',[filter('grant_id')]);
if(u.pathname==='/od_provider_state'&&method==='PATCH'&&filter('id')==='1')return query('update public.od_provider_state set blocked_until=$1,reason=$2,updated_at=$3 where id=1 returning id',[body.blocked_until,body.reason,body.updated_at]);
throw Error('database_error');
};