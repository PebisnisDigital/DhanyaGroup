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
function source(file,width){const hash=createHash('md5').update(file).digest('hex').slice(0,2);const n=encodeURIComponent(file);return 'https://upload.wikimedia.org/wikipedia/commons/thumb/'+hash[0]+'/'+hash+'/'+n+'/'+width+'px-'+n}
function valid(buf){return buf.length>3000&&buf.length<1500000&&buf[0]===255&&buf[1]===216&&buf[2]===255&&buf[buf.length-2]===255&&buf[buf.length-1]===217}
async function get(file,widths){let err;for(const width of widths){try{const response=await fetch(source(file,width),{headers:{'User-Agent':ua,'Accept':'image/jpeg'},signal:AbortSignal.timeout(15000)});if(!response.ok)throw new Error('HTTP '+response.status);const buf=Buffer.from(await response.arrayBuffer());if(!valid(buf))throw new Error('Invalid JPEG or size limit');return buf}catch(e){err=e}}throw new Error(file+': '+err.message)}
let bytes=0;
for(let i=0;i<photos.length;i+=2){await Promise.all(photos.slice(i,i+2).map(async([slug,file])=>{for(const [label,widths] of [[330,[330,320]],[960,[960,800,1024,640]]]){const dest=join(out,'assets/fleet',slug+'-'+label+'.jpg');let buf;try{const local=await readFile(join('assets/fleet',slug+'-'+label+'.jpg'));if(valid(local))buf=local}catch{}if(!buf)buf=await get(file,widths);await writeFile(dest,buf);bytes+=buf.length;console.log('Fleet asset '+slug+'-'+label+' '+buf.length+' bytes');}}))}
console.log('FLEET_IMAGES_OK '+photos.length+' vehicles, 20 files, '+bytes+' bytes');
