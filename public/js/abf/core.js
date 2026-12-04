/* ABF: base compartida de las secciones nuevas (perfil, facciones, prensa, premios, presente).
   Cada sección registra su vista, sus acciones y las colecciones que necesita escuchar. */
import {cfg,SDK,isAdminUser,usarEmulador} from '../config.js';

const [A,Au,F]=await Promise.all([import(SDK+'firebase-app.js'),import(SDK+'firebase-auth.js'),import(SDK+'firebase-firestore.js')]);
export {F};
export const L=window.LIGA,app=A.initializeApp(cfg),auth=Au.getAuth(app),db=F.getFirestore(app);
usarEmulador(Au,F,auth,db);
export const E=s=>L.esc(s);
export const C=(...p)=>F.collection(db,...p),D=(...p)=>F.doc(db,...p);

export const FACCIONES_INICIALES=[
 {id:'f1',name:'Fuego',icon:'🔥',c:'#ff453a',lema:'Se juega con el corazón',active:true,order:1},
 {id:'f2',name:'Hielo',icon:'❄️',c:'#4da3ff',lema:'Cabeza fría, pie caliente',active:true,order:2},
 {id:'f3',name:'Trueno',icon:'⚡',c:'#ffd60a',lema:'Primero suena, después llega',active:true,order:3},
 {id:'f4',name:'Sombra',icon:'🌑',c:'#bf5af2',lema:'Cuando la ves, ya fue gol',active:true,order:4}];

export const state={me:null,admin:false,conf:{},facs:[],perfiles:{},users:{},teams:[],fotos:{},trofeos:[],ready:false,error:''};
export const draft={};

const pages={},acts={},publicSubs=[],userSubs=[],banners=[],watchers=[];
export const page=(name,fn)=>{pages[name]=fn};
export const action=(name,fn)=>{acts[name]=fn};
export const banner=fn=>banners.push(fn);
export const onPublic=fn=>publicSubs.push(fn);
export const onUser=fn=>userSubs.push(fn);
export const onChange=fn=>watchers.push(fn);

export const toast=t=>L.toast(t);
export const fail=e=>{console.error(e);toast(e&&e.code==='permission-denied'?'No tenés permiso para eso (o faltan publicar las reglas nuevas)':'No se pudo guardar ('+((e&&e.code)||'error')+')')};
export const val=k=>draft[k]!==undefined?draft[k]:'';
export const clearDraft=p=>Object.keys(draft).forEach(k=>{if(k.startsWith(p))delete draft[k]});

/* campos de formulario: el valor escrito sobrevive a los repintados */
const cur=(k,v)=>draft[k]!==undefined?draft[k]:(v??'');
export const input=(k,label,v='',attrs='')=>`<div class="fl"><label for="f_${k}">${label}</label><input class="in" id="f_${k}" data-f="${k}" value="${E(cur(k,v))}" ${attrs}></div>`;
export const area=(k,label,v='',max=300,rows=3)=>`<div class="fl"><label for="f_${k}">${label}</label><textarea class="in" id="f_${k}" data-f="${k}" maxlength="${max}" rows="${rows}">${E(cur(k,v))}</textarea></div>`;
export const select=(k,label,options,v='',attrs='')=>`<div class="fl"><label for="f_${k}">${label}</label><select class="in" id="f_${k}" data-f="${k}" ${attrs}>${options.map(([o,t])=>`<option value="${E(o)}" ${String(cur(k,v))===String(o)?'selected':''}>${E(t)}</option>`).join('')}</select></div>`;
export const btn=(act,text,id='',cls='')=>`<button class="btn ${cls}" data-abf="${act}" data-id="${E(id)}">${text}</button>`;
export const head=(eye,title,sub='')=>`<div class="sh"><div><div class="eye">${eye}</div><h2 class="h2">${title}</h2>${sub?`<div class="mut" style="margin-top:4px">${sub}</div>`:''}</div></div>`;
export const loginGate=t=>`<div class="pn pad" style="text-align:center"><div class="eye">${t}</div><h3 class="h3" style="margin:8px 0 12px">Entrá con Google para participar</h3><button class="btn" data-a="login">Entrar con Google</button></div>`;

export const faction=id=>state.facs.find(f=>f.id===id);
export const facChip=id=>{const f=faction(id);return f?`<span class="fchip" style="--fc:${/^#[0-9a-f]{6}$/i.test(f.c)?f.c:'#7ea6ff'}">${E(f.icon)} ${E(f.name)}</span>`:''};
export const nameOf=uid=>((state.users[uid]||state.perfiles[uid]||{}).name)||'?';
export const season=()=>{const s=L.curSeasonId();return s||''};
export const myUser=()=>state.me&&state.users[state.me.uid];
export const safeColor=(c,d)=>/^#[0-9a-f]{6}$/i.test(c||'')?c:d;

