// Tanggal lokal Asia/Jakarta + generator checklist harian dari template rutinitas.
import{all,get,put}from'./database.js';
const TZ='Asia/Jakarta',dF=new Intl.DateTimeFormat('en-CA',{timeZone:TZ}),tF=new Intl.DateTimeFormat('en-GB',{timeZone:TZ,hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
const parts=d=>d.split('-').map(Number);
export const today=()=>dF.format(new Date());
export const nowTime=()=>tF.format(new Date());
export const dow=d=>{const[y,m,n]=parts(d);return new Date(Date.UTC(y,m-1,n)).getUTCDay()};
export const addDays=(d,k)=>{const[y,m,n]=parts(d);return new Date(Date.UTC(y,m-1,n+k)).toISOString().slice(0,10)};
export const runsOn=(t,d)=>{const w=dow(d);return t.active&&(t.repeat==='daily'||(t.repeat==='weekdays'&&w>0&&w<6)||(t.repeat==='weekends'&&(w===0||w===6))||(t.repeat==='custom'&&t.days.includes(w)))};
// ID instance deterministik (templateId_tanggal) + antrean serial => refresh/buka berkali-kali tidak menggandakan.
// Instance menyimpan salinan judul/jam, jadi mengedit template tidak mengubah riwayat.
let q=Promise.resolve();
export const generate=d=>q=q.catch(()=>{}).then(async()=>{
  for(const t of await all('routineTemplates')){
    if(!runsOn(t,d)||d<t.startDate)continue;
    const id=`${t.id}_${d}`;
    if(!await get('routineInstances',id))await put('routineInstances',{id,templateId:t.id,date:d,title:t.title,time:t.time,categoryId:t.categoryId,completed:false,completedAt:null});
  }});
