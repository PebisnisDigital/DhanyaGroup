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
let serviceBytes=0;
for(let i=0;i<servicePhotos.length;i++){await Promise.all(servicePhotos.slice(i,i+1).map(async([slug,file])=>{const original=await get(file);const meta=await sharp(original).metadata();if(meta.width<800)throw new Error('Service image too small '+slug);for(const width of [330,800]){const buf=await sharp(original).rotate().resize({width,withoutEnlargement:true}).webp({quality:80}).toBuffer();await writeFile(join(out,'assets/services',slug+'-'+width+'.webp'),buf);serviceBytes+=buf.length;console.log('Service asset '+slug+'-'+width+' '+buf.length+' bytes (source '+meta.width+'px)');}}))}
console.log('SERVICE_IMAGES_OK '+servicePhotos.length+' new sources, 14 files, '+serviceBytes+' bytes; transportation uses fleet Alphard.');

let bytes=0;
for(let i=0;i<photos.length;i+=2){await Promise.all(photos.slice(i,i+2).map(async([slug,file])=>{const cached=await oldFleet(slug,960);const original=cached||await get(file);for(const width of [330,960]){const dest=join(out,'assets/fleet',slug+'-'+width+'.jpg');const buf=await oldFleet(slug,width)||await sharp(original).rotate().resize({width,withoutEnlargement:true}).jpeg({quality:80,mozjpeg:true}).toBuffer();await writeFile(dest,buf);bytes+=buf.length;console.log('Fleet asset '+slug+'-'+width+' '+buf.length+' bytes');}}))}
console.log('FLEET_IMAGES_OK '+photos.length+' vehicles, 20 files, '+bytes+' bytes');
