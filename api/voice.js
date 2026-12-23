'use strict';
const access=require('../lib/access');
const {providerError}=require('../lib/provider-errors');
// Only canonical mono PCM16 16 kHz WAV, at most 45 seconds. No arbitrary uploads.
function parseAudio(s){
 if(typeof s!=='string'||s.length>1920060||s.length%4!==0||!/^[A-Za-z0-9+/]+={0,2}$/.test(s))return null;
 const b=Buffer.from(s,'base64');
 if(b.length<3244||b.length>1440044||b.toString('ascii',0,4)!=='RIFF'||b.toString('ascii',8,16)!=='WAVEfmt '||b.toString('ascii',36,40)!=='data'||b.readUInt32LE(4)!==b.length-8||b.readUInt32LE(16)!==16||b.readUInt16LE(20)!==1||b.readUInt16LE(22)!==1||b.readUInt32LE(24)!==16000||b.readUInt32LE(28)!==32000||b.readUInt16LE(32)!==2||b.readUInt16LE(34)!==16||b.readUInt32LE(40)!==b.length-44||(b.length-44)%2)return null;
 return {buffer:b,seconds:Math.ceil((b.length-44)/32000)};
}
async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='POST')return res.status(405).json({error:'method'});
 if(!access.ready())return res.status(503).json({error:'voice_unavailable'});
 let body=req.body;try{if(typeof body==='string')body=JSON.parse(body)}catch{return res.status(400).json({error:'invalid_audio'})}
 if(!body||!['auto','ru','lv','en'].includes(body.language))return res.status(400).json({error:'invalid_audio'});
 const audio=parseAudio(body.audio);if(!audio)return res.status(400).json({error:'invalid_audio'});
 try{
  const a=await access.reserveVoice(await require('../lib/identity').studio(req),audio.seconds);
  if(!a.allowed)return res.status(a.error==='pilot_code'?401:a.error==='voice_limit'?429:503).json({error:a.error||'voice_unavailable'});
  const data=new FormData();data.append('file',new Blob([audio.buffer],{type:'audio/wav'}),'dictation.wav');data.append('model','gpt-4o-mini-transcribe');if(body.language!=='auto')data.append('language',body.language);data.append('response_format','json');
  const r=await fetch('https://api.openai.com/v1/audio/transcriptions',{method:'POST',headers:{Authorization:'Bearer '+process.env.OPENAI_API_KEY},body:data,signal:AbortSignal.timeout(25000)});
  const d=await r.json();if(!r.ok)return res.status(503).json({error:providerError(r.status,d)});
  const transcript=typeof d.text==='string'?d.text.trim().slice(0,2000):'';
  if(!transcript)return res.status(422).json({error:'voice_empty'});
  return res.status(200).json({text:transcript});
 }catch{return res.status(503).json({error:'voice_unavailable'})}
}
module.exports=handler;module.exports.parseAudio=parseAudio;
