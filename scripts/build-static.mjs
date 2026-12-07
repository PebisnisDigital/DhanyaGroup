import sharp from 'sharp';
import { mkdir, copyFile, cp, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
const photos=[["avanza","Toyota_Avanza_(Front)_(4),_Jakarta,_Indonesia.jpg","RichardSummersault","cc0"],["innova-reborn","Toyota_Innova_Reborn_Diesel.jpg","Candramawa99","cc0"],["innova-zenix","Toyota_Kijang_Innova_Zenix_(Front),_Jakarta,_Indonesia.jpg","RichardSummersault","cc0"],["fortuner","2021_Toyota_Fortuner_2.4_TRD_Sportivo_(Indonesia)_front_view.jpg","Andra Febrian","source"],["pajero-sport","2021_Mitsubishi_Pajero_Sport_2.4_Dakar_4x2_(Indonesia)_front_view_01.jpg","Andra Febrian","source"],["hiace","2019_Toyota_HiAce_(front).jpg","User3204","by-sa"],["alphard","2024_Toyota_Alphard_2.5_HEV_in_Black,_front_left.jpg","Ethan Llamas","by-sa"],["vellfire","2023_Toyota_Vellfire_2.5_HEV.jpg","Chanokchon","source"],["s-class","W223_Front.jpg","MrWalkr","by-sa"],["bmw-7-series","BMW_7_Series_(G70).jpg","Tokumeigakarinoaoshima","cc0"]];
const out='dist';
await mkdir(out,{recursive:true});
for(const file of ['index.html','checkout-links.js','favicon.png','dhanya-share.jpg','kredit-foto.html']) await copyFile(file,join(out,file));
await cp('assets',join(out,'assets'),{recursive:true});
await mkdir(join(out,'assets/fleet'),{recursive:true});

const ua='DhanyaGroupStaticCatalogue/1.0 (https://dhanyagroup.id/; catalogue image preparation)';
function source(file,width){const hash=createHash('md5').update(file).digest('hex').slice(0,2);const n=encodeURIComponent(file);const base='https://upload.wikimedia.org/wikipedia/commons/';return width?base+'thumb/'+hash[0]+'/'+hash+'/'+n+'/'+width+'px-'+n:base+hash[0]+'/'+hash+'/'+n}
async function get(file){const errs=[];for(const width of [960,800,1280,1024,0,640]){try{const response=await fetch(source(file,width),{headers:{'User-Agent':ua,'Accept':'image/jpeg'},signal:AbortSignal.timeout(20000)});if(!response.ok)throw new Error('HTTP '+response.status);const buf=Buffer.from(await response.arrayBuffer());if(buf.length<3000||buf.length>15000000||buf[0]!==255||buf[1]!==216)throw new Error('Invalid JPEG or size limit');const meta=await sharp(buf).metadata();if(meta.width<800)throw new Error('Source too small '+meta.width);return buf}catch(e){errs.push(width+':'+e.message)}}throw new Error(file+': '+errs.join(', '))}

async function oldFleet(slug,width){try{const response=await fetch('https://dhanyagroup.id/assets/fleet/'+slug+'-'+width+'.jpg',{signal:AbortSignal.timeout(12000)});if(!response.ok)return null;const buf=Buffer.from(await response.arrayBuffer());if(buf[0]!==255||buf[1]!==216||buf.length<3000||buf.length>1500000)return null;const meta=await sharp(buf).metadata();if(meta.width!==width)return null;return buf}catch{return null}}
const servicePhotos=[["airport","Immigration_arrival_hall_at_DPS_airport_(International_Bali_Airport).jpg","Pinterpandai.com","by-sa/3.0"],["guide","Wisatawan_Borobudur.jpg","Herusutimbul","by-sa/4.0"],["hotel","Villa_pool_(3119319057).jpg","Matt @ PEK","by-sa/2.0"],["yacht","Phinisi,_Penjelajah_Pulau_di_Labuan_Bajo.jpg","Yasuspade","by-sa/4.0"],["culinary","Dinner_at_Mosaic_in_Ubud,_Bali.jpg","ssedro","by-sa/2.0"],["spa","Massage_in_Bali_Indonesia.jpg","Peter van der Sluijs","by-sa/3.0"],["corporate","Indonesia-US_Green_Technology_Signing_Ceremony_(10150353145).jpg","APEC 2013","by/2.0"]];
await mkdir(join(out,'assets/services'),{recursive:true});

async function cachedWebp(folder,slug,width){try{const res=await fetch('https://dhanyagroup.id/assets/'+folder+'/'+slug+'-'+width+'.webp',{signal:AbortSignal.timeout(12000)});if(!res.ok)return null;const buf=Buffer.from(await res.arrayBuffer());if(buf.length>1000000)return null;const meta=await sharp(buf).metadata();return meta.format==='webp'&&meta.width===width?buf:null}catch{return null}}
async function makeWebpAssets(folder,records){await mkdir(join(out,'assets',folder),{recursive:true});let bytes=0;for(const [slug,file] of records){const cached=await cachedWebp(folder,slug,800);const original=cached||await get(file);const meta=await sharp(original).metadata();if(meta.width<800)throw new Error('Image too small '+slug);for(const width of [330,800]){const buf=await cachedWebp(folder,slug,width)||await sharp(original).rotate().resize({width,withoutEnlargement:true}).webp({quality:80}).toBuffer();await writeFile(join(out,'assets',folder,slug+'-'+width+'.webp'),buf);bytes+=buf.length;console.log(folder+' asset '+slug+'-'+width+' '+buf.length+' bytes');}}console.log(folder.toUpperCase()+'_IMAGES_OK '+records.length+' sources, '+bytes+' bytes')}
const typePhotos=[["beach","Kuta_beach,_Bali.jpg","Tiya20","by-sa/4.0"],["rafting","Ayung_River_Rafting_1,_Bali.jpg","Yoshi Canopus","by-sa/4.0"],["dance","Pertunjukan_Tari_Tradisional_di_Bali.jpg","Dean Pramadya Gading","by-sa/4.0"]];
await makeWebpAssets('types',typePhotos);
await makeWebpAssets('services',servicePhotos);
let bytes=0;
for(let i=0;i<photos.length;i+=2){await Promise.all(photos.slice(i,i+2).map(async([slug,file])=>{const cached=await oldFleet(slug,960);const original=cached||await get(file);for(const width of [330,960]){const dest=join(out,'assets/fleet',slug+'-'+width+'.jpg');const buf=await oldFleet(slug,width)||await sharp(original).rotate().resize({width,withoutEnlargement:true}).jpeg({quality:80,mozjpeg:true}).toBuffer();await writeFile(dest,buf);bytes+=buf.length;console.log('Fleet asset '+slug+'-'+width+' '+buf.length+' bytes');}}))}
console.log('FLEET_IMAGES_OK '+photos.length+' vehicles, 20 files, '+bytes+' bytes');

// Reviewed photographic references: distinct filenames prevent stale cache reuse.
const reviewedRentalPhotos=[{"idx":11,"slug":"porsche-911-rental","name":"Porsche 911","url":"https://www.bigrentalbali.com/wp-content/uploads/2026/01/porsche-gallery.png","page":"https://www.bigrentalbali.com/rent/porsche-carrera-911/","source":"Big Rental Bali"},{"idx":20,"slug":"alphard-rental","name":"Toyota Alphard","url":"https://bikinigaragebali.com/wp-content/uploads/2024/11/Sewa-Alphard-di-Bali-44.webp","page":"https://bikinigaragebali.com/sewa-mobil-mewah/toyota/alphard-transformer/","source":"Bikini Garage Bali"}];
for(const p of reviewedRentalPhotos){
 const cached=await oldFleet(p.slug,960);let src=cached;
 if(!src){const res=await fetch(p.url,{headers:{'User-Agent':ua},signal:AbortSignal.timeout(15000)});if(!res.ok)throw Error('Rental photo '+p.slug+' HTTP '+res.status);src=Buffer.from(await res.arrayBuffer());}
 const meta=await sharp(src).metadata();if(meta.width<960)throw Error('Source below target resolution '+p.slug);
 for(const width of [330,960]){const dest=join(out,'assets/fleet',p.slug+'-'+width+'.jpg');const buf=await sharp(src).rotate().resize({width,withoutEnlargement:true}).jpeg({quality:82,mozjpeg:true}).toBuffer();await writeFile(dest,buf);console.log('REVIEWED_RENTAL_PHOTO '+p.slug+' '+width+' '+buf.length+' bytes');}
}

// Visually reviewed real photographs; no real registration numbers are invented.
const fleetRefresh=[{"slug":"huracan-real","file":"Lamborghini_Huracán.jpg","author":"Alexandre Prevot","idx":0,"plate":[[194,179],[243,178],[243,191],[194,194]]},{"slug":"ferrari-488-real","file":"Ferrari_488_GTB_IMG_4123.jpg","author":"Alexander Migl","idx":1,"plate":[[28,154],[71,157],[70,171],[26,168]]},{"slug":"bmw-m4-real","file":"Blue_M4.jpg","author":"MrWalkr","idx":3,"plate":[[93,158],[165,164],[163,182],[92,177]]},{"slug":"amg-g63-real","file":"Mercedes-AMG_G_63_W463_Black_(6).jpg","author":"Damian B Oh","idx":4,"plate":[[103,148],[161,149],[161,163],[103,162]]},{"slug":"avanza-real","file":"2021_Toyota_Avanza_1.5_G_Toyota_Safety_Sense_(Indonesia)_front_view_01.jpg","author":"Andra Febrian","idx":5},{"slug":"innova-reborn-real","file":"2021_Toyota_Kijang_Innova_2.0_G_(Indonesia)_front_view_01.jpg","author":"Andra Febrian","idx":6},{"slug":"hiace-real","file":"Toyota_HiAce_Premio_in_Melasti_Beach,_Bali_(25-03-2026).jpg","author":"Sulthan Naufal","idx":10},{"slug":"bmw-7-real","file":"BMW_7-Series_(G70)_750e_IMG_9358.jpg","author":"Alexander-93","idx":14,"plate":[[33,164],[69,169],[68,183],[32,178]]},{"slug":"mclaren-720s-real","url":"https://balimidori.com/wp-content/uploads/2024/05/McLaren-1.jpg","author":"Bali Midori","idx":15}];
async function anonymisePlate(original,points){
 const raw=await sharp(original).rotate().jpeg({quality:95}).toBuffer();if(!points)return raw;
 const meta=await sharp(raw).metadata(),w=meta.width,ht=meta.height;
 const scale=Math.min(360/w,235/ht),ox=(360-w*scale)/2,oy=(235-ht*scale)/2;
 const p=points.map(([x,y])=>[(x-ox)/scale,(y-oy)/scale]);const cx=p.reduce((s,v)=>s+v[0],0)/4,cy=p.reduce((s,v)=>s+v[1],0)/4;
 const height=Math.hypot(p[3][0]-p[0][0],p[3][1]-p[0][1]);const angle=Math.atan2(p[1][1]-p[0][1],p[1][0]-p[0][0])*180/Math.PI;
 const svg=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+ht+'"><polygon points="'+p.map(x=>x.join(',')).join(' ')+'" fill="#171b1b" stroke="#646969" stroke-width="'+Math.max(1,height*.045)+'"/><text x="'+cx+'" y="'+(cy+height*.20)+'" text-anchor="middle" fill="#e9e9e9" font-family="sans-serif" font-weight="bold" font-size="'+height*.62+'" transform="rotate('+angle+' '+cx+' '+cy+')">DK</text></svg>');
 return sharp(raw).composite([{input:svg}]).jpeg({quality:95}).toBuffer();
}
for(const p of fleetRefresh){
 const cached=await oldFleet(p.slug,960);let src=cached;
 if(!src){if(p.url){const res=await fetch(p.url,{headers:{'User-Agent':'Mozilla/5.0'},signal:AbortSignal.timeout(15000)});if(!res.ok)throw Error(p.slug+' HTTP '+res.status);src=Buffer.from(await res.arrayBuffer())}else src=await get(p.file);
 const meta=await sharp(src).metadata();if(meta.width<960)throw Error('Source below target resolution '+p.slug);
 src=await anonymisePlate(src,p.plate);}
 for(const width of [330,960]){const dest=join(out,'assets/fleet',p.slug+'-'+width+'.jpg');const buf=await sharp(src).resize({width,withoutEnlargement:true}).jpeg({quality:82,mozjpeg:true}).toBuffer();await writeFile(dest,buf);console.log('REAL_FLEET_OK '+p.slug+' '+width+' '+buf.length+' bytes');}
}

