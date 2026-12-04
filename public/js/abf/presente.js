/* ABF: presente. La administración abre el día, cada cuenta se anota y al aplicar cuenta como asistencia (racha, puntos y sorteo). */
import {F,L,db,E,C,D,state,action,banner,onUser,onChange,refresh,toast,fail,btn} from './core.js';

const hoy=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const fecha=()=>/^\d{4}-\d{2}-\d{2}$/.test(state.conf.presente||'')?state.conf.presente:'';
const abierto=()=>state.conf.presenteAbierto===true&&!!fecha();
const marcas={mio:false,lista:[]};

/* la lista del día depende de la fecha que figure en la configuración, así que se vuelve a escuchar cuando cambia */
let clave='',soltar=null;
const cortar=()=>{if(soltar)soltar();soltar=null;clave='';marcas.mio=false;marcas.lista=[]};
onUser(()=>{cortar();return cortar});
onChange(()=>{
 const u=state.me,f=fecha(),k=u&&f?u.uid+'|'+f+'|'+state.admin:'';
 if(k===clave)return;cortar();clave=k;if(!k)return;
 const error=e=>console.warn(e);
 soltar=state.admin
  ?F.onSnapshot(C('presentes',f,'u'),s=>{marcas.lista=s.docs.map(d=>d.id);marcas.mio=marcas.lista.includes(u.uid);refresh()},error)
  :F.onSnapshot(D('presentes',f,'u',u.uid),s=>{marcas.mio=s.exists();refresh()},error);
});

const tieneCarta=()=>state.me&&L.S().players.some(p=>p.uid===state.me.uid);
const caja=(titulo,texto,botones='')=>`<section><div class="pn pad" style="display:flex;gap:14px;align-items:center;justify-content:space-between;flex-wrap:wrap"><div><div class="eye">🙋 Presente</div><h3 class="h3" style="margin:6px 0">${titulo}</h3><p class="mut" style="margin:0">${texto}</p></div><div class="row">${botones}</div></div></section>`;

banner(()=>{
 const f=fecha(),dia=f?L.fmtD(f):'';
 if(state.admin){
  if(!abierto())return caja('Presente cerrado',f?`Último día abierto: ${E(dia)}${marcas.lista.length?' · '+marcas.lista.length+' anotados':''}.`:'Abrilo cuando arranque el stream.',btn('presAbrir','Abrir presente de hoy')+(marcas.lista.length?btn('presAplicar','Cargar '+marcas.lista.length+' asistencias','','ghost'):''));
  return caja(`Abierto · ${E(dia)}`,`${marcas.lista.length} anotado${marcas.lista.length===1?'':'s'}. Al cargar las asistencias suman racha, puntos y chance en el sorteo.`,btn('presAplicar','Cargar asistencias')+btn('presCerrar','Cerrar presente','','ghost'));
 }
 if(!abierto())return'';
 if(!state.me)return caja('El stream está abierto','Entrá con Google para dar el presente.','<button class="btn" data-a="login">Entrar con Google</button>');
 const nota=tieneCarta()?'Cuenta para tu racha y tu chance en el sorteo del 11.':'Ojo: tu cuenta todavía no está vinculada a una carta, así que no suma hasta que la administración la vincule.';
 return marcas.mio?caja('✅ Presente anotado',nota):caja('El stream está abierto',nota,btn('presDar','Dar el presente'));
});

action('presDar',async()=>{await F.setDoc(D('presentes',fecha(),'u',state.me.uid),{at:F.serverTimestamp()});toast('¡Presente!')});
action('presAbrir',async()=>{await F.setDoc(D('abf','config'),{presente:hoy(),presenteAbierto:true},{merge:true});toast('Presente abierto')});
action('presCerrar',async()=>{await F.setDoc(D('abf','config'),{presenteAbierto:false},{merge:true});toast('Presente cerrado')});
action('presAplicar',async()=>{
 const f=fecha();if(!f)return;
 if(!L.ready){toast('Publicá o descartá los cambios pendientes y probá de nuevo');return}
 const s=await F.getDocs(C('presentes',f,'u')),n=L.presentes(s.docs.map(d=>d.id),f);
 if(!n){toast('No hay asistencias nuevas para cargar');return}
 try{if(await L.save())toast(n+' asistencia'+(n===1?'':'s')+' cargada'+(n===1?'':'s'))}catch(e){fail(e)}
});
