const access=require('./access');
const {createHmac,timingSafeEqual}=require('node:crypto');
const plans=Object.freeze({small:{credits:10,amount:199},medium:{credits:30,amount:499},large:{credits:60,amount:949}});
const key=()=>process.env.STRIPE_TEST_SECRET_KEY||'';
const configured=()=>access.configured()&&/^(?:sk|rk)_test_/.test(key())&&String(process.env.STRIPE_TEST_WEBHOOK_SECRET||'').startsWith('whsec_')&&process.env.OD_TEST_CHECKOUT_ENABLED==='1';
const origin='https://ot-dushi-two.vercel.app';
async function stripe(path,body,idem){const r=await fetch('https://api.stripe.com/v1/'+path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+key(),...(body?{'Content-Type':'application/x-www-form-urlencoded'}:{}),...(idem?{'Idempotency-Key':idem}:{})},...(body?{body:new URLSearchParams(body)}:{}),signal:AbortSignal.timeout(15000)});const d=await r.json();if(!r.ok||d.livemode===true)throw Error('payment_provider');return d}
async function checkout(code,request,plan,locale){if(!configured())throw Error('checkout_off');if(!Object.hasOwn(plans,plan))throw Error('invalid_plan');const a=await access.availability();if(!a.available)throw Error(a.reason||'service_unavailable');const order=await access.startOrder(code,request,plan);if(order.error)throw Error(order.error);if(order.state==='paid')return {paid:true};if(order.state!=='pending'||Date.now()-new Date(order.created_at).getTime()>=23*3600000)throw Error('payment_expired');let session;
if(order.stripe_session)session=awai¶»§q«^