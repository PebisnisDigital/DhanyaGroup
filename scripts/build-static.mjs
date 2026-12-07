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

const refreshRecords=[["huracan","Lamborghini_Huracán.jpg","Alexandre Prevot",0],["ferrari-488","Ferrari_488_GTB_IMG_4123.jpg","Alexander Migl",1],["bmw-m4","Blue_M4.jpg","MrWalkr",3],["amg-g63","Mercedes-AMG_G_63_W463_Black_(6).jpg","Damian B Oh",4],["avanza-new","2021_Toyota_Avanza_1.5_G_Toyota_Safety_Sense_(Indonesia)_front_view_01.jpg","Andra Febrian",5],["innova-reborn-new","2021_Toyota_Kijang_Innova_2.0_G_(Indonesia)_front_view_01.jpg","Andra Febrian",6],["hiace-new","Toyota_HiAce_Premio_in_Melasti_Beach,_Bali_(25-03-2026).jpg","Sulthan Naufal",10],["bmw-7-new","BMW_7-Series_(G70)_750e_IMG_9358.jpg","Alexander-93",14]];
if(process.env.VERCEL_ENV!=='production'){
 await mkdir(join(out,'fleet-review2'),{recursive:true});
 const items=[];
 for(const [slug,file] of [...refreshRecords,['mclaren-source','https://balimidori.com/wp-content/uploads/2024/05/McLaren-1.jpg']]){
 try{
 let buf;
 if(file.startsWith('https:')){const res=await fetch(file,{signal:AbortSignal.timeout(12000),headers:{'User-Agent':'Mozilla/5.0'}});if(!res.ok)throw Error('HTTP '+res.status);buf=Buffer.from(await res.arrayBuffer())}else buf=await get(file);
 const meta=await sharp(buf).metadata();
 const img=await sharp(buf).rotate().resize(360,235,{fit:'contain',background:'#eeeeee'}).jpeg({quality:70}).toBuffer();
 items.push({slug,img});console.log('REFRESH_OK '+slug+' '+meta.width+'x'+meta.height);
 }catch(e){console.log('REFRESH_FAIL '+slug+' '+e.message)}
 }
 for(let start=0;start<items.length;start+=3){
 const group=items.slice(start,start+3),parts=[];
 for(let i=0;i<group.length;i++){const {slug,img}=group[i];parts.push({input:img,left:0,top:i*260});parts.push({input:Buffer.from('<svg width="360" height="25"><rect width="360" height="25" fill="white"/><text x="8" y="18" font-size="16">'+slug+'</text></svg>'),left:0,top:i*260+235})}
 const jpeg=await sharp({create:{width:360,height:group.length*260,channels:3,background:'white'}}).composite(parts).jpeg({quality:60}).toBuffer();const base=jpeg.toString('base64');const name='sheet-'+start;for(let i=0;i<base.length;i+=6000)await writeFile(join(out,'fleet-review2',name+'-'+i/6000+'.txt'),base.slice(i,i+6000));console.log('REFRESH_SHEET '+JSON.stringify({name,chunks:Math.ceil(base.length/6000),len:base.length}));
 }
}
