/* ABF: premios semanales y Balón de Oro. La administración arma las categorías, la comunidad propone y vota,
   y los resultados se conocen recién cuando se anuncian. Un voto por cuenta; en el Balón de Oro, Leyenda (Sub T3) vale 2. */
import {F,L,db,E,C,D,state,draft,page,action,banner,onPublic,onUser,onChange,listen,refresh,paint,toast,input,area,select,btn,head,loginGate,clearDraft,val} from './core.js';
import {userLink} from './perfil.js';
import {pubs,cargarPubs} from './prensa.js';

const R=window.ABFL;
export const SEMANALES=[['jugador','Jugador de la semana'],['gol','Gol de la semana'],['arquero','Arquero de la semana'],['revelacion','Revelación de la semana']];
const ESTADOS={nom:'Recibiendo propuestas',vot:'Votación abierta',cerrada:'Cerrada, falta el anuncio',anunciada:'Anunciada'};
let elecciones=[],aporte=null,aportes=[];
const mios={},propias={},recuento={},nominar={};

onPublic(()=>listen(C('elecciones'),r=>{elecciones=r.map(e=>({...e,noms:Array.isArray(e.noms)?e.noms:[]}))},true));
onUser(u=>{aporte=null;aportes=[];Object.keys(mios).forEach(k=>delete mios[k]);Object.keys(propias).forEach(k=>delete propias[k]);Object.keys(recuento).forEach(k=>delete recuento[k]);
 const s=[F.onSnapshot(D('aportes',u.uid),d=>{aporte=d.exists()?d.data():null;refresh()},e=>console.warn(e))];
 if(state.admin)s.push(listen(C('aportes'),r=>{aportes=r},true));
 s.push(()=>{Object.keys(escuchas).forEach(k=>{escuchas[k]();delete escuchas[k]})});
 return s});

/* mi voto y mi propuesta en cada elección en curso */
const escuchas={};
onChange(()=>{
 const u=state.me;if(!u)return;
 elecciones.forEach(e=>{
  const vivo=e.st==='nom'?'propuestas':'votos',k=u.uid+'|'+e.id+'|'+vivo;if(escuchas[k]||e.st==='anunciada')return;
  const destino=vivo==='votos'?mios:propias;
  escuchas[k]=F.onSnapshot(D('elecciones',e.id,vivo,u.uid),d=>{destino[e.id]=d.exists()?d.data():null;refresh()},x=>console.warn(x));
 });
});