let pending=0;
export function paint(){
 const el=document.getElementById('abf');if(!el)return;
 const a=document.activeElement,k=a&&el.contains(a)&&a.dataset.f,sel=k&&a.selectionStart!=null?[a.selectionStart,a.selectionEnd]:null;
 try{el.innerHTML=(pages[el.dataset.pg]||(()=>'<div class="empty">Sección no encontrada.</div>'))(el.dataset.arg)}
 catch(e){console.error(e);el.innerHTML='<div class="empty">Algo salió mal al mostrar esta sección.</div>'}
 if(k){const n=el.querySelector(`[data-f="${k}"]`);if(n){n.focus();if(sel)try{n.setSelectionRange(...sel)}catch(e){}}}
}
export function refresh(){if(pending)return;pending=requestAnimationFrame(()=>{pending=0;watchers.forEach(f=>{try{f()}catch(e){console.error(e)}});paint();const b=document.getElementById('abfb');if(b)b.innerHTML=bannerHtml()})}
const bannerHtml=()=>banners.map(f=>{try{return f()||''}catch(e){console.error(e);return''}}).join('');

/* escucha segura: nunca deja que un id o un campo "id" raro llegue a la pantalla */
export const listen=(ref,fn,list)=>F.onSnapshot(ref,s=>{fn(list?L.rows(s):s);refresh()},e=>{console.warn(e);state.error=e.code||'error';refresh()});
export const byId=rows=>Object.fromEntries(rows.map(r=>[r.id,r]));

document.addEventListener('input',e=>{const k=e.target.dataset&&e.target.dataset.f;if(k)draft[k]=e.target.type==='checkbox'?e.target.checked:e.target.value});
document.addEventListener('change',e=>{const k=e.target.dataset&&e.target.dataset.f;if(!k||e.target.type==='file')return;draft[k]=e.target.type==='checkbox'?e.target.checked:e.target.value;if(e.target.dataset.live!==undefined)paint()});
document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('[data-abf]');if(!t||t.disabled)return;const fn=acts[t.dataset.abf];if(!fn)return;e.preventDefault();
 t.disabled=true;try{await fn(t.dataset.id,t)}catch(err){fail(err)}finally{t.disabled=false}});

export function start(){
 publicSubs.forEach(f=>f());
 let subs=[];
 Au.onAuthStateChanged(auth,u=>{state.me=u;state.admin=isAdminUser(u);subs.forEach(f=>f());subs=[];Object.keys(draft).forEach(k=>delete draft[k]);
  if(u)userSubs.forEach(f=>{const x=f(u);if(x)subs.push(...[].concat(x))});else state.users={};
  state.ready=true;refresh()});
 window.ABF={view:(pg,arg='')=>`<section class="abf"><div id="abf" data-pg="${E(pg)}" data-arg="${E(arg)}"></div></section>`,mount:()=>{paint();const b=document.getElementById('abfb');if(b)b.innerHTML=bannerHtml()},banner:()=>'<div id="abfb"></div>',refresh};
 L.render();
}

onPublic(()=>{
 listen(D('abf','config'),s=>{state.conf=s.exists()?s.data():{}});
 listen(C('facciones'),r=>{state.facs=r.sort((a,b)=>(a.order||0)-(b.order||0))},true);
 listen(C('perfiles'),r=>{state.perfiles=byId(r)},true);
 listen(C('teams'),r=>{state.teams=r},true);
 listen(C('trofeos'),r=>{state.trofeos=r},true);
 listen(C('fotos'),r=>{state.fotos=byId(r)},true);
});
onUser(()=>listen(C('users'),r=>{state.users=byId(r)},true));

/* La administración mantiene al día la temporada (la necesitan las reglas) y crea las facciones iniciales una sola vez */
let seeding=false;
onChange(async()=>{
 if(!state.admin||seeding||!L.ready)return;
 const s=season();
 if(s&&state.conf.season!==s){seeding=true;try{await F.setDoc(D('abf','config'),{season:s},{merge:true})}catch(e){console.warn(e)}seeding=false}
});
export async function seedFactions(){const b=F.writeBatch(db);FACCIONES_INICIALES.forEach(({id,...f})=>b.set(D('facciones',id),f));await b.commit()}
