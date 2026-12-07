// Lapisan IndexedDB: skema, versi, dan CRUD generik.
const NAME='dailyflow',VER=1;
const STORES={tasks:'id',routineTemplates:'id',routineInstances:'id',habits:'id',habitLogs:'id',categories:'id',reflections:'date',focusSessions:'id',settings:'key'};
let dbp;
export const open=()=>dbp??=new Promise((res,rej)=>{
  const r=indexedDB.open(NAME,VER);
  r.onupgradeneeded=()=>{const d=r.result;for(const[s,k]of Object.entries(STORES))if(!d.objectStoreNames.contains(s))d.createObjectStore(s,{keyPath:k});};
  r.onsuccess=()=>res(r.result);r.onerror=()=>{dbp=null;rej(r.error)};});
const tx=async(s,m,f)=>{const d=await open();return new Promise((res,rej)=>{const t=d.transaction(s,m),q=f(t.objectStore(s));t.oncomplete=()=>res(q?.result);t.onerror=t.onabort=()=>rej(t.error);});};
export const all=s=>tx(s,'readonly',o=>o.getAll());
export const get=(s,k)=>tx(s,'readonly',o=>o.get(k));
export const put=(s,v)=>tx(s,'readwrite',o=>o.put(v));
export const del=(s,k)=>tx(s,'readwrite',o=>o.delete(k));
export const uid=()=>crypto.randomUUID?.()??Date.now().toString(36)+Math.random().toString(36).slice(2);
