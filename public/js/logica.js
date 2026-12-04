/* ABF: reglas de puntos, sorteo y votaciones. Funciones puras (sin pantalla ni base), usadas por la página y por las pruebas.
   Los valores se pueden cambiar desde el panel (S.set.planilla / S.set.once) sin tocar este archivo. */
(function(raiz){
'use strict';
/* planilla aprobada: puntos por partido según puesto */
const PLANILLA={
 ARQ:{pj:2,w:2,d:1,g:6,a:3,cs:5,mvp:4,ec:-2},
 DEF:{pj:2,w:2,d:1,g:5,a:3,cs:4,mvp:4,ec:-2},
 MED:{pj:2,w:2,d:1,g:4,a:3,cs:1,mvp:4,ec:-2},
 DEL:{pj:2,w:2,d:1,g:3,a:3,cs:0,mvp:4,ec:-2}};
const NOMBRES={pj:'Jugar',w:'Victoria',d:'Empate',g:'Gol',a:'Asistencia',cs:'Valla invicta',mvp:'MVP',ec:'Gol en contra'};
const tabla=(pos,propia)=>({...(PLANILLA[pos]||PLANILLA.MED),...((propia||{})[pos]||{})});
/* ev: {g,a,cs,mvp,ec}; res: 'w'|'d'|'l' */
function puntosPartido(pos,ev,res,propia){
 if(pos==='DT')return{total:0,detalle:[]};
 const t=tabla(pos,propia),det=[['pj',1]];
 if(res==='w'||res==='d')det.push([res,1]);
 for(const k of ['g','a','cs','mvp','ec'])if(+ev[k]>0)det.push([k,k==='cs'||k==='mvp'?1:+ev[k]]);
 const detalle=det.map(([k,n])=>({k,nombre:NOMBRES[k],n,pts:n*(+t[k]||0)})).filter(x=>x.pts!==0);
 return{total:detalle.reduce((s,x)=>s+x.pts,0),detalle};
}
/* puntos de una fila de estadísticas ya sumada (temporada completa) */
const puntosFila=(pos,r,propia)=>Object.keys(NOMBRES).reduce((s,k)=>s+(+r[k]||0)*(+tabla(pos,propia)[k]||0),0);
/* promedio de los últimos 10 partidos jugados (en orden cronológico); con menos de 3 todavía no hay rendimiento */
function rendimiento(puntos,{ultimos=10,minimo=3}={}){
 if(puntos.length<minimo)return null;const u=puntos.slice(-ultimos);
 return Math.round(u.reduce((a,b)=>a+b,0)/u.length*10)/10;
}
/* valor: base + puntos de cada temporada, con las anteriores pesando cada vez menos */
function valor(porTemporada,{base=.8,porPunto=.1,decay=.6,trofeo=2}={}){
 let v=base;for(const t of porTemporada)v=v*decay+(t.puntos||0)*porPunto+(t.trofeos||0)*trofeo;
 return Math.max(base,Math.round(v*100)/100);
}
/* once ideal por puesto; los que todavía no tienen rendimiento solo completan huecos. jugadores: {id,pos,rend|null,desempate} */
function onceIdeal(jugadores,puestos){
 const orden=[...jugadores].sort((a,b)=>(b.rend==null?-1:b.rend)-(a.rend==null?-1:a.rend)||(b.desempate||0)-(a.desempate||0)),usados=new Set();
 return puestos.map(pos=>{const x=orden.find(j=>j.pos===pos&&!usados.has(j.id));if(!x)return null;usados.add(x.id);return x.id});
}
/* ---------- sorteo ---------- */
const SORTEO={base:20,porStream:5,streams:8,topeProde:30,topeRend:10,cupo:2,partidosNuevo:5};
function pesoSorteo({asistencias=0,prode=0,rend=0},c={}){
 const s={...SORTEO,...c},partes={base:s.base,asistencia:Math.min(asistencias,s.streams)*s.porStream,prode:Math.max(0,Math.min(prode,s.topeProde)),rendimiento:Math.round(Math.max(0,Math.min(rend||0,s.topeRend)))};
 return{total:Math.min(100,partes.base+partes.asistencia+partes.prode+partes.rendimiento),partes};
}
const esNuevo=(j,desde,c={})=>!!desde&&!!j.since&&j.since>=desde&&!j.veterano&&(j.pj||0)<({...SORTEO,...c}).partidosNuevo;
const elegir=(lista,k,peso,azar)=>lista.map(o=>({o,k:Math.pow(azar(),1/Math.max(.002,peso(o)))})).sort((a,b)=>b.k-a.k).slice(0,k).map(x=>x.o);
const CERCANOS={DEF:['MED','DEL'],MED:['DEF','DEL'],DEL:['MED','DEF'],ARQ:['DEF','MED']};
/* anotados: {id,pos,peso,nuevo}; puestos: ['ARQ','DEF',...]. Primero el cupo de nuevos, después el resto; los huecos se completan con cualquiera */
function sortear(anotados,puestos,{cupo=SORTEO.cupo,azar=Math.random}={}){
 const sale=Array(puestos.length).fill(null),usados=new Set(),peso=o=>o.peso;
 const poner=o=>{const i=puestos.findIndex((p,n)=>p===o.pos&&!sale[n]);if(i<0)return false;sale[i]=o.id;usados.add(o.id);return true};
 const hayLugar=o=>puestos.some((p,n)=>p===o.pos&&!sale[n]);
 const libres=f=>anotados.filter(o=>!usados.has(o.id)&&hayLugar(o)&&f(o));
 const deAUno=(n,f)=>{for(let i=0;i<n;i++){const l=libres(f);if(!l.length)break;poner(elegir(l,1,peso,azar)[0])}};
 deAUno(cupo,o=>o.nuevo);
 deAUno(puestos.length,o=>!o.nuevo||!cupo);
 deAUno(puestos.length,()=>true);
 /* si en algún puesto no hay nadie, lo cubre alguien de un puesto parecido */
 sale.forEach((x,i)=>{if(x)return;for(const q of [...(CERCANOS[puestos[i]]||[]),'DEL','MED','DEF','ARQ']){const l=anotados.filter(o=>!usados.has(o.id)&&o.pos===q);if(l.length){const o=elegir(l,1,peso,azar)[0];sale[i]=o.id;usados.add(o.id);break}}});
 return sale;
}
/* ---------- votaciones ---------- */
/* número de semana que arranca los lunes 00:00 de Argentina (las reglas de la base usan la misma cuenta) */
const semana=ms=>Math.floor((ms+248400000)/604800000);
function contarVotos(nominados,votos){
 const t=nominados.map(()=>0);for(const v of votos)if(Number.isInteger(v.n)&&v.n>=0&&v.n<t.length)t[v.n]+=v.w===2?2:1;
 const max=Math.max(0,...t);return{totales:t,ganadores:max?t.map((x,i)=>x===max?i:-1).filter(i=>i>=0):[]};
}
/* solo enlaces de YouTube o Twitch: devuelve el identificador, nunca la dirección escrita por el usuario */
function videoDeEnlace(u){
 let x;try{x=new URL(String(u).trim())}catch(e){return null}
 if(x.protocol!=='https:')return null;const h=x.hostname.replace(/^(www\.|m\.)/,''),p=x.pathname.split('/').filter(Boolean),ok=(s,re)=>re.test(s||'')?s:null;
 if(h==='youtu.be'){const id=ok(p[0],/^[\w-]{11}$/);return id&&{tipo:'youtube',id}}
 if(h==='youtube.com'){const id=ok(p[0]==='shorts'?p[1]:x.searchParams.get('v'),/^[\w-]{11}$/);return id&&{tipo:'youtube',id}}
 if(h==='clips.twitch.tv'){const id=ok(p[0],/^[\w-]{4,100}$/);return id&&{tipo:'twitch',id}}
 if(h==='twitch.tv'&&p[1]==='clip'){const id=ok(p[2],/^[\w-]{4,100}$/);return id&&{tipo:'twitch',id}}
 return null;
}
const enlaceDeVideo=v=>!v?'':v.tipo==='youtube'?'https://www.youtube.com/watch?v='+v.id:'https://clips.twitch.tv/'+v.id;
const archivoVideoOk=f=>/^[\w-][\w.-]{0,100}\.mp4$/i.test(f||'');

const api={PLANILLA,NOMBRES,SORTEO,tabla,puntosPartido,puntosFila,rendimiento,valor,onceIdeal,pesoSorteo,esNuevo,sortear,semana,contarVotos,videoDeEnlace,enlaceDeVideo,archivoVideoOk};
if(typeof module==='object'&&module.exports)module.exports=api;else raiz.ABFL=api;
})(typeof window!=='undefined'?window:globalThis);
