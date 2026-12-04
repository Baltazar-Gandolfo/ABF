/* ABF: noticias y mejores goles. La comunidad propone; nada se publica sin que la administración lo apruebe.
   Los videos propios son archivos MP4 que sube la administración; la comunidad solo puede pasar enlaces de YouTube o Twitch. */
import {F,L,db,E,C,D,state,draft,page,action,banner,onUser,listen,paint,toast,input,area,select,btn,head,loginGate,myUser,clearDraft,val} from './core.js';
import {userLink} from './perfil.js';

const R=window.ABFL;
export const POR_SEMANA=3;
const ESTADO={pend:['⏳ En revisión','mut'],ok:['✅ Publicado','up'],no:['✖ No se publicó','dn']};
export const pubs={ok:[],otras:[]};
const todas=()=>{const m=new Map();[...pubs.ok,...pubs.otras].forEach(p=>m.set(p.id,p));return[...m.values()]};
const ms=p=>p.at&&p.at.toMillis?p.at.toMillis():Date.now();
const recientes=l=>[...l].sort((a,b)=>ms(b)-ms(a));

/* las publicaciones traen imágenes: se descargan recién cuando alguien entra a una sección que las muestra */
let escuchando=false;
export function cargarPubs(){if(escuchando)return;escuchando=true;listen(F.query(C('publicaciones'),F.where('st','==','ok')),r=>{pubs.ok=r},true)}
onUser(u=>{pubs.otras=[];return listen(state.admin?C('publicaciones'):F.query(C('publicaciones'),F.where('uid','==',u.uid)),r=>{pubs.otras=r},true)});

