const {loadCalendar}=require('../lib/name-days');
module.exports=async function(req,res){
 if(req.method!=='GET')return res.status(405).json({error:'method'});
 try{const data=await loadCalendar();const fresh=data.sourceStatus==='live'&&data.extendedStatus==='live';res.setHeader('Cache-Control',fresh?'public, max-age=900, s-maxage=21600, stale-while-revalidate=3600':'public, max-age=60, s-maxage=300');return res.status(200).json(data)}
 catch(e){res.setHeader('Cache-Control','no-store');return res.status(503).json({error:'calendar_unavailable'})}
};