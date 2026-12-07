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

if(process.env.VERCEL_ENV!=='production'){
const candidates=[["porsche-911","https://www.bigrentalbali.com/rent/porsche-carrera-911/","porsche|911|carrera"],["lamborghini","https://www.bigrentalbali.com/rent/lamborghini-huracan/","lamborghini|huracan"],["innova-reborn","https://www.bigrentalbali.com/rent/innova-reborn/","innova|reborn"],["hiace","https://www.bigrentalbali.com/rent/hiace-premio/","hiace|premio"],["alphard","https://bikinigaragebali.com/sewa-mobil-mewah/toyota/alphard-transformer/","alphard|transformer"],["mclaren-reference","https://www.bigrentalbali.com/rent/mclaren-720s/","mclaren|720s"]];
await mkdir(join(out,'fleet-review'),{recursive:true});
const decode=s=>s.replaceAll('&amp;','&').replaceAll('&#038;','&');
const ua='Mozilla/5.0 (compatible; DhanyaGroupCatalogueReview/1.0)';
for(const [slug,page,pattern] of candidates){
try{
 const res=await fetch(page,{headers:{'User-Agent':ua},signal:AbortSignal.timeout(12000)});if(!res.ok)throw Error('HTTP '+res.status);
 const html=await res.text();if(/<title>\s*(Bot Verification|Just a moment)/i.test(html))throw Error('bot verification');
 const options=[];
 const match=new RegExp(pattern,'i');
 function add(raw,context,weight){if(!raw)return;try{const u=new URL(decode(raw),page);if(u.protocol!=='https:'||!/\.(jpe?g|png|webp)(\?|$)/i.test(u.href)||/logo|icon|avatar|placeholder|banner|favicon/i.test(u.href))return;const score=weight+(match.test(u.href)?12:0)+(match.test(context)?8:0);if(score>=8)options.push({url:u.href,score});}catch{}}
 for(const tag of html.matchAll(/<(?:img|meta|a)\b[^>]*>/gi)){
  const t=tag[0];const attrs={};for(const a of t.matchAll(/([\w:-]+)\s*=\s*["']([^"']*)["']/g))attrs[a[1].toLowerCase()]=a[2];
  const ctx=(attrs.alt||'')+' '+(attrs.title||'');
  if(attrs.property==='og:image')add(attrs.content,slug,10);
  if(t.startsWith('<img'))for(const key of ['src','data-src','data-large_image','data-lazy-src'])add(attrs[key],ctx,0);
  if(t.startsWith('<a'))add(attrs.href,ctx,0);
 }
 const unique=[...new Map(options.sort((a,b)=>a.score-b.score).map(x=>[x.url,x])).values()].sort((a,b)=>b.score-a.score).slice(0,7);
 let selected=0;for(const candidate of unique){
  try{const r=await fetch(candidate.url,{signal:AbortSignal.timeout(12000),headers:{'User-Agent':ua}});if(!r.ok)continue;const buf=Buffer.from(await r.arrayBuffer());if(buf.length>15000000)continue;const m=await sharp(buf).metadata();if(m.width<650||m.height<250)continue;
   const dest=slug+'-'+selected;
   const pic=await sharp(buf).rotate().resize({width:800,withoutEnlargement:true}).webp({quality:78}).toBuffer();
   await writeFile(join(out,'fleet-review',dest+'.webp'),pic);
   const thumb=await sharp(pic).resize({width:400}).jpeg({quality:48}).toBuffer();
   const base64=thumb.toString('base64');for(let i=0;i<base64.length;i+=6000)await writeFile(join(out,'fleet-review',dest+'-'+i/6000+'.txt'),base64.slice(i,i+6000));
   console.log('PHOTO_CANDIDATE '+JSON.stringify({slug,dest,url:candidate.url,width:m.width,height:m.height,chunks:Math.ceil(base64.length/6000),len:base64.length}));
   if(++selected>=2)break;
  }catch{}
 }
 console.log('PHOTO_SOURCE '+slug+' '+selected+' candidates');
}catch(e){console.log('PHOTO_BLOCKED '+slug+' '+e.message)}
}
}
