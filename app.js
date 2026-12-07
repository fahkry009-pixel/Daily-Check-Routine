import*as db from'./database.js';
import{today,nowTime,dow,addDays,generate}from'./routines.js';
const $=(s,r=document)=>r.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Ikon Lucide (inline SVG agar tetap tampil offline)
const P={home:'<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',tasks:'<path d="m3 17 2 2 4-4"/><path d="m3 7 2 2 4-4"/><path d="M13 6h8"/><path d="M13 12h8"/><path d="M13 18h8"/>',repeat:'<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',plus:'<path d="M5 12h14"/><path d="M12 5v14"/>',trash:'<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',pencil:'<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/>',check:'<path d="M20 6 9 17l-5-5"/>'};
const ic=n=>`<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;
const CATS=['Personal','Work','Study','Health','Fitness','Finance','Other'],DN=['Min','Sen','Sel','Rab','Kam','Jum','Sab'];
const NAV=[['home','Home','home'],['tasks','Tasks','tasks'],['routines','Routines','repeat']];
const RL={daily:'Every day',weekdays:'Weekdays',weekends:'Weekends',custom:'Custom days'};
const QUOTES=['Langkah kecil hari ini, hasil besar nanti.','Fokus pada satu hal, selesaikan dengan baik.','Konsistensi mengalahkan intensitas.','Mulai saja dulu, sempurnakan sambil jalan.','Hari yang tertata adalah pikiran yang tenang.','Selesaikan yang penting lebih dulu.','Kemajuan kecil tetaplah kemajuan.'];
const S={view:'home',flt:'all',q:'',tasks:[],tpls:[],inst:[],cats:[]};
const flt={all:()=>true,today:t=>t.date===today(),upcoming:t=>!t.completed&&t.date>today(),completed:t=>t.completed,overdue:t=>!t.completed&&(t.date<today()||(t.deadline&&t.deadline<today()))};
const cmp=(a,b)=>(a.date+(a.startTime||'')).localeCompare(b.date+(b.startTime||''));
const cname=id=>S.cats.find(c=>c.id===id)?.name||'Other';
const part=t=>!t?'Anytime':+t.slice(0,2)<11?'Morning':+t.slice(0,2)<15?'Afternoon':+t.slice(0,2)<19?'Evening':'Night';
let tt;const toast=(m,e)=>{const t=$('#toast');t.textContent=m;t.className='show'+(e?' err':'');clearTimeout(tt);tt=setTimeout(()=>t.className='',2400)};
const safe=f=>async(...a)=>{try{await f(...a)}catch(e){console.error(e);toast(e.message||'Terjadi kesalahan',1)}};
const dlg=$('#dlg');
const sheet=(html,ok)=>{dlg.innerHTML=html;dlg.showModal();$('#cancel',dlg).onclick=()=>dlg.close();const f=$('form',dlg);f.onsubmit=safe(async e=>{e.preventDefault();if(await ok(new FormData(f))!==false)dlg.close()})};
const btns=(d)=>`<div class="acts"><button type="button" class="btn g" id="cancel">Batal</button><button class="btn${d?' d':''}">${d?'Hapus':'Simpan'}</button></div>`;
const ask=(msg,ok)=>sheet(`<form><h2>${esc(msg)}</h2>${btns(1)}</form>`,ok);
const opts=(l,v)=>l.map(([k,n])=>`<option value="${k}"${k===v?' selected':''}>${esc(n)}</option>`).join('');
const catOpts=v=>opts(S.cats.map(c=>[c.id,c.name]),v);

async function load(){
  if(!(await db.all('categories')).length)for(const n of CATS)await db.put('categories',{id:n.toLowerCase(),name:n});
  await generate(today());
  [S.tasks,S.tpls,S.inst,S.cats]=await Promise.all(['tasks','routineTemplates','routineInstances','categories'].map(db.all));
}
const refresh=async()=>{await load();render()};

function taskForm(id){
  const t=S.tasks.find(x=>x.id===id)||{date:today(),priority:'medium',categoryId:'personal'};
  sheet(`<form><h2>${id?'Edit task':'New task'}</h2><label for="title">Title</label><input id="title" name="title" required maxlength="120" value="${esc(t.title)}"><label for="desc">Notes</label><textarea id="desc" name="description" rows="2">${esc(t.description)}</textarea><div class="two"><div><label for="date">Date</label><input id="date" type="date" name="date" required value="${t.date}"></div><div><label for="st">Time</label><input id="st" type="time" name="startTime" value="${t.startTime||''}"></div><div><label for="dl">Deadline</label><input id="dl" type="date" name="deadline" value="${t.deadline||''}"></div><div><label for="pr">Priority</label><select id="pr" name="priority">${opts([['low','Low'],['medium','Medium'],['high','High']],t.priority)}</select></div></div><label for="cat">Category</label><select id="cat" name="categoryId">${catOpts(t.categoryId)}</select>${btns()}</form>`,async f=>{
    const title=f.get('title').trim();if(!title)throw new Error('Judul wajib diisi');
    const now=new Date().toISOString(),o={...t,id:t.id||db.uid(),title,description:f.get('description').trim(),categoryId:f.get('categoryId'),priority:f.get('priority'),date:f.get('date'),startTime:f.get('startTime')||null,deadline:f.get('deadline')||null,completed:!!t.completed,completedAt:t.completedAt||null,recurrence:t.recurrence||null,createdAt:t.createdAt||now,updatedAt:now};
    if(o.deadline&&o.deadline<o.date)throw new Error('Deadline tidak boleh sebelum tanggal task');
    await db.put('tasks',o);toast(id?'Task diperbarui':'Task ditambahkan');await refresh();});
}
function tplForm(id){
  const t=S.tpls.find(x=>x.id===id)||{repeat:'daily',days:[],time:'07:00',categoryId:'personal',active:true};
  sheet(`<form><h2>${id?'Edit routine':'New routine'}</h2><label for="title">Nama aktivitas</label><input id="title" name="title" required maxlength="120" value="${esc(t.title)}"><div class="two"><div><label for="tm">Jam</label><input id="tm" type="time" name="time" value="${t.time||''}"></div><div><label for="rp">Ulangi</label><select id="rp" name="repeat">${opts(Object.entries(RL),t.repeat)}</select></div></div><label>Hari (untuk Custom days)</label><div class="days">${DN.map((d,i)=>`<label><input type="checkbox" name="days" value="${i}"${t.days.includes(i)?' checked':''}>${d}</label>`).join('')}</div><label for="cat">Category</label><select id="cat" name="categoryId">${catOpts(t.categoryId)}</select><label class="in" style="margin-top:14px"><input type="checkbox" name="active"${t.active?' checked':''}>Aktif</label>${btns()}</form>`,async f=>{
    const title=f.get('title').trim(),days=f.getAll('days').map(Number),repeat=f.get('repeat');
    if(!title)throw new Error('Nama aktivitas wajib diisi');
    if(repeat==='custom'&&!days.length)throw new Error('Pilih minimal satu hari');
    const now=new Date().toISOString();
    await db.put('routineTemplates',{...t,id:t.id||db.uid(),title,time:f.get('time')||null,repeat,days,categoryId:f.get('categoryId'),active:f.has('active'),startDate:t.startDate||today(),createdAt:t.createdAt||now,updatedAt:now});
    toast('Routine disimpan');await refresh();});
}

const dayItems=d=>[...S.inst.filter(i=>i.date===d).map(i=>({k:'r',id:i.id,title:i.title,time:i.time,done:i.completed})),
  ...S.tasks.filter(t=>t.date===d||(d===today()&&!t.completed&&t.date<d)).map(t=>({k:'t',id:t.id,title:t.title,time:t.startTime,done:t.completed,late:t.date<d}))];
const itemRow=i=>`<li class="row${i.done?' done':''}"><button class="chk${i.done?' on':''}" data-tg="${i.k}:${i.id}" aria-label="Tandai ${esc(i.title)}">${ic('check')}</button><div><b>${esc(i.title)}</b><small>${[i.time,i.k==='r'?'Routine':'Task',i.late?'Terlambat':''].filter(Boolean).join(' · ')}</small></div></li>`;
const acts=(k,id)=>`<button class="ib" data-ed="${k}:${id}" aria-label="Edit">${ic('pencil')}</button><button class="ib" data-rm="${k}:${id}" aria-label="Hapus">${ic('trash')}</button>`;
const taskRow=t=>`<li class="row${t.completed?' done':''}"><button class="chk${t.completed?' on':''}" data-tg="t:${t.id}" aria-label="Tandai ${esc(t.title)}">${ic('check')}</button><div><b>${esc(t.title)}</b><small><span class="${t.priority}">${t.priority}</span> · ${t.date}${t.startTime?' '+t.startTime:''}${t.deadline?' · due '+t.deadline:''} · ${esc(cname(t.categoryId))}</small></div>${acts('t',t.id)}</li>`;

function home(){
  const d=today(),it=dayItems(d),dn=it.filter(i=>i.done).length,p=it.length?Math.round(dn/it.length*100):0,h=+nowTime().slice(0,2);
  const up=S.tasks.filter(t=>!t.completed&&t.date>d).sort(cmp).slice(0,5);
  const wk=[...Array(7)].map((_,i)=>{const x=addDays(d,i-6),l=dayItems(x),c=l.filter(y=>y.done).length;return`<div><i style="height:${l.length?Math.max(4,Math.round(c/l.length*70)):3}px" title="${c}/${l.length}"></i>${DN[dow(x)]}</div>`}).join('');
  const grp=['Morning','Afternoon','Evening','Night','Anytime'].map(g=>{const l=it.filter(i=>part(i.time)===g).sort((a,b)=>(a.time||'').localeCompare(b.time||''));return l.length?`<h2>${g}</h2><ul>${l.map(itemRow).join('')}</ul>`:''}).join('');
  return`<p class="sub">${new Intl.DateTimeFormat('id-ID',{timeZone:'Asia/Jakarta',dateStyle:'full'}).format(new Date())}</p><h2 style="font-size:22px;margin:2px 0">${h<11?'Selamat pagi':h<15?'Selamat siang':h<19?'Selamat sore':'Selamat malam'}</h2><p class="sub">${QUOTES[Math.floor(Date.parse(d)/864e5)%QUOTES.length]}</p>