if(process.env.VERCEL_ENV!=='production'){
 const {chromium}=await import('playwright-core');const bundled=(await import('@sparticuz/chromium')).default;
 const {createServer}=await import('node:http');
 const mime={'.html':'text/html; charset=utf-8','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp','.js':'application/javascript'};
 const server=createServer(async(req,res)=>{try{const file=join(out,new URL(req.url,'http://localhost').pathname==='/'?'index.html':new URL(req.url,'http://localhost').pathname);const data=await readFile(file);res.writeHead(200,{'Content-Type':mime[file.slice(file.lastIndexOf('.'))]||'application/octet-stream'});res.end(data)}catch{res.writeHead(404);res.end()}});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 let browser;
 try{
 browser=await chromium.launch({args:bundled.args,executablePath:await bundled.executablePath(),headless:true});
 for(const [width,height,dpr] of [[390,844,2],[768,1024,1],[1440,900,1]]){
 const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:dpr});const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'domcontentloaded'});await page.locator('#mobil').scrollIntoViewIfNeeded();await page.locator('#cars img').evaluateAll(imgs=>Promise.all(imgs.map(img=>img.decode().catch(()=>null))));
 const rows=await page.locator('#cars img').evaluateAll(imgs=>imgs.map(i=>({name:i.alt,loaded:i.complete&&i.naturalWidth>0,w:Math.round(i.getBoundingClientRect().width),h:Math.round(i.getBoundingClientRect().height),src:i.currentSrc.split('/').pop()})));
 console.log('BROWSER_FLEET '+JSON.stringify({width,dpr,rows,errors}));
 if(rows.length!==16||rows.some(x=>!x.loaded||x.w<50||x.h<40)||errors.length)throw Error('Browser fleet validation failed '+width);
 if(width===390){const image=await page.locator('#cars').screenshot({type:'jpeg',quality:55});const thumb=await sharp(image).resize({width:390}).jpeg({quality:55}).toBuffer();const base=thumb.toString('base64');await mkdir(join(out,'fleet-browser-review'),{recursive:true});for(let i=0;i<base.length;i+=6000)await writeFile(join(out,'fleet-browser-review','mobile-'+i/6000+'.txt'),base.slice(i,i+6000));console.log('BROWSER_SCREENSHOT '+JSON.stringify({chunks:Math.ceil(base.length/6000),len:base.length}));}
 await page.close();
 }
 }finally{if(browser)await browser.close();server.close();}
}