const hoy=()=>new Date().toISOString().slice(0,10);
const vigente=a=>!!a&&a.nivel==='t3'&&+a.hasta>Date.now();
const abierta=e=>e.st==='vot'&&(!e.closes||Date.now()<e.closes);
const peso=e=>e.kind==='balon'&&vigente(aporte)?2:1;
const cuando=ms=>new Date(ms).toLocaleString('es-AR',{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
const recientes=l=>[...l].sort((a,b)=>(+b.created||0)-(+a.created||0));
const jugador=id=>L.S().players.find(p=>p.id===id);
const antiguedad=()=>{const dias=+state.conf.minAgeDays||0;if(!dias)return'';const p=state.me&&state.perfiles[state.me.uid],desde=p&&p.since&&p.since.toMillis?p.since.toMillis():0;return desde&&Date.now()-desde>dias*864e5?'':`Para votar hace falta tener perfil ABF desde hace ${dias} día${dias===1?'':'s'}.`};

function nombreNom(n){const j=jugador(n.id),pub=n.pubId&&pubs.ok.find(p=>p.id===n.pubId);return `<b>${j?`<a class="lk" href="#jugador-${E(j.id)}">${E(n.name)}</a>`:E(n.name)}</b>${n.detail?`<div class="mut" style="font-size:13px">${E(n.detail)}</div>`:''}${pub?`<a class="lk" href="#prensa" style="font-size:13px">Ver el gol: ${E(pub.title)}</a>`:''}`}

/* ---------- votar ---------- */
function votacion(e){
 const v=mios[e.id],falta=antiguedad();
 return `<div class="pn pad"><div class="eye">${e.kind==='balon'?'🏆 Balón de Oro':'📅 Premio semanal'}</div><h3 class="h3" style="margin:6px 0">${E(e.title)}</h3>
 <p class="mut" style="margin:0 0 10px">${e.closes?(abierta(e)?'Cierra '+E(cuando(e.closes)):'La votación ya cerró.'):'Abierta hasta que la administración la cierre.'}${state.me&&peso(e)===2?' · ★ Tu voto vale doble.':''}</p>
 ${e.noms.map((n,i)=>`<div class="tr"><div>${nombreNom(n)}</div>${v?(v.n===i?'<span class="up">✅ Tu voto</span>':'<span></span>'):!state.me||!abierta(e)?'<span></span>':n.uid===state.me.uid?'<span class="mut">Sos vos</span>':falta?'<span></span>':btn('votar','Votar',e.id+'|'+i,'sm')}</div>`).join('')}
 ${!state.me?'<div style="margin-top:10px"><button class="btn sm" data-a="login">Entrar con Google para votar</button></div>':v?'<p class="mut" style="margin:10px 0 0">El voto no se puede cambiar. Los resultados se ven cuando se anuncian.</p>':falta?`<p class="dn" style="margin:10px 0 0">${E(falta)}</p>`:''}</div>`;
}
action('votar',async(v,el)=>{
 const [id,i]=v.split('|'),e=elecciones.find(x=>x.id===id);if(!e||!abierta(e))return;
 if(!el.dataset.armed){el.dataset.armed=1;el.textContent='Confirmar voto';return}
 await F.setDoc(D('elecciones',id,'votos',state.me.uid),{n:+i,w:peso(e),at:F.serverTimestamp()});toast('Voto registrado');
});

/* ---------- proponer ---------- */
function propuesta(e){
 const p=propias[e.id];
 return `<div class="pn pad"><div class="eye">${e.kind==='balon'?'🏆 Balón de Oro':'📅 Premio semanal'}</div><h3 class="h3" style="margin:6px 0">${E(e.title)}</h3>
 ${!state.me?'<p class="mut">Entrá con Google para proponer a alguien.</p><button class="btn sm" data-a="login">Entrar con Google</button>':`${p?`<p class="mut">Tu propuesta: <b>${E((jugador(p.playerId)||{}).nick||'?')}</b>. Podés cambiarla mientras se reciban propuestas.</p>`:''}<div class="fm">${select(`pp_${e.id}_j`,'A quién proponés',[['','Elegí'],...L.S().players.filter(x=>x.uid!==state.me.uid).sort((a,b)=>a.nick.localeCompare(b.nick)).map(x=>[x.id,x.nick])],p?p.playerId:'')}${input(`pp_${e.id}_w`,'Por qué (opcional)',p?p.why:'','maxlength="200"')}${btn('proponer',p?'Cambiar propuesta':'Proponer',e.id,'sm')}</div>`}</div>`;
}
action('proponer',async id=>{
 const p=propias[id]||{},j=String(draft[`pp_${id}_j`]??p.playerId??''),why=String(draft[`pp_${id}_w`]??p.why??'').trim().slice(0,200);
 if(!j)return toast('Elegí a quién proponer');
 await F.setDoc(D('elecciones',id,'propuestas',state.me.uid),{playerId:j,why,at:F.serverTimestamp()});clearDraft(`pp_${id}_`);toast('Propuesta enviada');
});

/* ---------- historial ---------- */
function resultado(e){
 const gan=Array.isArray(e.winners)?e.winners:[],tot=Array.isArray(e.totals)?e.totals:[],suma=tot.reduce((a,b)=>a+(+b||0),0);
 return `<div class="pn pad"><div class="eye">${e.kind==='balon'?'🏆 Balón de Oro':'📅 Premio semanal'}${e.date?' · '+E(L.fmtD(e.date)):''}</div><h3 class="h3" style="margin:6px 0">${E(e.title)}</h3>
 ${gan.map(i=>e.noms[i]?`<div class="trof"><b>🥇 ${E(e.noms[i].name)}</b>${e.noms[i].uid?`<a class="lk" href="#u-${E(e.noms[i].uid)}">Ver su perfil y vitrina</a>`:''}</div>`:'').join('')}
 ${e.noms.map((n,i)=>`<div class="br"><span>${E(n.name)}</span><div><i style="width:${suma?Math.round((+tot[i]||0)*100/suma):0}%"></i></div><b>${+tot[i]||0}</b></div>`).join('')}</div>`;
}

/* ---------- administración ---------- */
let editando='';
const leerNoms=e=>nominar[e.id]||(nominar[e.id]=e.noms.map(n=>({...n})));
function candidatos(e){
 if(e.cat==='gol')return [['','Elegí un gol publicado'],...[...pubs.ok].filter(p=>p.type==='gol'&&p.week>=R.semana(Date.now())-2).map(p=>['g:'+p.id,`${(jugador(p.scorer)||{}).nick||'?'} · ${p.title}`])];
 return [['','Elegí un jugador'],...L.S().players.filter(p=>p.pos!=='DT'||e.cat!=='arquero').filter(p=>e.cat!=='arquero'||p.pos==='ARQ').sort((a,b)=>a.nick.localeCompare(b.nick)).map(p=>['j:'+p.id,p.nick])];
}
function adminEl(e){
 const abierto=editando===e.id,noms=abierto?leerNoms(e):e.noms,r=recuento[e.id];
 let cuerpo='';
 if(abierto&&(e.st==='nom'||e.st==='vot'&&!e.noms.length)){
  const prop=r&&r.propuestas;
  cuerpo=`${noms.map((n,i)=>`<div class="tr"><div>${nombreNom(n)}</div>${btn('quitarNom','Quitar',e.id+'|'+i,'sm ghost')}</div>`).join('')||'<p class="mut">Todavía sin nominados.</p>'}
  <div class="fm">${select(`el_${e.id}_c`,'Agregar nominado',candidatos(e))}${input(`el_${e.id}_d`,'Detalle (opcional)','','maxlength="120"')}${btn('agregarNom','Agregar',e.id,'sm ghost')}</div>
  <div class="row" style="margin-top:10px">${btn('verPropuestas','Ver propuestas de la comunidad',e.id,'sm ghost')}</div>
  ${prop?prop.length?prop.map(p=>`<div class="tr"><div><b>${E(p.nick)}</b> <span class="mut">${p.n} propuesta${p.n===1?'':'s'}</span>${p.why.map(w=>`<div class="mut" style="font-size:13px">“${E(w)}”</div>`).join('')}</div>${btn('sumarProp','Nominar',e.id+'|'+p.id,'sm')}</div>`).join(''):'<p class="mut">Nadie propuso todavía.</p>':''}
  <div class="fm" style="margin-top:12px">${input(`el_${e.id}_h`,'Duración de la votación en horas (0 = la cierro a mano)','48','type="number" min="0" max="720"')}<div class="row">${btn('guardarNoms','Guardar nominados',e.id,'sm ghost')}${btn('abrirVoto','Abrir la votación',e.id,'sm')}</div></div>`;
 }else if(abierto){
  cuerpo=`<div class="row">${btn('contar','Ver recuento',e.id,'sm ghost')}${e.st==='vot'?btn('cerrar','Cerrar la votación',e.id,'sm'):''}</div>
  ${r&&r.totales?`<p class="mut">${r.cantidad} cuenta${r.cantidad===1?'':'s'} votaron.</p>${e.noms.map((n,i)=>`<div class="tr"><b>${r.ganadores.includes(i)?'🥇 ':''}${E(n.name)}</b><span>${r.totales[i]}</span></div>`).join('')}
  ${e.st==='cerrada'?(r.ganadores.length?`<div class="row" style="margin-top:10px">${btn('anunciar',r.ganadores.length>1?'Anunciar el empate (premiar a todos)':'Anunciar y entregar el trofeo',e.id,'sm')}${r.ganadores.length>1?r.ganadores.map(i=>btn('anunciar','Desempatar: '+E(e.noms[i].name),e.id+'|'+i,'sm ghost')).join(''):''}</div>`:'<p class="dn">Sin votos todavía: no se puede anunciar.</p>'):''}`:''}`;
 }
 return `<div class="pn pad"><div class="row" style="justify-content:space-between"><div><b>${E(e.title)}</b><div class="mut">${ESTADOS[e.st]||''} · ${e.noms.length} nominado${e.noms.length===1?'':'s'}</div></div><div class="row">${e.st!=='anunciada'?btn('editarEl',abierto?'Cerrar':'Gestionar',e.id,'sm ghost'):''}${btn('borrarEl','Borrar',e.id,'sm red')}</div></div>${cuerpo}</div>`;
}
function adm(){
 return `<div class="pn pad"><div class="eye">Premios semanales</div><p class="mut" style="margin:6px 0 10px">Crea de una vez las categorías de esta semana. Después elegís nominados y abrís la votación.</p>${btn('semana','Crear los premios de esta semana','','sm')}</div>
 <div class="pn pad"><div class="eye">Balón de Oro u otra categoría</div><div class="fm">${select('nv_kind','Tipo',[['balon','Balón de Oro (anual, Leyenda vota doble)'],['semanal','Otra categoría (un voto por cuenta)']],'balon')}${input('nv_title','Nombre','Balón de Oro '+new Date().getFullYear(),'maxlength="80"')}${btn('nuevaEl','Crear','','sm')}</div></div>
 <div class="pn pad"><div class="eye">★ Voto doble · Leyenda (Sub T3)</div><p class="mut" style="margin:6px 0 10px">Vale solo mientras no venza. Se renueva por 35 días.</p>${aportes.filter(vigente).map(a=>`<div class="tr"><div>${userLink(a.id)}<div class="mut" style="font-size:13px">hasta ${E(cuando(a.hasta))}</div></div>${btn('quitarAporte','Quitar',a.id,'sm ghost')}</div>`).join('')||'<p class="mut">Nadie tiene voto doble vigente.</p>'}
 <div class="fm">${select('ap_uid','Cuenta',[['','Elegí'],...Object.values(state.users).sort((a,b)=>String(a.name).localeCompare(String(b.name))).map(u=>[u.id,u.name])])}<div class="row">${btn('darAporte','Dar voto doble','','sm')}${btn('deCartas','Cargar los Leyenda marcados en las cartas','','sm ghost')}</div></div></div>
 <div class="pn pad"><div class="eye">Antigüedad para votar</div><div class="fm">${input('cf_age','Días mínimos con perfil ABF (0 = sin requisito)',state.conf.minAgeDays||0,'type="number" min="0" max="90"')}${btn('guardarAge','Guardar','','sm ghost')}</div></div>
 <div class="eye">Categorías</div>${recientes(elecciones).map(adminEl).join('')||'<div class="empty">Todavía no creaste ninguna.</div>'}`;
}
const nueva=(title,cat,kind)=>({title:title.slice(0,80),cat,kind,st:'nom',closes:0,noms:[],week:R.semana(Date.now()),created:Date.now()});
action('semana',async()=>{
 const s=R.semana(Date.now()),b=F.writeBatch(db);let n=0;
 SEMANALES.forEach(([cat,title])=>{const id=`s${s}_${cat}`;if(elecciones.some(e=>e.id===id))return;b.set(D('elecciones',id),nueva(title,cat,'semanal'));n++});
 if(!n)return toast('Los premios de esta semana ya están creados');await b.commit();toast('Categorías creadas');
});
action('nuevaEl',async()=>{const kind=val('nv_kind')==='semanal'?'semanal':'balon',title=String(draft.nv_title??'Balón de Oro '+new Date().getFullYear()).trim();if(title.length<3)return toast('Poné el nombre');await F.addDoc(C('elecciones'),nueva(title,kind,kind));clearDraft('nv_');toast('Creada')});
action('editarEl',id=>{delete nominar[editando];editando=editando===id?'':id;paint()});
action('borrarEl',async(id,el)=>{if(!el.dataset.armed){el.dataset.armed=1;el.textContent='¿Borrar de verdad?';return}
 for(const s of ['votos','propuestas'])for(const d of (await F.getDocs(C('elecciones',id,s))).docs)await F.deleteDoc(d.ref);
 await F.deleteDoc(D('elecciones',id));toast('Borrada. Los trofeos ya entregados se conservan')});
function sumar(e,nom){const l=leerNoms(e);if(l.length>=20)return toast('Máximo 20 nominados');if(l.some(n=>n.id===nom.id&&n.pubId===nom.pubId))return toast('Ya está nominado');l.push(nom);paint()}
const nomDe=(j,pubId='',detail='')=>({id:j.id,name:j.nick,uid:j.uid||'',pubId,detail:detail.slice(0,120)});
action('agregarNom',id=>{const e=elecciones.find(x=>x.id===id),c=String(val(`el_${id}_c`)),d=String(val(`el_${id}_d`)).trim();if(!c)return toast('Elegí a quién agregar');
 if(c.startsWith('g:')){const p=pubs.ok.find(x=>x.id===c.slice(2)),j=p&&jugador(p.scorer);if(!j)return toast('Ese gol no tiene goleador identificado');sumar(e,nomDe(j,p.id,d||p.title))}
 else{const j=jugador(c.slice(2));if(j)sumar(e,nomDe(j,'',d))}
 clearDraft(`el_${id}_c`);clearDraft(`el_${id}_d`);paint()});
action('quitarNom',v=>{const [id,i]=v.split('|'),e=elecciones.find(x=>x.id===id);leerNoms(e).splice(+i,1);paint()});
action('verPropuestas',async id=>{const m={};(await F.getDocs(C('elecciones',id,'propuestas'))).docs.forEach(d=>{const v=d.data(),j=jugador(v.playerId);if(!j)return;const o=m[j.id]=m[j.id]||{id:j.id,nick:j.nick,n:0,why:[]};o.n++;if(v.why&&o.why.length<5)o.why.push(String(v.why))});
 recuento[id]={propuestas:Object.values(m).sort((a,b)=>b.n-a.n)};paint()});
action('sumarProp',v=>{const [id,pid]=v.split('|'),e=elecciones.find(x=>x.id===id),j=jugador(pid);if(j)sumar(e,nomDe(j))});
action('guardarNoms',async id=>{const e=elecciones.find(x=>x.id===id);await F.updateDoc(D('elecciones',id),{noms:leerNoms(e)});toast('Nominados guardados')});
action('abrirVoto',async id=>{const e=elecciones.find(x=>x.id===id),l=leerNoms(e);if(l.length<2)return toast('Hacen falta al menos 2 nominados');
 const h=Math.max(0,Math.min(720,+(draft[`el_${id}_h`]??48)||0));await F.updateDoc(D('elecciones',id),{noms:l,st:'vot',closes:h?Date.now()+h*36e5:0});delete nominar[id];delete recuento[id];editando='';toast('Votación abierta')});
async function contar(id){const e=elecciones.find(x=>x.id===id),v=(await F.getDocs(C('elecciones',id,'votos'))).docs.map(d=>d.data());return recuento[id]={...R.contarVotos(e.noms,v),cantidad:v.length}}
action('contar',async id=>{await contar(id);paint()});
action('cerrar',async id=>{await F.updateDoc(D('elecciones',id),{st:'cerrada'});await contar(id);toast('Votación cerrada');paint()});
action('anunciar',async v=>{
 const [id,solo]=v.split('|'),e=elecciones.find(x=>x.id===id);if(!e||e.st!=='cerrada')return;
 const r=await contar(id),gan=solo===undefined?r.ganadores:[+solo];if(!gan.length)return toast('No hay votos');
 const b=F.writeBatch(db),fecha=hoy();
 gan.forEach(i=>{const n=e.noms[i];b.set(D('trofeos',`${id}_${i}`),{uid:n.uid||'',playerId:n.id,name:n.name,title:e.title,cat:e.cat,kind:e.kind,date:fecha,electionId:id})});
 b.update(D('elecciones',id),{st:'anunciada',winners:gan,totals:r.totales,date:fecha});await b.commit();editando='';toast('¡Anunciado! El trofeo ya está en su perfil');
});
action('darAporte',async()=>{const u=val('ap_uid');if(!u)return toast('Elegí la cuenta');await F.setDoc(D('aportes',u),{nivel:'t3',hasta:Date.now()+35*864e5,at:F.serverTimestamp()});clearDraft('ap_');toast('Voto doble activado')});
action('quitarAporte',async id=>{await F.deleteDoc(D('aportes',id));toast('Quitado')});
action('deCartas',async()=>{const l=L.S().players.filter(p=>p.sup==='t3'&&p.uid&&/^[\w-]{1,128}$/.test(p.uid));if(!l.length)return toast('No hay cartas Leyenda vinculadas a cuentas');
 const b=F.writeBatch(db);l.forEach(p=>b.set(D('aportes',p.uid),{nivel:'t3',hasta:Date.now()+35*864e5,at:F.serverTimestamp()}));await b.commit();toast(l.length+' cuenta'+(l.length===1?'':'s')+' con voto doble')});
action('guardarAge',async()=>{const d=Math.max(0,Math.min(90,Math.round(+(draft.cf_age??state.conf.minAgeDays)||0)));await F.setDoc(D('abf','config'),{minAgeDays:d},{merge:true});clearDraft('cf_age');toast('Guardado')});

/* ---------- página ---------- */
let tab='votar';
action('vtTab',id=>{tab=id;paint()});
const rejilla=(l,fn,vacio)=>l.length?`<div class="grid g2">${l.map(fn).join('')}</div>`:`<div class="empty">${vacio}</div>`;
function votarTab(){
 const v=recientes(elecciones.filter(e=>e.st==='vot')),n=recientes(elecciones.filter(e=>e.st==='nom')),c=elecciones.filter(e=>e.st==='cerrada');
 return rejilla(v,votacion,'No hay votaciones abiertas ahora. Los premios semanales se votan los domingos.')
  +(n.length?`<div class="eye">Recibiendo propuestas</div>${rejilla(n,propuesta,'')}`:'')
  +(c.length?`<div class="pn pad"><div class="eye">Por anunciarse</div>${c.map(e=>`<div class="tr"><b>${E(e.title)}</b><span class="mut">Resultado en camino</span></div>`).join('')}</div>`:'');
}
const anunciadas=k=>recientes(elecciones.filter(e=>e.st==='anunciada'&&(k==='balon'?e.kind==='balon':e.kind!=='balon'))).slice(0,24);
page('votaciones',()=>{
 cargarPubs();
 const tabs=[['votar','🗳️ Votar'],['historial','📅 Ganadores'],['balon','🏆 Balón de Oro'],...(state.admin?[['adm','🛡 Administrar']]:[])];
 if(!tabs.some(t=>t[0]===tab))tab='votar';
 return head('Premios ABF','Votaciones y premios','Un voto por cuenta. En el Balón de Oro, el voto de Leyenda (Sub T3) vale doble.')
  +`<div class="chips">${tabs.map(([k,t])=>`<button class="chip ${tab===k?'on':''}" data-abf="vtTab" data-id="${k}">${t}</button>`).join('')}</div>`
  +({votar:votarTab,historial:()=>rejilla(anunciadas('semanal'),resultado,'Todavía no se anunció ningún premio.'),balon:()=>rejilla(anunciadas('balon'),resultado,'El primer Balón de Oro de la ABF todavía no se entregó.'),adm})[tab]()
  +'<p class="mut">Las copas y premios anteriores siguen en <a class="lk" href="#premios">Premios de la liga</a> y en la <a class="lk" href="#vitrina">Vitrina</a>.</p>';
});

banner(()=>{if(!state.me)return'';const l=elecciones.filter(e=>abierta(e)&&mios[e.id]===null);return l.length?`<div class="pn pad avisof"><b>🗳️ Te falta votar ${l.length} premio${l.length===1?'':'s'}</b> <a class="btn sm" href="#votaciones">Votar ahora</a></div>`:''});
