'use strict';
const {query,rpID,origin,random,digest,token}=require('./identity');
const {generateRegistrationOptions,generateAuthenticationOptions,verifyRegistrationResponse,verifyAuthenticationResponse}=require('@simplewebauthn/server');
const encode=b=>Buffer.from(b).toString('base64url');
const decode=s=>new Uint8Array(Buffer.from(s,'base64url'));
module.exports=async function passkey(req,user,body){
 const enroll=body.action.startsWith('enroll');
 if(enroll&&(!user?.fresh||user.method==='password'))throw Error('fresh');
 const binding=enroll?'add:'+digest(token(req)):'login';
 if(body.action.endsWith('Options')){
  const options=enroll?await generateRegistrationOptions({
   rpName:'No sirds',rpID,userName:user.email,userID:new Uint8Array(Buffer.from(user.id)),
   attestationType:'none',authenticatorSelection:{residentKey:'required',userVerification:'required'},
   excludeCredentials:(await query('SELECT credential AS id FROM public.od_keys WHERE uid=$1',[user.id]))
  }):await generateAuthenticationOptions({rpID,userVerification:'required'});
  const request=random();
  await query('WITH clear AS (DELETE FROM public.od_challenges WHERE expires<=now()) INSERT INTO public.od_challenges(id,challenge,binding) VALUES($1,$2,$3)',[digest(request),options.challenge,binding]);
  return {options,request};
 }
 const {response,request}=body;
 if(typeof request!=='string'||typeof response?.id!=='string')throw Error('key');
 const [row]=await query('DELETE FROM public.od_challenges WHERE id=$1 AND binding=$2 AND expires>now() RETURNING challenge',[digest(request),binding]);
 if(!row)throw Error('key');
 const config={expectedOrigin:origin,expectedRPID:rpID,expectedChallenge:row.challenge,requireUserVerification:true,response};
 if(enroll){
  const result=await verifyRegistrationResponse(config).catch(()=>null);
  if(!result?.verified)throw Error('key');
  const {credential:c}=result.registrationInfo;
  await query('INSERT INTO public.od_keys(credential,uid,pub,counter) VALUES ($1,$2,$3,$4)',[c.id,user.id,encode(c.publicKey),c.counter]);
  return {added:true};
 }
 const [key]=await query('SELECT uid,pub,counter FROM public.od_keys WHERE credential=$1',[response.id]);
 if(!key||!response.response?.userHandle||encode(Buffer.from(key.uid))!==response.response.userHandle)throw Error('key');
 const result=await verifyAuthenticationResponse({...config,credential:{id:response.id,publicKey:decode(key.pub),counter:Number(key.counter)}}).catch(()=>null);
 if(!result?.verified)throw Error('key');
 const [record]=await query('UPDATE public.od_keys SET counter=$1 WHERE credential=$2 AND counter=$3 RETURNING uid',[result.authenticationInfo.newCounter,response.id,key.counter]);
 if(!record)throw Error('key');
 return {uid:record.uid};
};
