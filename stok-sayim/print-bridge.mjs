// Local HTTPS print bridge. Run on a trusted LAN host with Node 18+.
import https from 'node:https';
import net from 'node:net';
import fs from 'node:fs';
import crypto from 'node:crypto';
const {PRINT_TOKEN:T,PRINT_ORIGIN:O,PRINT_SUBNET:S,PRINT_CERT:C,PRINT_KEY:K}=process.env;
if(!T||T.length<24||!O||!C||!K||!/^((10|192\.168|172\.(1[6-9]|2\d|3[01]))\.\d{1,3})$/.test(S||''))throw Error('Set PRINT_TOKEN (24+ chars), PRINT_ORIGIN, PRINT_SUBNET (e.g. 192.168.1), PRINT_CERT and PRINT_KEY');
const allowed=ip=>typeof ip==='string'&&ip.startsWith(S+'.')&&/^\d{1,3}$/.test(ip.slice(S.length+1))&&+ip.slice(S.length+1)>0&&+ip.slice(S.length+1)<255;
function socket(ip,port,timeout,data){return new Promise((resolve,reject)=>{const s=net.createConnection({host:ip,port});let done=false;const finish=(err)=>{if(done)return;done=true;s.destroy();err?reject(err):resolve()};s.setTimeout(timeout,()=>finish(Error('Timeout')));s.on('error',finish);s.on('connect',()=>{if(data)s.end(data,()=>finish());else finish()});})}
const server=https.createServer({cert:fs.readFileSync(C),key:fs.readFileSync(K)},async(req,res)=>{
 const origin=req.headers.origin;if(origin!==O){res.writeHead(403);res.end();return}
 res.setHeader('Access-Control-Allow-Origin',O);res.setHeader('Vary','Origin');res.setHeader('Access-Control-Allow-Headers','Content-Type, Authorization');res.setHeader('Access-Control-Allow-Methods','POST, OPTIONS');
 if(req.method==='OPTIONS'){res.writeHead(204);res.end();return}
 const reply=(code,obj)=>{res.writeHead(code,{'Content-Type':'application/json'});res.end(JSON.stringify(obj))};
 const auth=Buffer.from(req.headers.authorization||''),expected=Buffer.from('Bearer '+T);
 if(auth.length!==expected.length||!crypto.timingSafeEqual(auth,expected))return reply(403,{error:'Yetkisiz'});
 if(req.method!=='POST')return reply(405,{error:'POST gerekli'});
 try{let chunks=[],size=0;for await(const c of req){size+=c.length;if(size>150000)throw Error('İstek çok büyük');chunks.push(c)}const b=JSON.parse(Buffer.concat(chunks).toString());
 if(req.url==='/scan'){const found=[];let n=1;await Promise.all(Array.from({length:32},async()=>{while(n<255){let ip=S+'.'+n++;try{await socket(ip,9100,450);found.push(ip)}catch{}}}));return reply(200,{found})}
 if(!allowed(b.ip)||b.port!==9100)throw Error('Yalnızca tanımlı yerel ağ ve 9100 portu desteklenir');
 if(req.url==='/test'){await socket(b.ip,9100,1500);return reply(200,{ok:true})}
 if(req.url==='/print'){const data=Buffer.from(String(b.payload||''),'base64');if(!data.length||data.length>100000)throw Error('Geçersiz baskı');await socket(b.ip,9100,4000,data);return reply(200,{ok:true})}
 reply(404,{error:'Bulunamadı'});
 }catch(e){reply(400,{error:e.message})}
});
server.listen(Number(process.env.PRINT_PORT||8443),'0.0.0.0');