const imgOk=s=>/^data:image\/(jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(s||'');
const base=()=>{const b=String(state.conf.videoBase||'');return /^https:\/\/[^\s"'<>]+\/$/.test(b)?b:''};
const jugador=id=>L.S().players.find(p=>p.id===id);
const equipo=id=>(state.teams.find(t=>t.id===id)||{}).name||'';
const goleador=p=>{const j=jugador(p.scorer);return j?`<a class="lk" href="#jugador-${E(j.id)}">${E(j.nick)}</a>`:'<span class="mut">sin identificar</span>'};
const lunes=semana=>{const d=new Date(semana*604800000-248400000);return d.toLocaleDateString('es-AR',{day:'numeric',month:'short'})};

function medios(p){
 const v=R.videoDeEnlace(p.link),mp4=base()&&R.archivoVideoOk(p.video);
 return `${imgOk(p.img)?`<img class="pimg" src="${p.img}" alt="" loading="lazy">`:''}${mp4||v?`<div class="row" style="margin-top:10px">${mp4?btn('verVideo','▶ Ver video',p.id,'sm'):''}${v?`<a class="btn sm ghost" href="${E(R.enlaceDeVideo(v))}" target="_blank" rel="noopener noreferrer">Abrir en ${v.tipo==='youtube'?'YouTube':'Twitch'} ↗</a>`:''}</div>`:''}`;
}
export const tarjeta=p=>`<article class="pn pad pub"><div class="eye">${p.type==='gol'?'⚽ Gol':'📰 Noticia'}</div><h3 class="h3" style="margin:6px 0">${E(p.title)}</h3>
 ${p.type==='gol'?`<div>Lo hizo ${goleador(p)}${p.team&&equipo(p.team)?` · 🛡️ ${E(equipo(p.team))}`:''}${p.match?` <span class="mut">· ${E(p.match)}</span>`:''}</div>`:''}
 ${p.desc?`<p style="margin:8px 0 0">${L.ml(p.desc)}</p>`:''}${medios(p)}<div class="mut" style="margin-top:10px;font-size:13px">Enviado por ${userLink(p.uid)}</div></article>`;

/* el video se carga recién cuando alguien toca "Ver video", en una capa aparte para que no se corte si la página se actualiza */
action('verVideo',id=>{
 const p=todas().find(x=>x.id===id);if(!p||!base()||!R.archivoVideoOk(p.video))return;
 const c=document.createElement('div');c.className='vcapa';c.setAttribute('role','dialog');c.setAttribute('aria-label',p.title);
 const v=document.createElement('video');v.controls=true;v.autoplay=true;v.playsInline=true;v.src=base()+encodeURIComponent(p.video);
 v.addEventListener('error',()=>{v.replaceWith(Object.assign(document.createElement('p'),{textContent:'El video todavía no está disponible.'}))});
 const x=document.createElement('button');x.className='btn';x.textContent='Cerrar';
 const cerrar=()=>{v.pause&&v.pause();c.remove();removeEventListener('hashchange',cerrar)};
 x.onclick=cerrar;c.onclick=e=>{if(e.target===c)cerrar()};addEventListener('hashchange',cerrar);c.append(v,x);document.body.appendChild(c);
});

/* ---------- enviar ---------- */
let foto='';
async function comprimir(file){
 const bm=await createImageBitmap(file);let lado=960,q=.75;
 for(let i=0;i<8;i++){const k=Math.min(1,lado/Math.max(bm.width,bm.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(bm.width*k));c.height=Math.max(1,Math.round(bm.height*k));
  const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,c.width,c.height);x.drawImage(bm,0,0,c.width,c.height);const u=c.toDataURL('image/jpeg',q);if(u.length<=250000)return u;lado=Math.round(lado*.8);q=Math.max(.5,q-.05)}
 throw new Error('imagen demasiado pesada');
}
document.addEventListener('change',async e=>{if(e.target.id!=='pr_foto'||!e.target.files[0])return;try{foto=await comprimir(e.target.files[0]);paint()}catch(x){console.error(x);toast('No se pudo usar esa imagen')}});

const semanaHoy=()=>R.semana(Date.now());
const misDeLaSemana=()=>todas().filter(p=>state.me&&p.uid===state.me.uid&&p.week===semanaHoy()&&new RegExp('_[0-2]$').test(p.id));
const opcJugadores=()=>[['','Elegí quién lo hizo'],...L.S().players.filter(p=>p.pos!=='DT').sort((a,b)=>a.nick.localeCompare(b.nick)).map(p=>[p.id,p.nick])];
const opcEquipos=()=>[['','Sin equipo'],...state.teams.filter(t=>t.st==='ok').map(t=>[t.id,t.name])];
const opcPartidos=actual=>{const l=[...L.S().matches].sort((a,b)=>String(b.date).localeCompare(String(a.date))).slice(0,15).map(m=>`${L.fmtD(m.date)} vs ${m.rival||'el rival'}`.slice(0,80));return[['','No sé / otro'],...[...new Set([actual,...l].filter(Boolean))].map(t=>[t,t])]};

function enviar(){
 if(!state.me)return loginGate('Mandá tu noticia o tu gol');
 if(!myUser())return '<div class="pn pad"><b>Primero creá tu perfil de la comunidad.</b><div style="margin-top:8px"><a class="btn sm" href="#comunidad">Crearlo ahora</a></div></div>';
 const usados=misDeLaSemana().length;
 if(usados>=POR_SEMANA&&!state.admin)return `<div class="pn pad"><b>Ya usaste tus ${POR_SEMANA} envíos de esta semana.</b><p class="mut">El lunes se renuevan.</p></div>`;
 const gol=val('pr_type')==='gol';
 return `<div class="pn pad"><div class="eye">Nuevo envío</div><p class="mut" style="margin:6px 0">Tenés ${POR_SEMANA-usados} de ${POR_SEMANA} envíos esta semana. La administración revisa todo antes de publicarlo.</p><div class="fm">
 ${select('pr_type','Qué querés mandar',[['noticia','📰 Una noticia'],['gol','⚽ Un gol para el gol de la semana']],'noticia','data-live')}
 ${input('pr_title',gol?'Título del gol':'Título','','maxlength="80"')}
 ${gol?select('pr_scorer','Quién hizo el gol',opcJugadores())+select('pr_team','Equipo (opcional)',opcEquipos())+select('pr_match','Partido (opcional)',opcPartidos(val('pr_match'))):''}
 ${area('pr_desc',gol?'Contá la jugada (minuto, cómo fue)':'La noticia','',1000,5)}
 ${input('pr_link',gol?'Enlace al clip (YouTube o Twitch)':'Enlace a video (opcional, YouTube o Twitch)','','maxlength="200" inputmode="url" placeholder="https://"')}
 <div class="fl"><label for="pr_foto">Imagen (opcional)</label><input class="in" id="pr_foto" type="file" accept="image/*">${foto?`<img class="pimg" src="${foto}" alt="Vista previa">${btn('sinFoto','Quitar imagen','','sm ghost')}`:''}</div>
 ${btn('enviarPub','Enviar a revisión')}</div></div>`;
}
action('sinFoto',()=>{foto='';paint()});
action('enviarPub',async()=>{
 const u=myUser();if(!u)return;
 const type=val('pr_type')==='gol'?'gol':'noticia',title=String(val('pr_title')).trim(),desc=String(val('pr_desc')).trim(),crudo=String(val('pr_link')).trim(),v=crudo?R.videoDeEnlace(crudo):null;
 if(title.length<3)return toast('Poné un título');
 if(crudo&&!v)return toast('El enlace tiene que ser de un video de YouTube o un clip de Twitch');
 if(type==='gol'&&!val('pr_scorer'))return toast('Decinos quién hizo el gol');
 if(!desc&&!v)return toast(type==='gol'?'Contá la jugada o pegá el enlace del clip':'Escribí la noticia');
 const semana=semanaHoy(),ocupados=new Set(misDeLaSemana().map(p=>p.id));
 const n=[0,1,2].find(i=>!ocupados.has(`${state.me.uid}_${semana}_${i}`));
 if(n===undefined)return toast('Ya usaste tus envíos de esta semana');
 await F.setDoc(D('publicaciones',`${state.me.uid}_${semana}_${n}`),{type,title:title.slice(0,80),desc:desc.slice(0,1000),img:foto,link:R.enlaceDeVideo(v),video:'',
  scorer:type==='gol'?val('pr_scorer'):'',team:type==='gol'?val('pr_team'):'',match:type==='gol'?val('pr_match'):'',week:semana,uid:state.me.uid,name:u.name,st:'pend',why:'',at:F.serverTimestamp()});
 foto='';clearDraft('pr_');tab='mios';toast('Enviado. Te avisamos acá cuando se revise');paint();
});

/* ---------- mis envíos ---------- */
const mios=()=>{const l=recientes(todas().filter(p=>state.me&&p.uid===state.me.uid));return l.map(p=>`<div class="pn pad"><div class="row" style="justify-content:space-between"><b>${p.type==='gol'?'⚽':'📰'} ${E(p.title)}</b><span class="${ESTADO[p.st]?ESTADO[p.st][1]:'mut'}">${ESTADO[p.st]?ESTADO[p.st][0]:''}</span></div>${p.why?`<p class="mut">Motivo: ${E(p.why)}</p>`:''}${p.st==='pend'?btn('borrarPub','Retirar envío',p.id,'sm ghost'):''}</div>`).join('')||'<div class="empty">Todavía no mandaste nada.</div>'};
action('borrarPub',async(id,el)=>{if(!el.dataset.armed){el.dataset.armed=1;el.textContent='¿Seguro?';return}await F.deleteDoc(D('publicaciones',id));toast('Borrado')});

/* ---------- administración ---------- */
let abierto='';
function ficha(p){
 const k=`ad_${p.id}_`,gol=p.type==='gol';
 return `<div class="fm">${input(k+'title','Título',p.title,'maxlength="80"')}${area(k+'desc','Texto',p.desc,1000,4)}
 ${gol?select(k+'scorer','Goleador',opcJugadores(),p.scorer)+select(k+'team','Equipo',opcEquipos(),p.team)+input(k+'match','Partido',p.match,'maxlength="80"'):''}
 ${input(k+'link','Enlace (YouTube o Twitch)',p.link,'maxlength="200"')}
 ${input(k+'video','Archivo MP4 ya subido (solo el nombre, ej: gol-semana-1.mp4)',p.video,'maxlength="104"')}
 ${imgOk(p.img)?`<img class="pimg" src="${p.img}" alt="">${select(k+'sinimg','Imagen',[['0','Dejarla'],['1','Quitarla']],'0')}`:''}
 ${input(k+'why','Motivo si no se publica (lo ve quien lo mandó)',p.why,'maxlength="200"')}
 <div class="row">${btn('aprobarPub',p.st==='ok'?'Guardar cambios':'Publicar',p.id,'sm')}${btn('rechazarPub',p.st==='ok'?'Despublicar':'No publicar',p.id,'sm ghost')}${btn('borrarPub','Borrar',p.id,'sm red')}</div></div>`;
}
const fila=p=>`<div class="pn pad"><div class="row" style="justify-content:space-between"><div><b>${p.type==='gol'?'⚽':'📰'} ${E(p.title)}</b><div class="mut">${E(p.name)}${R.videoDeEnlace(p.link)?' · con enlace':''}${p.video?' · '+E(p.video):''}</div></div>${btn('abrirPub',abierto===p.id?'Cerrar':'Revisar',p.id,'sm ghost')}</div>${abierto===p.id?`${medios(p)}${ficha(p)}`:''}</div>`;
function adm(){
 const pend=recientes(todas().filter(p=>p.st==='pend')),resto=recientes(todas().filter(p=>p.st!=='pend')).slice(0,30);
 return `<div class="pn pad"><div class="eye">Videos</div><p class="mut" style="margin:6px 0">Dirección de la carpeta donde subís los MP4 (por ejemplo, un depósito de Cloudflare R2). Tiene que empezar con https:// y terminar en /.</p><div class="fm">${input('cf_video','Carpeta de videos',state.conf.videoBase||'','maxlength="200" placeholder="https://"')}${btn('guardarBase','Guardar','','sm')}</div></div>
 <div class="eye">Para revisar · ${pend.length}</div>${pend.map(fila).join('')||'<div class="empty">No hay nada pendiente.</div>'}
 ${resto.length?`<div class="eye">Ya revisados</div>${resto.map(fila).join('')}`:''}`;
}
action('abrirPub',id=>{clearDraft(`ad_${abierto}_`);abierto=abierto===id?'':id;paint()});
action('guardarBase',async()=>{const b=String(draft.cf_video??state.conf.videoBase??'').trim();if(b&&!/^https:\/\/[^\s"'<>]+\/$/.test(b))return toast('Tiene que empezar con https:// y terminar en /');await F.setDoc(D('abf','config'),{videoBase:b},{merge:true});clearDraft('cf_');toast('Guardado')});
async function resolver(id,st){
 const p=todas().find(x=>x.id===id);if(!p)return;const g=(k,v)=>draft[`ad_${id}_${k}`]!==undefined?String(draft[`ad_${id}_${k}`]).trim():(v??'');
 const crudo=g('link',p.link),v=crudo?R.videoDeEnlace(crudo):null,video=g('video',p.video);
 if(crudo&&!v)return toast('Ese enlace no es de YouTube ni un clip de Twitch');
 if(video&&!R.archivoVideoOk(video))return toast('El archivo tiene que ser un .mp4, solo el nombre, sin espacios');
 if(!g('title',p.title))return toast('Falta el título');
 await F.updateDoc(D('publicaciones',id),{st,title:g('title',p.title).slice(0,80),desc:g('desc',p.desc).slice(0,1000),scorer:g('scorer',p.scorer),team:g('team',p.team),match:g('match',p.match).slice(0,80),link:R.enlaceDeVideo(v),video,why:st==='no'?g('why',p.why).slice(0,200):'',...(g('sinimg','0')==='1'?{img:''}:{})});
 clearDraft(`ad_${id}_`);abierto='';toast(st==='ok'?'Publicado':'Marcado como no publicado');
}
action('aprobarPub',id=>resolver(id,'ok'));
action('rechazarPub',id=>resolver(id,'no'));

/* ---------- página ---------- */
let tab='noticias';
action('prTab',id=>{tab=id;paint()});
function goles(){
 const l=pubs.ok.filter(p=>p.type==='gol');if(!l.length)return '<div class="empty">Todavía no hay goles publicados. ¡Mandá el tuyo!</div>';
 const semanas=[...new Set(l.map(p=>p.week))].sort((a,b)=>b-a).slice(0,12);
 return semanas.map(s=>`<div class="eye">Semana del ${E(lunes(s))}</div><div class="grid g2">${recientes(l.filter(p=>p.week===s)).map(tarjeta).join('')}</div>`).join('')+'<p class="mut">El gol de la semana se vota en <a class="lk" href="#votaciones">Premios ABF</a>.</p>';
}
const noticias=()=>{const l=recientes(pubs.ok.filter(p=>p.type==='noticia')).slice(0,30);return l.length?`<div class="grid g2">${l.map(tarjeta).join('')}</div>`:'<div class="empty">Todavía no hay noticias de la comunidad.</div>'};

page('prensa',()=>{
 cargarPubs();
 const pend=state.admin?todas().filter(p=>p.st==='pend').length:0;
 const tabs=[['noticias','📰 Noticias'],['goles','⚽ Mejores goles'],['enviar','➕ Enviar'],...(state.me?[['mios','Mis envíos']]:[]),...(state.admin?[['adm','🛡 Revisar'+(pend?' ('+pend+')':'')]]:[])];
 if(!tabs.some(t=>t[0]===tab))tab='noticias';
 return head('Prensa ABF','Noticias y goles','Lo que cuenta la comunidad, revisado por la administración.')
  +`<div class="chips">${tabs.map(([k,t])=>`<button class="chip ${tab===k?'on':''}" data-abf="prTab" data-id="${k}">${t}</button>`).join('')}</div>`
  +({noticias,goles,enviar,mios,adm}[tab])();
});

/* aportes publicados en el perfil: lo que mandó la persona y los goles que hizo */
(window.ABFX=window.ABFX||[]).push(uid=>{
 cargarPubs();
 const carta=L.S().players.find(p=>p.uid===uid),l=recientes(pubs.ok.filter(p=>p.uid===uid||(carta&&p.type==='gol'&&p.scorer===carta.id))).slice(0,6);
 return l.length?`<div class="pn pad"><div class="eye">En la prensa</div>${l.map(p=>`<div class="tr"><b>${p.type==='gol'?'⚽':'📰'} ${E(p.title)}</b><a class="lk" href="#prensa">Ver</a></div>`).join('')}</div>`:'';
});

banner(()=>{if(!state.admin)return'';const n=pubs.otras.filter(p=>p.st==='pend').length;return n?`<div class="pn pad avisof"><b>🛡 Hay ${n} envío${n===1?'':'s'} para revisar</b> <a class="btn sm" href="#prensa">Ir a prensa</a></div>`:''});
