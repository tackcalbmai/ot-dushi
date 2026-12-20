'use strict';
// Forward only a validated calendar date. No client headers, search text or names.
module.exports=async function saints(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='GET')return res.status(405).json({error:'method'});
 const date=req.query?.date;
 if(typeof date!=='string'||!/^20\d\d-\d\d-\d\d$/.test(date)||!Number.isFinite(Date.parse(date))||
    new Date(date).toISOString().slice(0,10)!==date)return res.status(400).json({error:'date'});
 try{
  const response=await fetch('https://api.ispovednik.org/api/v1/saints/day/'+date,{
   signal:AbortSignal.timeout(6000),redirect:'error',headers:{Accept:'application/json'}
  });
  if(!response.ok)throw Error('response');
  const raw=await response.json(),list=raw.data?.[date]?.saints;
  if(!Array.isArray(list))throw Error('calendar');
  const entries=[],seen=new Set();
  for(const item of list){
   if(typeof item?.name!=='string')continue;
   const name=item.name.replace(/<[^>]*>/g,'').replace(/\s+/g,' ').trim();
   if(!name||name.length>1000||seen.has(name))continue;
   seen.add(name);
   const marian=[16,17].includes(Number(item.type))||item.types?.some?.(t=>[16,17].includes(Number(t.id)));
   entries.push({name,marian:!!marian});
  }
  if(!entries.length)throw Error('empty');
  res.setHeader('Cache-Control','public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400');
  return res.status(200).json({date,entries});
 }catch{return res.status(503).json({error:'calendar'})}
};
