const access=require('../lib/access'),guard=require('../lib/card-guard'),pay=require('../lib/payments');
const {providerError,blockSeconds}=require('../lib/provider-errors');
const styles={
auto:'Infer the visual intent from the request itself. A formal event means elegant editorial stationery; an affectionate traditional greeting can use colorful ornate flowers; a joke means humor. Do not mix these visual languages.',
classic:'Authentic traditional WhatsApp family greeting card: saturated flowers, warm highlights, ornamental gold lettering, sparkle accents, generous legible wishes, sentimental rather than ironic. Avoid clutter over text.',
modern:'Contemporary personal greeting: thoughtful visual concept, restrained color palette, polished typography and intentional whitespace.',
formal:'Professional printed invitation or corporate event stationery: disciplined typographic hierarchy, large margins, elegant materials, restrained palette. Preserve names, date, time and location exactly; never invent missing details.'};
const sizes={square:'1024x1024',portrait:'1024x1536',story:'864x1536',landscape:'1536x864'};

function send(res,image,balance,requestId){const buf=Buffer.from(image,'base64');res.setHeader('Content-Type','image/png');res.setHeader('X-OD-Credits',String(balance));res.setHeader('X-OD-Request',requestId);res.setHeader('Content-Disposition','inline; filename="ot-dushi.png"');return res.status(200).send(buf)}
function err(res,error,status=503,extra={}){return res.sta¶»§q«^