<div class="card" style="margin-top:14px"><div class="sub">Progress hari ini</div><div class="big">${p}%</div><div class="sub">${dn} dari ${it.length} selesai</div><div class="bar"><i style="width:${p}%"></i></div></div>
<div class="grid">${[['Total tasks',S.tasks.length],['Completed',S.tasks.filter(t=>t.completed).length],['Overdue',S.tasks.filter(flt.overdue).length],['Active routines',S.tpls.filter(t=>t.active).length]].map(([l,v])=>`<div class="card"><div class="big">${v}</div><div class="sub">${l}</div></div>`).join('')}</div>
<h2 style="margin-bottom:0">Today's schedule</h2>${grp||'<div class="empty">Belum ada kegiatan hari ini. Tekan + untuk menambah.</div>'}
<h2>Upcoming tasks</h2>${up.length?`<ul>${up.map(taskRow).join('')}</ul>`:'<div class="empty">Tidak ada task mendatang.</div>'}
<h2>Weekly overview</h2><div class="card"><div class="week">${wk}</div></div>`;
}
const tlist=()=>{const k=S.q.toLowerCase(),l=S.tasks.filter(flt[S.flt]).filter(t=>(t.title+' '+(t.description||'')).toLowerCase().includes(k)).sort(cmp);return l.length?l.map(taskRow).join(''):'<div class="empty">Tidak ada task.</div>'};
const tasks=()=>`<input id="q" type="search" placeholder="Cari task…" aria-label="Cari task" value="${esc(S.q)}"><div class="chips">${['all','today','upcoming','completed','overdue'].map(f=>`<button data-f="${f}" class="${S.flt===f?'on':''}">${f[0].toUpperCase()+f.slice(1)}</button>`).join('')}</div><ul id="tl">${tlist()}</ul>`;
const routines=()=>`<p class="sub">Routine muncul otomatis di checklist harian sesuai jadwal. Mengubah routine tidak mengubah riwayat.</p><div style="height:12px"></div>`+(S.tpls.length?`<ul>${S.tpls.map(t=>`<li class="row"><button class="chk${t.active?' on':''}" data-ac="${t.id}" aria-label="Aktif/nonaktif ${esc(t.title)}">${ic('check')}</button><div><b>${esc(t.title)}</b><small>${t.time||'—'} · ${t.repeat==='custom'?t.days.map(d=>DN[d]).join(', '):RL[t.repeat]} · ${t.active?'Aktif':'Nonaktif'}</small></div>${acts('r',t.id)}</li>`).join('')}</ul>`:'<div class="empty">Belum ada routine. Tekan + untuk membuat.</div>');

function render(){
  $('#main').innerHTML={home,tasks,routines}[S.view]();
  $('#nav').innerHTML=NAV.map(([v,l,i])=>`<button data-v="${v}" class="${S.view===v?'on':''}"${S.view===v?' aria-current="page"':''}>${ic(i)}${l}</button>`).join('');
}
$('#fab').innerHTML=ic('plus');
$('#fab').onclick=()=>S.view==='routines'?tplForm():taskForm();
$('#nav').onclick=e=>{const b=e.target.closest('[data-v]');if(b){S.view=b.dataset.v;render();scrollTo(0,0)}};
$('#main').addEventListener('input',e=>{if(e.target.id==='q'){S.q=e.target.value;$('#tl').innerHTML=tlist()}});
$('#main').addEventListener('click',safe(async e=>{
  const b=e.target.closest('[data-tg],[data-ed],[data-rm],[data-ac],[data-f]');if(!b)return;const D=b.dataset,now=new Date().toISOString();
  if(D.f){S.flt=D.f;return render()}
  if(D.ac){const t=S.tpls.find(x=>x.id===D.ac);t.active=!t.active;t.updatedAt=now;await db.put('routineTemplates',t);toast(t.active?'Routine aktif':'Routine nonaktif');return refresh()}
  const[k,id]=(D.tg||D.ed||D.rm).split(':');
  if(D.tg){const r=k==='r',o=(r?S.inst:S.tasks).find(x=>x.id===id);o.completed=!o.completed;o.completedAt=o.completed?now:null;if(!r)o.updatedAt=now;await db.put(r?'routineInstances':'tasks',o);toast(o.completed?'Task completed':'Status selesai dibatalkan');return render()}
  if(D.ed)return k==='t'?taskForm(id):tplForm(id);
  ask(k==='t'?'Hapus task ini?':'Hapus routine ini? Riwayat checklist lama tetap tersimpan.',async()=>{await db.del(k==='t'?'tasks':'routineTemplates',id);toast(k==='t'?'Task dihapus':'Routine dihapus');await refresh()});
}));
(async()=>{
  try{await load();render()}catch(e){console.error(e);$('#main').innerHTML=`<div class="empty">Gagal membuka database: ${esc(e.message)}. Pastikan browser tidak dalam mode privat.</div>`}
  if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(console.error);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh().catch(console.error)}); // ganti hari saat app terbuka
})();
