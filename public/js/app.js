(()=>{
'use strict';
const D=document,$=(s,r=D)=>r.querySelector(s),$$=(s,r=D)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ml=s=>esc(s).replace(/\n/g,'<br>');
const uid=()=>Math.random().toString(36).slice(2,9);
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const ls={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}},del:k=>{try{localStorage.removeItem(k)}catch(e){}}};

/* ---------- estado ---------- */
const DEF={humor:'El chat juró que el VAR estaba dormido\nAlguien metió un gol en contra y lo festejó igual\nEl que prometió “ahora sí me concentro” volvió a perder',name:'Liga El Bachero',tag:'La historia de nuestra comunidad, partido a partido.',cur:'€',unit:'M',close:'',
 cta:'¿Todavía no estás en la liga? Pedí tu ficha en el chat y entrás a la historia.',
 labels:{inicio:'Inicio',sorteo:'Sorteo del 11',envivo:'Torneo en vivo',chat:'Estadísticas',inscripcion:'Inscripción',calendario:'Calendario',diario:'Diario de Jorge',jugadores:'Jugadores',goleadores:'Goleadores',mercado:'Mercado',vitrina:'Vitrina',premios:'Premios',noticias:'Noticias',apoyar:'Apoyá al club',comunidad:'Comunidad',tutoriales:'Tutoriales',prode:'Prode',ligas:'Divisiones B1·B2·B3',equipos:'Equipos y clanes',facciones:'Facciones',torneos:'Copas y torneos',directo:'En vivo',galardones:'Galardones de la Red',perfil:'Mi ABF',prensa:'Noticias y goles',votaciones:'Premios ABF'},
 bg:{mode:'live',c1:'#0a1230',c2:'#14305f',img:'',dim:55},acc:'#ffd60a',
 val:{base:0.8,pp:0.1,t:2,decay:0.6},card:{g:0.35,a:0.3,mvp:0.8,pj:0.04,cs:0.4,t:1.5,cap:30},rend:{bench:5}};
let S=JSON.parse($('#data').textContent);
const fix=()=>{const s=S.set||{};S.set={...DEF,...s,labels:{...DEF.labels,...s.labels},bg:{...DEF.bg,...s.bg},val:{...DEF.val,...s.val},card:{...DEF.card,...s.card},rend:Object.fromEntries(Object.keys(DEF.rend).map(k=>[k,typeof DEF.rend[k]==='object'?{...DEF.rend[k],...(s.rend||{})[k]}:((s.rend||{})[k]??DEF.rend[k])]))};
 ['games','clubs','comps','seasons','players','stats','trophies','transfers','news','chapters','signups','perks','goals','awards','sections','cal','draws','matches'].forEach(k=>S[k]=S[k]||[]);S.meta=S.meta||{updated:0,example:false}};
fix();
let CAN=false,ART=null,ASSETS=null,DL=null,editing=false,dirty=false,ME=null,FB=null,REMOTE={},LASTSIG="",LOADED=false,seeding=false;
const UI={game:'all',comp:'all',metric:'g',scope:'all',q:'',pos:'all',sort:'ovr',cat:'all',pid:'all',ina:30};
const ROUTES=['inicio','comunidad','inscripcion','calendario','diario','jugadores','sorteo','envivo','chat','goleadores','mercado','vitrina','premios','noticias','apoyar','tutoriales','prode','ligas','equipos','facciones','torneos','directo','galardones','perfil','prensa','votaciones'];
const POS=[['ARQ','Arquero'],['DEF','Defensor'],['MED','Mediocampista'],['DEL','Delantero'],['DT','Director técnico']];
const SHAPES=[['copa','Copa'],['copon','Copa grande con estrella'],['medalla','Medalla'],['escudo','Escudo']];
const TONES=[['oro','Oro'],['plata','Plata'],['bronce','Bronce']];
const CATS=[['fichaje','Fichaje'],['rumor','Rumor'],['resultado','Resultado'],['record','Récord'],['polemica','Polémica'],['historia','Historia']];
const catN=c=>(CATS.find(x=>x[0]===c)||['', 'Noticia'])[1];
const by=(l,id)=>S[l].find(x=>x.id===id);
const cl=id=>by('clubs',id)||{id:'',name:'Libre',c1:'#44507a',c2:'#2a3358'};
const seasonName=id=>{const s=by('seasons',id);return s?s.name+(s.theme?' - '+s.theme:''):''};
const gameOf=sid=>{const s=by('seasons',sid);return s?by('games',s.gameId):null};
const sg=seasonName;
const img=id=>id?(id.startsWith('data:')?id:'/_blob/'+id):'';
const fmtD=d=>{if(!d)return '';const x=new Date(d+'T12:00:00');return isNaN(x)?'':x.toLocaleDateString('es-AR',{day:'numeric',month:'short',year:'numeric'})};
const n0=n=>(+n||0).toLocaleString('es-AR',{maximumFractionDigits:0});
const money=v=>S.set.cur+(v<10?(+v).toLocaleString('es-AR',{minimumFractionDigits:1,maximumFractionDigits:1}):Math.round(v).toLocaleString('es-AR'))+(S.set.unit?' '+S.set.unit:'');
const feeTxt=f=>f>0?money(+f):'Libre';
const lum=h=>{const m=/^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(h||'');if(!m)return 0;return (.299*parseInt(m[1],16)+.587*parseInt(m[2],16)+.114*parseInt(m[3],16))/255};
const txtOn=h=>lum(h)>.6?'#10142a':'#fff';
const lbl=k=>S.set.labels[k]||k;
const commBanner=()=>`<section><div class="pn pad" style="display:flex;gap:14px;align-items:center;justify-content:space-between;flex-wrap:wrap"><div><div class="eye">💬 ${esc(lbl('comunidad'))}</div><h3 class="h3" style="margin:6px 0">Charlá, opiná y votá con toda la liga</h3><p class="mut" style="margin:0">Chat en vivo, hilos del sorteo del 11 y de cada partido, votaciones, insignias, rangos y avisos cuando te responden.</p></div><a class="btn" href="#comunidad">Entrar a la comunidad</a></div></section>`;

/* ---------- cartas: media por atributos ---------- */
const AK=['vel','tir','pas','reg','def','fis'],LBL={vel:'VEL',tir:'TIR',pas:'PAS',reg:'REG',def:'DEF',fis:'FIS'},LBLGK={vel:'VEL',tir:'SAQ',pas:'MAN',reg:'REF',def:'POS',fis:'FIS'};
const albl=pos=>pos==='ARQ'?LBLGK:pos==='DT'?LBLDT:LBL;
const POSW={DEL:{vel:.2,tir:.3,pas:.1,reg:.25,def:.03,fis:.12},MED:{vel:.1,tir:.12,pas:.3,reg:.25,def:.1,fis:.13},DEF:{vel:.12,tir:.03,pas:.1,reg:.08,def:.4,fis:.27},ARQ:{vel:.05,tir:.1,pas:.25,reg:.3,def:.2,fis:.1},DT:{vel:.2,tir:.15,pas:.2,reg:.2,def:.15,fis:.1}};
const LBLDT={vel:'TÁC',tir:'ATQ',pas:'MOT',reg:'CAR',def:'DEF',fis:'EXP'};
function cardOf(p,t){const C=S.set.card,cap=+C.cap||30,W=POSW[p.pos]||POSW.MED,m=x=>Math.min(cap,x);
 const bo={vel:(t.mvp*C.mvp+t.pj*C.pj)*.5,tir:t.g*C.g,pas:t.a*C.a,reg:(t.g+t.a)*C.g*.35+t.mvp*C.mvp*.5,def:t.cs*C.cs,fis:t.pj*C.pj+t.t*C.t+(t.st||0)*.4};
 const at={},bn={};let ov=0;AK.forEach(k=>{const b=+p['b_'+k]||50;bn[k]=m(bo[k]);{const hi=Math.max(b,73),raw=b+bn[k];at[k]=Math.min(99,Math.round(raw>hi?hi+(raw-hi)*(+C.k||.7):raw));bn[k]=Math.max(0,at[k]-b)}ov+=at[k]*W[k]});return{at,bn,ovr:Math.round(ov)}}
function cardCalc(o,order){const acc={g:0,a:0,pj:0,mvp:0,cs:0,t:0},hist=[];
 order.forEach(sid=>{const rows=S.stats.filter(r=>r.playerId===o.p.id&&r.seasonId===sid);if(!rows.length)return;
  rows.forEach(r=>{acc.g+=+r.g||0;acc.a+=+r.a||0;acc.pj+=+r.pj||0;acc.mvp+=+r.mvp||0;acc.cs+=+r.cs||0});
  acc.t+=S.trophies.filter(t=>t.seasonId===sid&&rows.some(r=>r.clubId===t.clubId)).length;hist.push({sid,v:cardOf(o.p,acc).ovr})});
 const c=cardOf(o.p,{g:o.g,a:o.a,pj:o.pj,mvp:o.mvp,cs:o.cs,t:o.trophies.length,st:o.streak});
 o.attr=c.at;o.abon=c.bn;o.ovr=c.ovr;o.ovrHist=hist;o.odelta=hist.length>1?hist[hist.length-1].v-hist[hist.length-2].v:null}
const FOOT=[['','—'],['Derecha','Derecha'],['Izquierda','Izquierda'],['Ambidiestro','Ambidiestro']],EMO=['⚽','🦁','🐺','🦅','🐉','🔥','⚡','👑','🎯','🧤','🛡️','🚀','😎','🤠','👹','🥷'];
const bioLine=p=>{const a=[p.country,p.alt?p.alt+' cm':'',p.foot?'Pierna '+p.foot.toLowerCase():''].filter(Boolean);return a.length?`<div class="cn" style="font-size:12px;opacity:.85">${esc(a.join(' · '))}</div>`:''};
const perfilPanel=o=>{const p=o.p,it=[['Personaje',p.real],['Altura',p.alt?p.alt+' cm':''],['Pierna hábil',p.foot],['Origen',p.country],['Edad',p.age?p.age+' años':''],['Posición',(POS.find(x=>x[0]===p.pos)||['',''])[1]],['Estilo',p.style]].filter(x=>x[1]);
 return `<div class="pn pad"><div class="eye" style="margin-bottom:8px">${p.pos==='DT'?'Dossier del DT':'Dossier del personaje'}</div><div class="grid g2">${it.map(([l,v])=>`<div><div class="mut" style="font:700 12px var(--disp);letter-spacing:.1em;text-transform:uppercase">${l}</div><b style="font-size:17px">${esc(v)}</b></div>`).join('')}</div></div>`};
const pastePanel=()=>`<div class="pn pad" style="margin-bottom:16px"><div class="eye">Solo vos</div><h3 class="h3">Cargar inscripción desde el chat</h3><div class="fl" style="margin:8px 0"><textarea id="pst" rows="2" placeholder="Pegá acá el comando que mandó el viewer"></textarea></div><button class="btn sm" data-a="paste">Cargar</button></div>`;
const abHTML=o=>`<div class="ab">${AK.map(k=>`<div><b>${o.attr[k]}</b><span>${albl(o.p.pos)[k]}</span></div>`).join('')}</div>`;
const attrPanel=o=>`<div class="pn pad"><div class="row" style="justify-content:space-between"><div><div class="eye">Media de la carta</div><div class="fee" style="font-size:44px">${o.ovr}</div></div>${o.odelta==null?'<span class="dl mut">NUEVO</span>':`<span class="dl ${o.odelta>=0?'up':'dn'}">${o.odelta>=0?'▲ +':'▼ '}${o.odelta}</span>`}</div>${AK.map(k=>`<div style="margin-top:10px"><div class="row" style="justify-content:space-between"><b class="h3" style="font-size:18px">${albl(o.p.pos)[k]}</b><span>${o.attr[k]}${o.abon[k]>=.5?` <small class="up">+${Math.round(o.abon[k])}</small>`:''}</span></div><div class="bar" style="width:100%;margin:4px 0 0"><i style="width:${o.attr[k]}%"></i></div></div>`).join('')}<div class="mut" style="margin-top:10px">Cada gol, asistencia, partido, MVP, valla invicta y copa suma a la media.</div>${spark(o.ovrHist)}</div>`;

/* ---------- aportes, skins, anti-duplicados ---------- */
const SUP=[['','Sin aporte'],['bits','Hincha (bits)'],['t1','Titular (Sub T1)'],['t3','Leyenda (Sub T3)'],['don','Mecenas (donación)']];
const SUPT={bits:'HINCHA',t1:'TITULAR',t3:'★ LEYENDA',don:'♛ MECENAS'};
const SKO=[['','Clásica'],['fuego','Llamas'],['neon','Neón'],['hielo','Hielo'],['glitch','Glitch'],['oro','Oro líquido']],SKC={fuego:500,neon:300,hielo:300,glitch:800,oro:1500};
const nk=x=>String(x||'').toLowerCase().replace(/[^a-z0-9ñ]/g,'');
const dupNick=(n,id)=>{const me=by('signups',id)||{};return !!nk(n)&&(S.players.some(p=>p.id!==id&&p.id!==me.pid&&nk(p.nick)===nk(n))||S.signups.some(x=>x.id!==id&&x.pid!==id&&nk(x.nick)===nk(n)))};
const cardExtra=o=>`${o.streak>=2||o.risk?`<span class="fr ${o.risk?'risk':''}">🔥${o.streak}${o.risk?' ⚠':''}</span>`:''}<span class="rl ${o.line}">${o.line.toUpperCase()}</span><i class="wm">${esc((o.p.nick||'').slice(0,3).toUpperCase())}</i>${o.p.sup?`<span class="rb">${SUPT[o.p.sup]||'APOYO'}${o.sn?' · Nº'+String(o.sn).padStart(2,'0'):''}</span>`:''}`;
const cardCls=o=>(o.p.pos==='DT'?' dtc':'')+(o.p.sup?' sup sup-'+o.p.sup:'')+(o.p.skin?' sk-'+o.p.skin:'')+(o.streak>=15?' hot hot2':o.streak>=7?' hot':'');
const skinPanel=o=>{const p=o.p,pts=+p.pts||0,ed=CAN&&editing;return `<div class="pn pad"><div class="row" style="justify-content:space-between"><div><div class="eye">Puntos del chat</div><div class="fee" style="font-size:40px">${n0(pts)}</div></div>${ed?`<div class="row"><button class="btn sm" data-a="pts" data-i="${p.id}" data-n="10">+10</button><button class="btn sm" data-a="pts" data-i="${p.id}" data-n="50">+50</button><button class="btn sm ghost" data-a="here" data-i="${p.id}">Presente hoy</button></div>`:''}</div><div class="mut" style="margin:6px 0 10px">Canjear una skin cambia el look de la carta. No sube la media.</div><div class="chips">${SKO.slice(1).map(([k,t])=>`<button class="chip ${p.skin===k?'on':''}" ${ed?`data-a="redeem" data-i="${p.id}" data-k="${k}"`:'disabled'}>${t} · ${SKC[k]}</button>`).join('')}${p.skin&&ed?`<button class="chip" data-a="redeem" data-i="${p.id}" data-k="">Quitar skin</button>`:''}</div></div>`};
const rachaPanel=o=>{const nx=[3,7,15,30].find(x=>x>o.streak);return `<div class="pn pad ${o.risk?'riskp':''}"><div class="row" style="justify-content:space-between"><div><div class="eye">Racha en stream</div><div class="fee" style="font-size:44px">🔥 ${o.streak}</div></div><div style="text-align:right"><div class="eye">Mejor racha</div><div class="h3">${o.best}</div></div></div>${o.risk?`<div class="dn" style="font:700 17px var(--disp);margin:8px 0">⚠ Entrá al stream hoy o perdés tu racha de ${o.streak}.</div>`:''}${nx?`<div class="mut" style="margin-top:8px">Te faltan ${nx-o.streak} stream${nx-o.streak>1?'s':''} para ${RT[nx]}</div><div class="rel" style="max-width:none;height:10px"><i style="width:${Math.round(o.streak/nx*100)}%"></i></div>`:'<div class="up" style="margin-top:8px">Racha máxima desbloqueada. 👑</div>'}<div class="mut" style="margin-top:8px">Cada stream seguido suma puntos y mejora el físico de tu carta.</div></div>`};
const statsPanel=o=>statsBase(o)+puntosPanel(o);
const statsBase=o=>{const R=Object.values(P).sort((a,b)=>b.rend-a.rend),i=R.indexOf(o),up=R[i-1],dn=R[i+1],pj=o.pj||0,f=x=>pj?(x/pj).toFixed(2).replace('.',','):'-',kp=(b,l)=>`<div class="kpi"><b>${b}</b><span>${l}</span></div>`;
 return `<div class="pn pad"><div class="eye" style="margin-bottom:8px">Estadísticas personales</div><div class="grid g3">${kp(pj,'Partidos')}${kp(f(o.g),'Goles/PJ')}${kp(f(o.a),'Asist./PJ')}${kp(o.g+o.a,'G + A')}${kp(o.ndays?Math.round(o.pres/o.ndays*100)+'%':'-','En stream')}${kp(rendTxt(o),'Rendimiento')}</div><div style="margin-top:10px">${up?`<div class="mut">A <b class="up">${(up.rend-o.rend).toFixed(1)}</b> pts de ${esc(up.p.nick)}, el de arriba.</div>`:'<div class="up">Sos el Nº 1 en rendimiento.</div>'}${dn?`<div class="mut">${esc(dn.p.nick)} te viene pisando a <b class="dn">${(o.rend-dn.rend).toFixed(1)}</b> pts.</div>`:''}</div></div>`};
const POSJ=['ARQ','DEF','MED','DEL'];
const planillaTabla=()=>`<div style="overflow:auto"><table class="plt"><thead><tr><th>Acción</th>${POSJ.map(p=>`<th>${p}</th>`).join('')}</tr></thead><tbody>${Object.entries(ABFL.NOMBRES).map(([k,n])=>`<tr><td>${n}</td>${POSJ.map(p=>{const v=ABFL.tabla(p,planilla())[k];return `<td>${v>0?'+':''}${v}</td>`}).join('')}</tr>`).join('')}</tbody></table></div>`;
const pesoTxt=o=>{const q=pesoDe(o).partes;return `${q.base} base · ${q.asistencia} asistencia · ${q.prode} prode · ${q.rendimiento} rendimiento`};
function puntosPanel(o){if(o.p.pos==='DT')return '';const u=[...o.log].slice(-10).reverse();
 return `<div class="pn pad"><div class="eye">¿De dónde salen los puntos?</div><p class="mut" style="margin:6px 0 10px">El rendimiento es el promedio de los últimos 10 partidos. Hace falta jugar al menos 3.</p>${u.map(x=>`<div class="tr"><div><b>${esc(fmtD(x.m.date))} · ${x.m.gf}-${x.m.ga} ${esc(x.m.rival||'')}</b><div class="mut" style="font-size:13px">${x.detalle.map(d=>`${esc(d.nombre)}${d.n>1?' ×'+d.n:''} ${d.pts>0?'+':''}${d.pts}`).join(' · ')}</div></div><b class="fee" style="font-size:24px">${x.total}</b></div>`).join('')||'<div class="mut">Todavía no hay partidos cargados.</div>'}
 <div class="mut" style="margin-top:10px">🎲 Peso en el sorteo del 11: <b>${pesoDe(o).total}/100</b> (${pesoTxt(o)})${esNue(o)?' · <b class="up">entra en el cupo de nuevos</b>':''}</div>
 <details style="margin-top:10px"><summary>Ver la planilla de puntos</summary>${planillaTabla()}</details></div>`}
function racha(){const L=Object.values(P).filter(o=>o.streak>0).sort((a,b)=>b.streak-a.streak),rk=L.filter(o=>o.risk);if(!L.length)return '';
 return `<section class="pn pad" style="margin:18px 0"><div class="eye">Rachas en stream</div><h2 class="h2">Los más constantes</h2>${rk.length?`<div class="dn" style="font:700 18px var(--disp);margin:8px 0">⚠ Se les apaga la racha hoy: ${rk.map(o=>esc(o.p.nick)+' 🔥'+o.streak).join(' · ')}</div>`:''}${L.slice(0,5).map((o,i)=>`<div class="tr"><div class="row"><span class="fee" style="color:var(--mut);width:30px">${i+1}</span>${pLink(o.p.id)}</div><span class="dl up" style="font-size:20px">🔥 ${o.streak}</span></div>`).join('')}</section>`}
const drawPool=()=>{const out=[],w=p=>p.sup==='t3'||p.sup==='don'?3:p.sup?2:1;S.players.forEach(p=>{if(p.last&&dI(today(),p.last)<=14)for(let i=0;i<w(p);i++)out.push(p.nick)});S.signups.forEach(x=>{if(!x.pid&&['Confirmado','Titular','Suplente'].includes(x.st))out.push(x.nick)});return out};
const inactL=()=>S.players.filter(p=>{const l=p.last||p.since;return l&&dI(today(),l)>=UI.ina});
function convo(){const cs=curSeason(),mine=x=>!x.seasonId||!cs||x.seasonId===cs.id,all=S.signups.filter(mine),n=all.filter(x=>['Confirmado','Titular','Suplente'].includes(x.st)).length,cp=cs&&+cs.cupos||0,li=st=>{const l=all.filter(x=>x.st===st);return l.length?l.map(x=>`<div class="tr"><b>${esc(x.nick)}</b><span class="mut">${esc(x.pname||'sin asignar')}</span></div>`).join(''):'<div class="mut">Todavía nadie.</div>'};
 return `<div class="pn pad" style="margin-bottom:16px"><div class="row" style="justify-content:space-between"><div><div class="eye">Convocatoria${cs?' · '+esc(sg(cs.id)):''}</div><h3 class="h3" style="font-size:28px">Quién juega hoy</h3></div>${cp?`<span class="fee">${n}/${cp} cupos</span>`:''}</div>${cp?`<div class="rel" style="max-width:none;height:10px;margin:8px 0"><i style="width:${Math.min(100,Math.round(n/cp*100))}%"></i></div><div class="${n>=cp?'dn':'mut'}">${n>=cp?'Cupos llenos: quien llegue queda de suplente.':'Quedan '+(cp-n)+' cupos.'}</div>`:''}<div class="grid g2" style="margin-top:12px"><div><div class="eye">Titulares</div>${li('Titular')}</div><div><div class="eye">Suplentes</div>${li('Suplente')}</div></div></div>`}
function drawsHTML(){const d=[...S.draws].reverse().slice(0,5);return d.length?`<div class="pn pad" style="margin-bottom:18px"><div class="eye">Últimos ganadores de sorteos</div>${d.map(x=>`<div class="tr"><b class="h3">🏆 ${esc(x.name)}</b><span class="mut">${esc(x.prize||'Sorteo')} · ${esc(fmtD(x.date))}</span></div>`).join('')}</div>`:''}

/* ---------- plantilla por rendimiento ---------- */
/* Marca presentes y paga puntos. Primero anota a todos y recién después recalcula: calc() también escribe asistencias
   a partir de los partidos, y si se pagara de a uno solo cobraría el primero. */
function markAll(list,T=today()){const nuevos=[...new Set(list)].filter(p=>p&&!(p.att||[]).includes(T));if(!nuevos.length)return[];S.set.days=S.set.days||[];if(!S.set.days.includes(T))S.set.days.push(T);nuevos.forEach(p=>{(p.att=p.att||[]).push(T);if(!p.last||p.last<T)p.last=T});calc();return nuevos.map(p=>{const n=P[p.id]?P[p.id].streak:1,g=10+Math.min(n,10)*5;p.pts=(+p.pts||0)+g;return[g,n]})}
const mark=p=>markAll([p])[0]||null;
const RT={3:'🔥 En llamas',7:'🔥🔥 Imparable',15:'🔥🔥🔥 Inquebrantable',30:'👑 Leyenda viva'};
function lineupCalc(){const W=S.set.rend,cs=curSeason(),all=Object.values(P);
 const T=today(),D=[...new Set([...(S.set.days||[]),...S.players.flatMap(p=>p.att||[])])].sort();
 all.forEach(o=>{const at=new Set(o.p.att||[]);let i=D.length-1,n=0,risk=false,best=0,run=0;if(D[i]===T&&!at.has(T)){risk=true;i--}while(i>=0&&at.has(D[i])){n++;i--}
  D.forEach(d=>{if(at.has(d)){run++;best=Math.max(best,run)}else run=0});o.streak=n;o.risk=risk&&n>0;o.best=Math.max(best,n);o.pres=at.size;o.ndays=D.length});
 all.forEach(o=>{const cur={g:0,a:0,cs:0,mvp:0,pj:0};
  S.stats.forEach(r=>{if(r.playerId===o.p.id&&cs&&r.seasonId===cs.id){cur.g+=+r.g||0;cur.a+=+r.a||0;cur.cs+=+r.cs||0;cur.mvp+=+r.mvp||0;cur.pj+=+r.pj||0}});
  o.cur=cur;o.line='Reserva'});
 const N=+(cs&&cs.cupos)||11,B=+W.bench||0,pin=all.filter(o=>o.p.lineup),act=o=>!o.p.last||dI(today(),o.p.last)<=14,
  auto=all.filter(o=>!o.p.lineup&&act(o)&&o.p.pos!=='DT').sort(porRend);
 pin.forEach(o=>o.line=o.p.lineup);let t=pin.filter(o=>o.line==='Titular').length,b=pin.filter(o=>o.line==='Suplente').length;
 /* once ideal: primero se respetan los puestos de la formación elegida; lo que sobre se completa por rendimiento */
 const f=(S.set.once||{}).form,puestos=typesOf(SQF[f]?f:'4-4-2');pin.filter(o=>o.line==='Titular').forEach(o=>{const i=puestos.indexOf(o.p.pos);if(i>=0)puestos.splice(i,1)});
 ABFL.onceIdeal(auto.map(o=>({id:o.p.id,pos:o.p.pos,rend:o.rendimiento,desempate:o.value})),puestos).forEach(id=>{if(id&&t<N){P[id].line='Titular';t++}});
 auto.filter(o=>o.line==='Reserva').forEach(o=>{if(t<N){o.line='Titular';t++}else if(b<B){o.line='Suplente';b++}});all.forEach(o=>{if(o.p.pos==='DT')o.line='DT'})}
const porRend=(a,b)=>(b.rendimiento??-1)-(a.rendimiento??-1)||b.value-a.value;
const rendTxt=o=>o.rendimiento==null?'—':o.rendimiento;
function convo2(){const cs=curSeason(),all=Object.values(P),N=+(cs&&cs.cupos)||11,L=k=>all.filter(o=>o.line===k).sort(porRend),pn=o=>o.p.pname||(S.signups.find(x=>x.pid===o.p.id)||{}).pname||'';
 const row=o=>`<div class="tr"><div class="row">${pLink(o.p.id,30)}<span class="tag">${esc(o.p.pos||'')}</span></div><div style="text-align:right"><b class="up">${rendTxt(o)}</b> rend.<div class="mut" style="font-size:13px">${esc(pn(o))}${pn(o)?' · ':''}${o.cur.g}G ${o.cur.a}A${o.p.pos==='ARQ'||o.p.pos==='DEF'?' '+o.cur.cs+'V':''}</div></div></div>`,T=L('Titular'),Su=L('Suplente'),Re=L('Reserva'),dts=L('DT');
 const col=(t,l,c)=>`<div><div class="eye" style="color:${c}">${t} · ${l.length}</div>${l.map(row).join('')||'<div class="mut">Nadie todavía.</div>'}</div>`;
 return `<div class="pn pad" style="margin-bottom:16px"><div class="eye">Plantilla${cs?' · '+esc(sg(cs.id)):''}</div><div class="row" style="justify-content:space-between"><h3 class="h3" style="font-size:28px">Quién juega hoy</h3><span class="fee">${T.length}/${N} titulares</span></div><p class="mut" style="margin:6px 0 12px">El once ideal respeta los puestos y ordena por rendimiento: el promedio de los últimos 10 partidos según la planilla. Quien no aparece en stream hace 14 días baja a reserva.</p>${dts.length?`<div class="mut" style="margin-bottom:10px">🎙 Director técnico: <b>${dts.map(o=>esc(o.p.nick)).join(', ')}</b></div>`:''}<div class="grid g3" style="align-items:start">${col('Titulares',T,'#2dff9a')}${col('Suplentes',Su,'#ffb21f')}${col('Reserva',Re,'#98989f')}</div></div>`}

/* ---------- cálculos ---------- */
let P={},maxV=1,topTr=null;
const planilla=()=>S.set.planilla||{};
/* partido por partido: de dónde salen los puntos de cada jugador */
function bitacora(){[...S.matches].filter(m=>m.date).sort((a,b)=>a.date.localeCompare(b.date)).forEach(m=>{const ev=mEvents(m).filter(e=>e.ok);
 new Set([...(m.pids||[]),...ev.map(e=>e.p.id)]).forEach(id=>{const o=P[id];if(!o||o.p.pos==='DT')return;const c={};ev.forEach(e=>{if(e.p.id===id)c[e.t]=(c[e.t]||0)+1});o.log.push({m,...ABFL.puntosPartido(o.p.pos,c,MRES(m),planilla())})})})}
function calc(){syncStats();
 const W=S.set.val;P={};
 S.players.forEach(p=>P[p.id]={p:ovl(p),g:0,a:0,pj:0,mvp:0,cs:0,seasons:new Set(),trophies:[],hist:[],log:[]});
 S.stats.forEach(r=>{const o=P[r.playerId];if(!o)return;o.g+=+r.g||0;o.a+=+r.a||0;o.pj+=+r.pj||0;o.mvp+=+r.mvp||0;o.cs+=+r.cs||0;o.seasons.add(r.seasonId)});
 S.trophies.forEach(t=>S.stats.forEach(r=>{const o=P[r.playerId];if(o&&r.seasonId===t.seasonId&&r.clubId===t.clubId&&!o.trophies.includes(t.id))o.trophies.push(t.id)}));
 bitacora();
 const order=S.seasons.map(s=>s.id);
 for(const o of Object.values(P)){
  const temporadas=[];let v=+W.base||0;
  order.forEach(sid=>{const rows=S.stats.filter(r=>r.playerId===o.p.id&&r.seasonId===sid);if(!rows.length)return;
   temporadas.push({puntos:rows.reduce((s,r)=>s+ABFL.puntosFila(o.p.pos,r,planilla()),0),trofeos:S.trophies.filter(t=>t.seasonId===sid&&rows.some(r=>r.clubId===t.clubId)).length});
   v=ABFL.valor(temporadas,{base:+W.base,porPunto:+W.pp,decay:+W.decay,trofeo:+W.t});o.hist.push({sid,v})});
  if(o.p.age)v*=o.p.age<=23?1.15:o.p.age>=33?.9:1;o.calc=Math.max(.1,v);o.value=o.p.fixed>0?+o.p.fixed:o.calc;
  const h=o.hist;o.delta=h.length>1&&h[h.length-2].v>0?h[h.length-1].v/h[h.length-2].v-1:null;
  o.rendimiento=ABFL.rendimiento(o.log.map(x=>x.total));o.rend=o.rendimiento||0;
 }
 lineupCalc();let sn=0;S.players.forEach(p=>{if(p.sup&&P[p.id])P[p.id].sn=++sn});maxV=Math.max(1,...Object.values(P).map(o=>o.value));
 topTr=S.transfers.reduce((m,t)=>(!m||(+t.fee||0)>(+m.fee||0))?t:m,null);
 for(const o of Object.values(P)){
  cardCalc(o,order);o.tier=o.p.pos==='DT'||o.ovr>=80?'leyenda':o.ovr>=70?'oro':o.ovr>=60?'plata':'bronce';
  o.badges=[['Goleador',o.g>=20],['Asistidor',o.a>=15],['Campeón',o.trophies.length>=1],['Multicampeón',o.trophies.length>=3],['MVP',o.mvp>=1],['Veterano',o.seasons.size>=3],['Fichaje récord',!!topTr&&topTr.playerId===o.p.id&&topTr.fee>0],['Crack',o.tier==='leyenda'],['Media 70+',o.ovr>=70],['Muro',o.cs>=10]];
 }
}
const ranked=()=>Object.values(P).sort((a,b)=>b.value-a.value);
function closeLeft(){if(!S.set.close)return null;const t=new Date(S.set.close+'T23:59:59')-Date.now();return t<=0?{over:true}:{d:Math.floor(t/864e5),h:Math.floor(t%864e5/36e5),m:Math.floor(t%36e5/6e4)}}
const cdTxt=()=>{const c=closeLeft();if(!c)return '';return c.over?'Mercado cerrado. Reabre pronto':'Mercado abierto · cierra en '+c.d+'d '+String(c.h).padStart(2,'0')+'h '+String(c.m).padStart(2,'0')+'m'};
function scopeRows(sc){if(sc==='all')return S.stats;const k=sc[0],id=sc.slice(2);return k==='g'?S.stats.filter(r=>{const g=gameOf(r.seasonId);return g&&g.id===id}):S.stats.filter(r=>r.seasonId===id)}
function table(sc,metric){
 const m={};scopeRows(sc).forEach(r=>{if(!by('players',r.playerId))return;const o=m[r.playerId]=m[r.playerId]||{pid:r.playerId,g:0,a:0,pj:0,club:r.clubId};o.g+=+r.g||0;o.a+=+r.a||0;o.pj+=+r.pj||0;o.club=r.clubId});
 const f=o=>metric==='a'?o.a:metric==='ga'?o.g+o.a:o.g;
 return Object.values(m).map(o=>({...o,ga:o.g+o.a,k:f(o)})).sort((x,y)=>y.k-x.k||y.g-x.g);
}

/* ---------- piezas ---------- */
/* Fotos elegidas por cada jugador desde su cuenta (colección pública "fotos"). Si no hay, vale la que cargó el admin */
let PHO={},PHR=false,FIC={};
/* Datos de rol que cada jugador puede cambiar de su propia carta (nunca stats). Se muestran por encima de lo cargado por el admin */
const FKEYS=['real','alt','foot','country','style','quote','emoji','bio','skin'];
const ovl=p=>{const f=p.uid&&FIC[p.uid];if(!f)return p;const o={...p};FKEYS.forEach(k=>{const v=f[k];if(v!==undefined&&v!==null&&String(v).trim()!=='')o[k]=v});return o};
const isImg=u=>/^(https:|data:image)/.test(u||'');
const phSrc=p=>{const u=p.uid&&PHO[p.uid];if(isImg(u))return u;const us=p.uid&&window.LIGA&&window.LIGA.users&&window.LIGA.users()[p.uid];if(us&&isImg(us.photo))return us.photo;return p.photo?img(p.photo):''};
const selfPh=p=>CAN&&ME&&!p.uid?`<div class="pn pad" style="margin-top:14px"><div class="eye">Cuenta</div><p class="mut" style="margin:6px 0 12px">Esta carta no está vinculada a ninguna cuenta. Si es tu carta, vinculala y vas a ver tu foto de la comunidad.</p><button class="btn sm" data-a="claim" data-i="${esc(p.id)}">Vincular a mi cuenta</button></div>`:ME&&p.uid&&p.uid===ME.uid?`<div class="pn pad" style="margin-top:14px"><div class="eye">Tu carta</div><p class="mut" style="margin:6px 0 12px">Podés cambiar tu foto y los datos de tu personaje: altura, pierna, país, estilo, frase e historia. Las estadísticas las maneja el administrador.</p><div class="row"><button class="btn sm" data-a="ffedit" data-i="${esc(p.id)}">Editar mi ficha</button><label class="btn sm">Cambiar mi foto<input type="file" accept="image/*" hidden onchange="window.__fup&&window.__fup(this)"></label>${PHO[p.uid]?'<button class="btn sm ghost" data-c="fdel">Quitar mi foto</button>':''}</div></div>`:'';
function av(p,sz){const c=cl(p.clubId),st=`width:${sz}px;height:${sz}px;font-size:${Math.round(sz*.42)}px;background:linear-gradient(140deg,${c.c1},${c.c2})`,ps=phSrc(p);
 return ps?`<span class="av" style="${st}"><img src="${esc(ps)}" alt="" loading="lazy" referrerpolicy="no-referrer"></span>`:`<span class="av" style="${st};color:${txtOn(c.c1)}">${esc(p.emoji||(p.nick||'?').slice(0,2).toUpperCase())}</span>`}
const dot=c=>`<span class="cdot" style="background:${esc(c.c1)}"></span>`;
const pLink=(id,sz=34)=>{const p=by('players',id);return p?`<a class="pl" href="#jugador-${esc(id)}">${av(p,sz)}<b>${esc(p.nick)}</b></a>`:'<span class="mut">—</span>'};
function tsvg(shape,tone){
 const f=`url(#g-${tone})`,s='rgba(0,0,0,.4)';let b;
 if(shape==='medalla')b=`<path d="M34 4l16 36 16-36z" fill="#d8434d"/><path d="M42 4l8 18 8-18z" fill="#f4f4f4" opacity=".85"/><circle cx="50" cy="78" r="30" fill="${f}" stroke="${s}" stroke-width="2"/><circle cx="50" cy="78" r="21" fill="none" stroke="${s}" stroke-width="2"/><path d="M50 64l4.6 9.4 10.3 1.5-7.5 7.3 1.8 10.3L50 87.5l-9.2 5 1.8-10.3-7.5-7.3 10.3-1.5z" fill="rgba(255,255,255,.6)"/>`;
 else if(shape==='escudo')b=`<path d="M50 6l36 11v34c0 28-17 47-36 58-19-11-36-30-36-58V17z" fill="${f}" stroke="${s}" stroke-width="2"/><path d="M50 18l28 8.5V51c0 21-12 36-28 45-16-9-28-24-28-45V26.5z" fill="none" stroke="${s}" stroke-width="2"/><path d="M50 36l5.6 11.4 12.6 1.8-9.1 8.9 2.2 12.5L50 64.6l-11.3 6 2.2-12.5-9.1-8.9 12.6-1.8z" fill="rgba(255,255,255,.6)"/>`;
 else b=`<path d="M28 20H12c0 16 7 27 20 31M72 20h16c0 16-7 27-20 31" fill="none" stroke="${f}" stroke-width="7" stroke-linecap="round"/><path d="M26 8h48v30c0 20-11 33-24 36-13-3-24-16-24-36z" fill="${f}" stroke="${s}" stroke-width="2"/><rect x="44" y="72" width="12" height="18" fill="${f}" stroke="${s}" stroke-width="2"/><rect x="30" y="88" width="40" height="9" rx="3" fill="${f}" stroke="${s}" stroke-width="2"/><rect x="22" y="97" width="56" height="12" rx="3" fill="${f}" stroke="${s}" stroke-width="2"/>${shape==='copon'?'<path d="M50 20l5.2 10.6 11.8 1.7-8.5 8.3 2 11.7L50 46.8l-10.5 5.5 2-11.7-8.5-8.3 11.8-1.7z" fill="rgba(255,255,255,.6)"/>':'<path d="M34 14h6v26c-4-3-6-8-6-14z" fill="rgba(255,255,255,.35)"/>'}`;
 return `<svg class="ts" viewBox="0 0 100 120" aria-hidden="true">${b}</svg>`;
}
const defs=`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<linearGradient id="g-oro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9a0"/><stop offset=".5" stop-color="#f1b93c"/><stop offset="1" stop-color="#b9760f"/></linearGradient>
<linearGradient id="g-plata" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f8ff"/><stop offset=".5" stop-color="#b8c4dc"/><stop offset="1" stop-color="#6c7a9c"/></linearGradient>
<linearGradient id="g-bronce" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f0c19a"/><stop offset=".5" stop-color="#c2814c"/><stop offset="1" stop-color="#7a4222"/></linearGradient></defs></svg>`;
function spark(h,w=300,ht=70){if(h.length<2)return '<div class="mut">Todavía hay un solo dato de valor.</div>';
 const vs=h.map(x=>x.v),mn=Math.min(...vs),mx=Math.max(...vs),r=mx-mn||1,pad=8;
 const pt=h.map((x,i)=>[pad+i*(w-2*pad)/(h.length-1),ht-pad-((x.v-mn)/r)*(ht-2*pad)]);
 const d=pt.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join('');
 const l=pt[pt.length-1];
 return `<div class="sp"><svg class="spark" viewBox="0 0 ${w} ${ht}" preserveAspectRatio="none" role="img" aria-label="Evolución del valor"><path d="${d}L${l[0]} ${ht}L${pt[0][0]} ${ht}Z" fill="rgba(245,185,66,.16)"/><path d="${d}" fill="none" stroke="#f5b942" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg><i class="spd" style="left:${(l[0]/w*100).toFixed(1)}%;top:${(l[1]/ht*100).toFixed(1)}%"></i></div>`}
const dlt=d=>d==null?'<span class="dl mut">NUEVO</span>':`<span class="dl ${d>=0?'up':'dn'}">${d>=0?'▲':'▼'} ${Math.abs(Math.round(d*100))}%</span>`;
const pen=(k,id)=>`<button class="pen" data-a="edit" data-k="${k}" data-i="${id}" aria-label="Editar">✎</button>`;
const addB=(k,t)=>`<button class="btn sm ed-only" data-a="new" data-k="${k}">+ ${t}</button>`;
const st=(title,more,sub)=>`<div class="sh"><div>${sub?`<div class="eye">${esc(tx(sub))}</div>`:''}<h2 class="h2">${esc(title)}</h2></div>${more||''}</div>`;
const more=(h,t)=>`<a class="more" href="#${h}">${t} →</a>`;
const empty=(t,k,b)=>`<div class="empty">${esc(t)}${CAN&&editing&&k?`<div style="margin-top:12px">${addB(k,b)}</div>`:''}</div>`;

function playerCard(o){const p=o.p,c=cl(p.clubId);
 return `<a class="pc ${o.tier}${cardCls(o)}" style="--cc:${esc(c.c1)}" href="#jugador-${esc(p.id)}"><span class="tt">${o.tier.toUpperCase()}</span>${cardExtra(o)}<div class="n">${o.ovr}</div><div class="ps">${esc(p.pos||'')}${roleTxt(p)}${p.age?' · '+esc(p.age)+' AÑOS':''}</div><div class="avw">${av(p,84)}</div><div class="nk">${esc(p.nick)}</div><div class="cn">${esc(c.name)}${p.num?' · #'+esc(p.num):''}</div>${bioLine(o.p)}${abHTML(o)}<div class="st"><div><b>${esc(money(o.value))}</b><span>VALOR</span></div><div><b>${o.g}</b><span>GOLES</span></div><div><b>${o.a}</b><span>ASIST.</span></div></div></a>`}
function trophyCell(t){const c=by('comps',t.compId)||{name:'Copa',shape:'copa',tone:'oro'},cb=cl(t.clubId);
 return `<div class="rw"><button class="tro" data-a="trophy" data-i="${t.id}">${t.photo?'<span class="tag acc ph">FOTO</span>':''}${tsvg(c.shape,c.tone)}<span class="tn">${esc(c.name)}</span><span class="tm">${esc(sg(t.seasonId))}</span>${tGame(t)?`<span class="tm">🎮 ${esc(tGame(t).name)}</span>`:''}${t.clubId?`<span class="tm">${dot(cb)}${esc(cb.name)}</span>`:''}</button>${pen('trophy',t.id)}</div>`}
function newsCard(n,big){const pl=(n.pids||[]).map(id=>by('players',id)).filter(Boolean);
 return `<div class="rw pn ${big?'span2':''}" style="overflow:hidden"><button class="nw ${big?'big':''}" data-a="news" data-i="${n.id}"><div class="cv">${cover(n)}${n.urgent?'<span class="tag red">Urgente</span>':`<span class="tag acc">${esc(catN(n.cat))}</span>`}</div><div class="bd"><div class="row mut" style="font:700 13px var(--disp);letter-spacing:.1em;text-transform:uppercase">${n.urgent?esc(catN(n.cat))+' · ':''}${esc(fmtD(n.date))}</div><h3>${esc(n.title)}</h3>${n.cat==='rumor'&&n.rel!=null&&n.rel!==''?`<div class="mut" style="font:700 13px var(--disp);letter-spacing:.1em;text-transform:uppercase">Fiabilidad ${n0(n.rel)}%</div><div class="rel"><i style="width:${Math.min(100,+n.rel||0)}%"></i></div>`:''}<p class="mut" style="margin:8px 0 0">${esc((n.body||'').slice(0,big?220:110))}${(n.body||'').length>(big?220:110)?'…':''}</p>${pl.length?`<div class="row" style="margin-top:10px;gap:6px">${pl.map(p=>`<span class="tag">${esc(p.nick)}</span>`).join('')}</div>`:''}</div></button>${pen('news',n.id)}</div>`}

/* ---------- páginas ---------- */
function pHome(){
 const T=S.trophies.length,G=Object.values(P).reduce((s,o)=>s+o.g,0),PL=S.players.length,TR=S.transfers.length;
 const lastT=[...S.trophies].sort((a,b)=>(b.date||'').localeCompare(a.date||''))[0];
 const lastF=[...S.transfers].sort((a,b)=>(b.date||'').localeCompare(a.date||''))[0];
 const news=[...S.news].sort((a,b)=>(b.date||'').localeCompare(a.date||''));
 const tk=news.slice(0,8).map(n=>`<a href="#noticias"><span class="tag ${n.urgent?'red':'acc'}">${n.urgent?'Urgente':esc(catN(n.cat))}</span>${esc(n.title)}</a>`).join('');
 const pich=table('all','g').slice(0,3),max=pich[0]?pich[0].k:1;
 const val=ranked().slice(0,4);
 const ev=[...S.trophies.map(t=>({d:t.date,k:'Copa',t:(by('comps',t.compId)||{}).name+' · '+seasonName(t.seasonId),x:t.note,h:'#vitrina'})),...S.transfers.map(t=>({d:t.date,k:'Fichaje',t:(by('players',t.playerId)||{}).nick+' → '+cl(t.to).name,x:t.note,h:'#mercado'})),...S.chapters.map(c=>({d:c.date,k:'Historia',t:c.title,x:c.body,h:'#jugador-'+c.playerId}))].filter(e=>e.d);
 const md=today().slice(5);let rec=ev.find(e=>e.d.slice(5)===md),exact=!!rec;
 if(!rec&&ev.length){const dn=Math.floor((Date.now()-new Date(new Date().getFullYear(),0,0))/864e5);rec=ev[dn%ev.length]}
 const cd=cdTxt();
 const ls0=curSeason();
 return `<section class="hero"><div class="eye">${ls0?esc(sg(ls0.id))+(gameOf(ls0.id)?' · '+esc(gameOf(ls0.id).name):''):'Bienvenidos'}${CAN&&editing&&ls0?` <button class="btn sm ghost" data-a="edit" data-k="season" data-i="${ls0.id}">✎ Renombrar</button>`:''}</div><h1 class="h1" style="margin-top:10px">${esc(S.set.name)}</h1><div class="lt">${esc(S.set.tag)}</div>${cd?`<div><span class="cd" data-cd><i></i><span>${esc(cd)}</span></span></div>`:''}
 ${calStrip()}<div class="kpis"><div class="kpi"><b data-count="${T}">${T}</b><span>Trofeos</span></div><div class="kpi"><b data-count="${G}">${G}</b><span>Goles</span></div><div class="kpi"><b data-count="${PL}">${PL}</b><span>Jugadores</span></div><div class="kpi"><b data-count="${TR}">${TR}</b><span>Fichajes</span></div></div></section>
 ${tk?`<div class="tk" aria-label="Últimas noticias"><div>${tk}${tk}</div></div>`:''}
 <div class="grid g2">
  <section class="pn pad"><div class="sh"><div><div class="eye">Carrera por el Pichichi</div><h2 class="h2">Goleadores</h2></div>${more('goleadores','Ver tabla')}</div>${pich.length?pich.map((r,i)=>{const p=by('players',r.pid);return `<div class="tr"><div><div class="row" style="justify-content:space-between"><a class="pl" href="#jugador-${esc(r.pid)}">${av(p,34)}<b>${esc(p.nick)}</b></a><span class="fee" style="font-size:26px">${r.k}</span></div><div class="bar" style="width:100%;margin:8px 0 0"><i style="width:${Math.round(r.k/max*100)}%"></i></div>${i>0?`<div class="mut" style="margin-top:6px;font:600 14px var(--disp);letter-spacing:.06em;text-transform:uppercase">A ${pich[0].k-r.k} del líder</div>`:`<div class="mut" style="margin-top:6px;font:600 14px var(--disp);letter-spacing:.06em;text-transform:uppercase">Lidera${pich[1]?' por '+(r.k-pich[1].k):''}</div>`}</div><span></span></div>`}).join(''):empty('Todavía no hay goles cargados.','stat','Cargar estadística')}</section>
  <section class="pn pad"><div class="sh"><div><div class="eye">Cotización de mercado</div><h2 class="h2">Los más valiosos</h2></div>${more('mercado','Ver mercado')}</div>${val.length?val.map((o,i)=>`<div class="tr"><div class="row"><span class="fee" style="color:var(--mut);width:30px">${i+1}</span>${pLink(o.p.id)}</div><div style="text-align:right"><div class="dl" style="font-size:20px">${esc(money(o.value))}</div>${dlt(o.delta)}</div></div>`).join(''):empty('Sumá jugadores para ver su valor.','player','Nuevo jugador')}</section>
 </div>
 <div class="grid g3">
  <section class="pn pad"><div class="eye">Última copa</div>${lastT?`<div style="margin-top:6px">${trophyCell(lastT)}</div>`:empty('Todavía no hay copas.','trophy','Nueva copa')}</section>
  <section class="pn pad"><div class="eye">Último fichaje</div>${lastF?`<div style="margin-top:10px">${pLink(lastF.playerId,44)}<div class="mut" style="margin:8px 0 2px">${dot(cl(lastF.from))}${esc(cl(lastF.from).name)} → ${dot(cl(lastF.to))}${esc(cl(lastF.to).name)}</div><div class="fee">${esc(feeTxt(lastF.fee))}</div>${topTr&&topTr.id===lastF.id?'<span class="tag acc">Récord del mercado</span>':''}</div>`:empty('Todavía no hay fichajes.','transfer','Nuevo fichaje')}</section>
  <section class="pn pad"><div class="eye">${exact?'Un día como hoy':'Recuerdo del día'}</div>${rec?`<a href="${esc(rec.h)}" style="display:block;margin-top:10px"><span class="tag">${esc(rec.k)}</span><div class="h3" style="margin:8px 0 4px">${esc(rec.t)}</div><div class="mut">${esc(fmtD(rec.d))}</div>${rec.x?`<p class="mut" style="margin:8px 0 0">${esc(rec.x.slice(0,120))}${rec.x.length>120?'…':''}</p>`:''}</a>`:empty('Cuando cargues fechas, acá aparece un recuerdo distinto cada día.')}</section>
 </div>
 <section>${st('Últimas noticias',more('noticias','Todas'),'Lo que se dice en el vestuario')}${news.length?`<div class="grid g3">${news.slice(0,3).map(n=>newsCard(n)).join('')}</div>`:empty('Todavía no hay noticias.','news','Nueva noticia')}</section>
 ${racha()}<div class="cta"><p>${esc(S.set.cta)}</p><div class="row"><a class="btn" href="#inscripcion">Inscribite</a><a class="btn ghost" href="#apoyar">Apoyá al club</a></div></div>`;
}
const tGame=t=>(t.gameId&&by('games',t.gameId))||gameOf(t.seasonId);
function pVitrina(){
 let list=[...S.trophies].sort((a,b)=>(b.date||'').localeCompare(a.date||''));
 if(UI.game!=='all')list=list.filter(t=>{const g=tGame(t);return g&&g.id===UI.game});
 if(UI.comp!=='all')list=list.filter(t=>t.compId===UI.comp);
 const perGame=S.games.map(g=>[g,S.trophies.filter(t=>{const x=tGame(t);return x&&x.id===g.id}).length]).filter(x=>x[1]);
 return `<section>${st(lbl('vitrina'),CAN&&editing?addB('trophy','Nueva copa'):'','La sala de trofeos')}
 <div class="sumtro" style="margin-bottom:14px"><div><b>${S.trophies.length}</b>trofeos en total</div>${perGame.map(([g,n])=>`<div><b>${n}</b>${esc(g.name)}</div>`).join('')}</div>
 <div class="chips" style="margin-bottom:12px"><button class="chip ${UI.game==='all'?'on':''}" data-a="f" data-k="game" data-v="all">Todos los juegos</button>${S.games.map(g=>`<button class="chip ${UI.game===g.id?'on':''}" data-a="f" data-k="game" data-v="${g.id}">${esc(g.name)}</button>`).join('')}</div>
 <div class="row" style="margin-bottom:16px"><label class="mut" for="fc">Copa</label><select id="fc" class="sel" data-f="comp"><option value="all">Todas las copas</option>${S.comps.map(c=>`<option value="${c.id}" ${UI.comp===c.id?'selected':''}>${esc(c.name)}</option>`).join('')}</select></div>
 ${list.length?`<div class="cab"><div class="shelf">${list.map(trophyCell).join('')}</div></div>`:empty('No hay trofeos con ese filtro.','trophy','Nueva copa')}</section>`;
}
function pGol(){
 const m=UI.metric,rows=table(UI.scope,m),mx=rows[0]?rows[0].k:1,sub=m==='a'?'Asistencias':m==='ga'?'Goles + asistencias':'Goles';
 const scopes=[['all','Histórico (todo)'],...S.games.map(g=>['g:'+g.id,'Todo '+g.name]),...S.seasons.map(s=>['s:'+s.id,sg(s.id)])];
 const raw=scopeRows(UI.scope);
 return `<section>${st(lbl('goleadores'),CAN&&editing?addB('stat','Cargar estadística'):'','Tabla de '+sub.toLowerCase())}
 <div class="row" style="margin-bottom:16px"><div class="chips">${[['g','Goles'],['a','Asistencias'],['ga','G + A']].map(([k,t])=>`<button class="chip ${m===k?'on':''}" data-a="f" data-k="metric" data-v="${k}">${t}</button>`).join('')}</div><select class="sel" data-f="scope" aria-label="Período">${scopes.map(([v,t])=>`<option value="${esc(v)}" ${UI.scope===v?'selected':''}>${esc(t)}</option>`).join('')}</select></div>
 ${rows.length?`<div class="pod">${rows.slice(0,3).map((r,i)=>{const p=by('players',r.pid),gap=i===0?(rows[1]?'Lidera por '+(r.k-rows[1].k):'Sin rivales'):'A '+(rows[0].k-r.k)+' del líder';return `<div class="pd r${i+1}" data-r="${i+1}"><div class="row">${av(p,52)}<div><a href="#jugador-${esc(p.id)}" class="h3">${esc(p.nick)}</a><div class="mut">${dot(cl(r.club))}${esc(cl(r.club).name)}</div></div></div><div class="big" style="margin-top:12px">${r.k}</div><div class="mut" style="font:700 14px var(--disp);letter-spacing:.1em;text-transform:uppercase">${esc(sub)} · ${gap}</div></div>`}).join('')}</div>
 <div class="pn tw" style="margin-top:16px"><table><thead><tr><th>#</th><th>Jugador</th><th>Equipo</th><th>PJ</th><th>G</th><th>A</th><th>G+A</th><th>G/PJ</th></tr></thead><tbody>${rows.map((r,i)=>{const p=by('players',r.pid);return `<tr><td class="rk">${i+1}</td><td><a class="pl" href="#jugador-${esc(p.id)}">${av(p,30)}<b>${esc(p.nick)}</b></a></td><td>${dot(cl(r.club))}${esc(cl(r.club).name)}</td><td>${r.pj}</td><td><b>${r.g}</b>${m==='g'?`<span class="bar"><i style="width:${Math.round(r.g/mx*100)}%"></i></span>`:''}</td><td>${r.a}${m==='a'?`<span class="bar"><i style="width:${Math.round(r.a/mx*100)}%"></i></span>`:''}</td><td>${r.ga}${m==='ga'?`<span class="bar"><i style="width:${Math.round(r.ga/mx*100)}%"></i></span>`:''}</td><td>${r.pj?(r.g/r.pj).toFixed(2).replace('.',','):'-'}</td></tr>`}).join('')}</tbody></table></div>`:empty('No hay estadísticas en este período.','stat','Cargar estadística')}
 ${CAN&&editing&&raw.length?`<div class="pn pad" style="margin-top:16px"><h3 class="h3" style="margin-bottom:10px">Filas cargadas (solo para editar)</h3><div class="lst">${raw.filter(r=>!r.auto).map(r=>{const p=by('players',r.playerId);return `<div class="it"><span>${esc(p?p.nick:'?')} · ${esc(seasonName(r.seasonId))} · ${esc(cl(r.clubId).name)} · ${r.g||0} G, ${r.a||0} A</span><button class="btn sm ghost" data-a="edit" data-k="stat" data-i="${r.id}">Editar</button></div>`}).join('')}</div></div>`:''}</section>`;
}
function pMerc(){
 const tr=[...S.transfers].sort((a,b)=>(b.date||'').localeCompare(a.date||'')),R=ranked();
 const up=[...R].filter(o=>o.delta!=null).sort((a,b)=>b.delta-a.delta);
 const cd=cdTxt();
 return `<section>${st(lbl('mercado'),CAN&&editing?addB('transfer','Nuevo fichaje'):'','Fichajes y cotizaciones')}
 ${cd?`<div style="margin-bottom:16px"><span class="cd" data-cd><i></i><span>${esc(cd)}</span></span></div>`:''}
 <div class="grid g2" style="align-items:start">
 <div class="pn pad"><h3 class="h3" style="margin-bottom:6px">Fichajes</h3>${tr.length?tr.map(t=>`<div class="tr rw"><div><div class="row">${pLink(t.playerId,38)}${topTr&&topTr.id===t.id&&t.fee>0?'<span class="tag acc">Récord</span>':''}</div><div class="mut" style="margin-top:6px">${dot(cl(t.from))}${esc(cl(t.from).name)} <span class="arrow">→</span> ${dot(cl(t.to))}${esc(cl(t.to).name)}</div><div class="mut" style="font:600 13px var(--disp);letter-spacing:.08em;text-transform:uppercase;margin-top:4px">${esc(sg(t.seasonId))} · ${esc(fmtD(t.date))}</div>${t.note?`<p style="margin:6px 0 0;color:#c8d0ee">${ml(t.note)}</p>`:''}</div><div class="fee" style="padding-right:${CAN&&editing?'36px':'0'}">${esc(feeTxt(t.fee))}</div>${pen('transfer',t.id)}</div>`).join(''):empty('Todavía no hay fichajes.','transfer','Nuevo fichaje')}</div>
 <div class="pn pad"><h3 class="h3" style="margin-bottom:6px">Cotizaciones</h3>${R.map((o,i)=>`<div class="tr"><div class="row"><span class="fee" style="color:var(--mut);width:34px;font-size:24px">${i+1}</span>${pLink(o.p.id)}</div><div style="text-align:right"><div class="dl" style="font-size:20px">${esc(money(o.value))}</div>${dlt(o.delta)}</div></div>`).join('')||empty('Sin jugadores.')}
 ${up.length>1?`<div class="mut" style="margin-top:14px;font:600 15px var(--disp);letter-spacing:.06em;text-transform:uppercase">En alza: <b class="up">${esc(up[0].p.nick)}</b> · En baja: <b class="dn">${esc(up[up.length-1].p.nick)}</b></div>`:''}</div></div>
 <div class="pn pad" style="margin-top:16px"><h3 class="h3">Cómo se calcula el valor</h3><p class="mut" style="margin:8px 0 0">Cada temporada suma puntos por goles, asistencias, partidos, premios MVP y copas ganadas con su equipo. El valor guarda el rendimiento anterior pero lo va desgastando, así que quien deja de rendir, baja. La flecha compara con la temporada previa.</p></div></section>`;
}
function pJug(){
 let R=ranked();const q=UI.q.trim().toLowerCase();
 if(q)R=R.filter(o=>(o.p.nick+' '+(o.p.real||'')).toLowerCase().includes(q));
 if(UI.pos!=='all')R=R.filter(o=>o.p.pos===UI.pos);
 const so={value:(a,b)=>b.value-a.value,g:(a,b)=>b.g-a.g,a:(a,b)=>b.a-a.a,ovr:(a,b)=>b.ovr-a.ovr,n:(a,b)=>a.p.nick.localeCompare(b.p.nick)};R.sort(so[UI.sort]);
 return `<section>${st(lbl('jugadores'),CAN&&editing?addB('player','Nuevo jugador')+' <button class="btn sm" data-a="live">🔴 Abrir stream</button> <button class="btn sm" data-a="roll">📋 Pasar lista</button>':'','Las fichas de la comunidad')}
 ${CAN&&editing?linkPanel():''}
 ${CAN&&editing&&S.seasons.length?`<div class="row" style="margin-bottom:12px"><label class="mut" for="now">Sumando goles en</label><select id="now" class="sel">${S.seasons.map(x=>`<option value="${x.id}" ${(S.set.now||S.seasons[S.seasons.length-1].id)===x.id?'selected':''}>${esc(sg(x.id))}</option>`).join('')}</select></div>`:''}<div class="row" style="margin-bottom:16px"><input id="q" class="sel" type="search" placeholder="Buscar jugador" value="${esc(UI.q)}" aria-label="Buscar jugador"><select class="sel" data-f="pos" aria-label="Posición"><option value="all">Todas las posiciones</option>${POS.map(([v,t])=>`<option value="${v}" ${UI.pos===v?'selected':''}>${t}</option>`).join('')}</select><select class="sel" data-f="sort" aria-label="Ordenar"><option value="ovr" ${UI.sort==='ovr'?'selected':''}>Mejor media</option><option value="value" ${UI.sort==='value'?'selected':''}>Más valiosos</option><option value="g" ${UI.sort==='g'?'selected':''}>Más goles</option><option value="a" ${UI.sort==='a'?'selected':''}>Más asistencias</option><option value="n" ${UI.sort==='n'?'selected':''}>A - Z</option></select></div>
 <div id="pgrid">${pgrid(R)}</div></section>`;
}
function pgrid(R){return R.length?`<div class="cards">${R.map(o=>`<div class="rw">${playerCard(o)}${pen('player',o.p.id)}</div>`).join('')}</div>`:empty('No hay jugadores con ese filtro.','player','Nuevo jugador')}
function pFicha(id){
 const o=P[id];if(!o)return `<section>${empty('Ese jugador no existe.')}<p><a class="btn" href="#jugadores">Volver</a></p></section>`;
 const p=o.p,c=cl(p.clubId),ear=o.badges.filter(b=>b[1]).length;
 const ev=[];
 if(p.since)ev.push({d:p.since,c:'t-cap',h:'Llegó a la comunidad',t:p.nick+' se sumó al chat.'});
 S.chapters.filter(x=>x.playerId===id).forEach(x=>ev.push({d:x.date,c:'t-cap',h:x.title,t:x.body,e:['chapter',x.id]}));
 S.transfers.filter(x=>x.playerId===id).forEach(x=>ev.push({d:x.date,c:'t-fich',h:'Fichaje: '+cl(x.from).name+' → '+cl(x.to).name,t:feeTxt(x.fee)+(x.note?'. '+x.note:''),e:['transfer',x.id]}));
 o.trophies.forEach(tid=>{const t=by('trophies',tid);if(t)ev.push({d:t.date,c:'t-tro',h:'Campeón: '+((by('comps',t.compId)||{}).name||'Copa'),t:(t.score?'Final '+t.score+'. ':'')+seasonName(t.seasonId)})});
 ev.sort((a,b)=>(b.d||'').localeCompare(a.d||''));
 const rows=S.stats.filter(r=>r.playerId===id),nw=S.news.filter(n=>(n.pids||[]).includes(id)).sort((a,b)=>(b.date||'').localeCompare(a.date||''));
 return `<section><a class="mut" href="#jugadores" style="font:700 14px var(--disp);letter-spacing:.1em;text-transform:uppercase">← ${esc(lbl('jugadores'))}</a>
 <div class="ficha" style="margin-top:14px"><div class="rw"><div class="pc ${o.tier}${cardCls(o)}" style="--cc:${esc(c.c1)}"><span class="tt">${o.tier.toUpperCase()}</span>${cardExtra(o)}<div class="n">${o.ovr}</div><div class="ps">${esc(p.pos||'')}${roleTxt(p)}</div><div class="avw">${av(p,120)}</div><div class="nk">${esc(p.nick)}</div><div class="cn">${esc(c.name)}${p.num?' · #'+esc(p.num):''}</div>${bioLine(o.p)}${abHTML(o)}<div class="st"><div><b>${esc(money(o.value))}</b><span>VALOR</span></div><div><b>${o.g}</b><span>GOLES</span></div><div><b>${o.a}</b><span>ASIST.</span></div></div></div>${selfPh(p)}${pen('player',id)}</div>
 <div class="grid" style="gap:18px;min-width:0">
  <div><div class="eye">${p.real?esc(p.real)+' · ':''}${esc((POS.find(x=>x[0]===p.pos)||['',''])[1])}</div><h1 class="h1" style="font-size:clamp(44px,8vw,84px);margin-top:6px">${esc(p.nick)}</h1>${p.quote?`<blockquote class="q" style="margin-top:14px">“${esc(p.quote)}”</blockquote>`:''}</div>
  <div class="pn pad"><div class="row" style="justify-content:space-between"><div><div class="eye">Valor de mercado</div><div class="fee" style="font-size:44px">${esc(money(o.value))}</div></div>${dlt(o.delta)}</div>${spark(o.hist)}</div>
  ${perfilPanel(o)}
  ${attrPanel(o)}
  ${rachaPanel(o)}
  ${statsPanel(o)}
  ${skinPanel(o)}
  <div class="pn pad row" style="justify-content:space-between"><div><div class="eye">Plantilla de hoy</div><div class="h3" style="font-size:30px">${o.line}</div></div><div style="text-align:right"><div class="fee">${rendTxt(o)}</div><div class="mut">rendimiento</div></div></div>
  <div class="pn pad"><div class="row" style="justify-content:space-between;margin-bottom:10px"><h3 class="h3">Insignias</h3><span class="mut">${ear}/${o.badges.length} desbloqueadas</span></div><div class="bg-b">${o.badges.map(b=>`<span class="bdg ${b[1]?'on':''}">${b[1]?'':'🔒 '}${esc(b[0])}</span>`).join('')}</div></div>
  ${facc(p)}
  ${p.bio?`<div><h3 class="h3" style="margin-bottom:8px">Su historia</h3><p style="margin:0;font-size:18px;color:#d5dcf5">${ml(p.bio)}</p></div>`:''}
 </div></div>
 <div class="grid g2" style="margin-top:26px;align-items:start">
  <div class="pn pad"><div class="row" style="justify-content:space-between;margin-bottom:14px"><h3 class="h3">Línea de tiempo</h3>${CAN&&editing?`<button class="btn sm" data-a="new" data-k="chapter" data-i="${id}">+ Capítulo</button>`:''}</div>${ev.length?`<div class="tl">${ev.map(e=>`<div class="ti ${e.c}"><time>${esc(fmtD(e.d))}</time><h4>${esc(e.h)}</h4><p>${esc(e.t||'')}</p>${CAN&&editing&&e.e?`<button class="btn sm ghost" data-a="edit" data-k="${e.e[0]}" data-i="${e.e[1]}" style="margin-top:6px">Editar</button>`:''}</div>`).join('')}</div>`:'<div class="mut">Todavía no hay hitos. Cargá capítulos, fichajes o copas para armar su historia.</div>'}</div>
  <div class="grid" style="gap:16px;min-width:0"><div class="pn tw"><table><thead><tr><th>Temporada</th><th>Equipo</th><th>PJ</th><th>G</th><th>A</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${esc(seasonName(r.seasonId))}</td><td>${dot(cl(r.clubId))}${esc(cl(r.clubId).name)}</td><td>${r.pj||0}</td><td>${r.g||0}</td><td>${r.a||0}</td></tr>`).join('')||'<tr><td colspan="5" class="mut">Sin estadísticas.</td></tr>'}</tbody></table></div>
  ${nw.length?`<div class="pn pad"><h3 class="h3" style="margin-bottom:8px">En las noticias</h3>${nw.map(n=>`<button class="tr" data-a="news" data-i="${n.id}" style="width:100%;background:none;border:0;color:inherit;cursor:pointer;text-align:left"><span><span class="tag ${n.urgent?'red':''}">${esc(catN(n.cat))}</span> <b style="font:700 20px var(--disp);text-transform:uppercase">${esc(n.title)}</b></span><span class="mut">${esc(fmtD(n.date))}</span></button>`).join('')}</div>`:''}</div></div></section>`;
}
function pNews(){
 let l=[...S.news].sort((a,b)=>(b.date||'').localeCompare(a.date||''));
 if(UI.cat!=='all')l=l.filter(n=>n.cat===UI.cat);
 if(UI.pid!=='all')l=l.filter(n=>(n.pids||[]).includes(UI.pid));
 return `<section>${st(lbl('noticias'),CAN&&editing?addB('news','Nueva noticia')+addB('match','Nuevo partido'):'','Todo lo que pasa en el mundo de la liga')}
 <div class="row" style="margin-bottom:16px"><div class="chips"><button class="chip ${UI.cat==='all'?'on':''}" data-a="f" data-k="cat" data-v="all">Todas</button>${CATS.map(([v,t])=>`<button class="chip ${UI.cat===v?'on':''}" data-a="f" data-k="cat" data-v="${v}">${t}</button>`).join('')}</div><select class="sel" data-f="pid" aria-label="Jugador"><option value="all">Todos los jugadores</option>${S.players.map(p=>`<option value="${p.id}" ${UI.pid===p.id?'selected':''}>${esc(p.nick)}</option>`).join('')}</select></div>
 ${l.length?`<div class="grid g2">${l.map((n,i)=>newsCard(n,i===0&&UI.cat==='all'&&UI.pid==='all')).join('')}</div>`:empty('No hay noticias con ese filtro.','news','Nueva noticia')}</section>`;
}
function listSet(kind,title,items,txt){return `<div class="pn pad"><div class="row" style="justify-content:space-between;margin-bottom:10px"><h3 class="h3">${title}</h3><button class="btn sm" data-a="new" data-k="${kind}">+ Agregar</button></div><div class="lst">${items.map(x=>`<div class="it"><span>${txt(x)}</span><button class="btn sm ghost" data-a="edit" data-k="${kind}" data-i="${x.id}">Editar</button></div>`).join('')||'<span class="mut">Vacío.</span>'}</div></div>`}
function pSet(){
 const s=S.set,v=s.val,C=s.card,b=s.bg,nc=(k,l,x,st='0.05')=>`<div class="fl"><label for="cv_${k}">${l}</label><input id="cv_${k}" type="number" step="${st}" min="0" value="${x}" data-cv="${k}"></div>`,nf=(k,l,x,st='0.05')=>`<div class="fl"><label for="v_${k}">${l}</label><input id="v_${k}" type="number" step="${st}" min="0" value="${x}" data-v="${k}"></div>`;
 return `<section class="set">${st('Ajustes','','Solo lo ves vos')}
 <div class="grid" style="gap:16px"><div class="pn pad"><h3 class="h3">Temporada y colores</h3><div class="grid g3" style="margin-top:12px"><div class="fl"><label for="now">Temporada actual</label><select id="now">${S.seasons.map(x=>`<option value="${x.id}" ${curSeason()&&curSeason().id===x.id?'selected':''}>${esc(sg(x.id))}</option>`).join('')}</select><small>Sale en la portada y es donde suman los botones +1.</small></div><div class="fl"><label for="c_y">Amarillo (principal)</label><input id="c_y" type="color" value="${esc(s.acc)}" data-s="acc"></div><div class="fl"><label for="c_r">Rojo (urgencia)</label><input id="c_r" type="color" value="${esc(s.red||'#ff3b30')}" data-s="red"></div><div class="fl"><label for="c_b">Azul (confianza)</label><input id="c_b" type="color" value="${esc(s.blue||'#2f6bff')}" data-s="blue"></div></div></div><div class="pn pad"><h3 class="h3">Humor de la comunidad: cada línea es una noticia de Jorge</h3><p class="mut" style="margin:6px 0 10px">Una idea, chiste o anécdota por línea. Al guardar, el diario las convierte solas en noticias.</p><div class="fl"><textarea id="humor" rows="6">${esc(S.set.humor??DEF.humor)}</textarea></div></div>
 ${S.meta.example?`<div class="pn pad" style="border-color:var(--acc)"><h3 class="h3">Estás viendo datos de ejemplo</h3><p class="mut" style="margin:6px 0 12px">Son inventados para que veas cómo queda. Cuando quieras cargar los tuyos, empezá de cero.</p><button class="btn red" data-a="reset">Borrar todo y empezar de cero</button></div>`:''}
 <div class="pn pad"><h3 class="h3">Identidad</h3><div class="grid g2" style="margin-top:12px">
  <div class="fl"><label for="s_name">Nombre de la liga</label><input id="s_name" type="text" value="${esc(s.name)}" data-s="name"></div>
  <div class="fl"><label for="s_tag">Lema</label><input id="s_tag" type="text" value="${esc(s.tag)}" data-s="tag"></div>
  <div class="fl"><label for="s_cta">Mensaje para sumar gente</label><input id="s_cta" type="text" value="${esc(s.cta)}" data-s="cta"></div>
  <div class="fl"><label for="s_close">Cierre del mercado de pases</label><input id="s_close" type="date" min="2020-01-01" max="2100-12-31" value="${esc(s.close)}" data-s="close"><small>Muestra una cuenta regresiva. Vacío para ocultarla.</small></div>
  <div class="fl"><label for="s_cur">Símbolo de la moneda</label><input id="s_cur" type="text" maxlength="6" value="${esc(s.cur)}" data-s="cur"></div>
  <div class="fl"><label for="s_unit">Unidad (M, millones, K)</label><input id="s_unit" type="text" maxlength="12" value="${esc(s.unit)}" data-s="unit"></div></div>
  <h3 class="h3" style="margin:18px 0 12px">Nombre de las secciones</h3><div class="grid g3">${ROUTES.map(r=>`<div class="fl"><label for="l_${r}">${r}</label><input id="l_${r}" type="text" maxlength="20" value="${esc(s.labels[r])}" data-l="${r}"></div>`).join('')}</div></div>
 <div class="pn pad"><h3 class="h3">Logo, roles y textos</h3><div class="grid g2" style="margin-top:12px"><div class="fl"><label>Logo de la liga (sale en el menú)</label><div class="phr" data-ph="logo"><span class="phv">${s.logo?`<img src="${esc(img(s.logo))}" alt="">`:'Sin logo'}</span><label class="btn ghost sm">Subir logo<input type="file" accept="image/*" hidden data-up="logo"></label>${s.logo?'<button class="btn ghost sm" data-a="rmlogo">Quitar</button>':''}</div></div><div class="fl"><label for="s_roles">Roles (uno por línea)</label><textarea id="s_roles" rows="7" data-s="roles">${esc(s.roles??ROLES0)}</textarea></div></div><h3 class="h3" style="margin:18px 0 12px">Subtítulos de cada sección</h3><div class="grid g2">${SUBS.map((k,i)=>`<div class="fl"><label for="x_${i}">${esc(k)}</label><input id="x_${i}" type="text" value="${esc(tx(k))}" data-x="${i}"></div>`).join('')}</div></div>
 <div class="pn pad"><h3 class="h3">Fondo y color</h3><div class="grid g3" style="margin-top:12px">
  <div class="fl"><label for="b_mode">Fondo</label><select id="b_mode" data-b="mode"><option value="stadium" ${b.mode==='stadium'?'selected':''}>Estadio de noche</option><option value="pitch" ${b.mode==='pitch'?'selected':''}>Césped</option><option value="color" ${b.mode==='color'?'selected':''}>Degradé de dos colores</option><option value="image" ${b.mode==='image'?'selected':''}>Mi foto</option></select></div>
  <div class="fl"><label for="b_c1">Color 1 (degradé)</label><input id="b_c1" type="color" value="${esc(b.c1)}" data-b="c1"></div>
  <div class="fl"><label for="b_c2">Color 2 (degradé)</label><input id="b_c2" type="color" value="${esc(b.c2)}" data-b="c2"></div>
  <div class="fl"><label for="b_dim">Oscuridad sobre la foto</label><input id="b_dim" type="range" min="0" max="85" value="${b.dim}" data-b="dim"></div>
  <div class="fl"><label for="s_acc">Color de acento</label><input id="s_acc" type="color" value="${esc(s.acc)}" data-s="acc"></div>
  <div class="fl"><label class="ck"><input type="checkbox" data-b3="1" ${b.t3d!==false?'checked':''}> Copa 3D animada (sobre cualquier fondo)</label><small>Cambia de posición en cada sección, gira con el scroll y reacciona al mouse.</small></div><div class="fl"><label>Foto de fondo</label><div class="phr" data-ph="bgimg"><span class="phv">${b.img?`<img src="${esc(img(b.img))}" alt="">`:'Sin foto'}</span><label class="btn ghost sm">Subir foto<input type="file" accept="image/*" hidden data-up="bgimg"></label></div></div></div></div>
 <div class="grid g2">${listSet('section','Secciones propias del menú',S.sections,x=>esc(x.icon||'')+' '+esc(x.title))}${listSet('game','Juegos',S.games,x=>esc(x.name)+(x.year?' · '+esc(x.year):''))}${listSet('club','Equipos',S.clubs,x=>dot(x)+esc(x.name))}${listSet('comp','Copas y torneos',S.comps,x=>esc(x.name)+' · '+esc((TONES.find(t=>t[0]===x.tone)||['',''])[1]))}${listSet('season','Temporadas',S.seasons,x=>esc(sg(x.id))+(x.gameId&&by('games',x.gameId)?' · '+esc(by('games',x.gameId).name):''))}</div>
 <div class="pn pad"><h3 class="h3">Planilla de puntos por partido</h3><p class="mut" style="margin:6px 0 12px">Esto define el rendimiento, el valor y el once ideal. Se recalcula solo con los partidos cargados.</p><div style="overflow:auto"><table class="plt"><thead><tr><th>Acción</th>${POSJ.map(p=>`<th>${p}</th>`).join('')}</tr></thead><tbody>${Object.entries(ABFL.NOMBRES).map(([k,n])=>`<tr><td>${n}</td>${POSJ.map(p=>`<td><input type="number" step="1" min="-20" max="50" value="${ABFL.tabla(p,planilla())[k]}" data-pl="${p}.${k}" aria-label="${n} ${p}"></td>`).join('')}</tr>`).join('')}</tbody></table></div><div class="row" style="margin-top:12px"><div class="fl"><label for="rw_b">Cantidad de suplentes</label><input id="rw_b" type="number" step="1" min="0" value="${s.rend.bench}" data-rw="bench"></div></div></div>
 <div class="pn pad"><h3 class="h3">Valor de mercado</h3><p class="mut" style="margin:6px 0 12px">Sale de los puntos de la planilla de cada temporada, más las copas. Con el desgaste, lo viejo pesa cada vez menos.</p><div class="grid g3">${nf('base','Valor inicial',v.base)}${nf('pp','Valor por punto',v.pp,'0.01')}${nf('t','Por copa ganada',v.t)}${nf('decay','Desgaste (0 a 1, más alto recuerda más)',v.decay,'0.05')}</div></div>
 <div class="pn pad"><h3 class="h3">Arrancar la temporada desde cero</h3><p class="mut" style="margin:6px 0 12px">Borra partidos, estadísticas, copas, fichajes, asistencias y puntos (chat, Tribuna y Prode) y lleva los atributos de todas las cartas a 50. Se conservan los perfiles, las cartas, las skins elegidas y las cuentas.${s.desde?' Último reinicio: '+esc(fmtD(s.desde))+'.':''}</p><button class="btn red" data-a="cero">Arrancar desde cero…</button></div>
 <div class="pn pad"><h3 class="h3">Limpieza de inactivos</h3><p class="mut" style="margin:6px 0 12px">Jugadores que no aparecen en stream hace tiempo. Se marca "Presente hoy" en su ficha o al cargar un partido.</p><div class="fl" style="max-width:220px"><label for="ina">Días sin aparecer</label><input id="ina" type="number" min="1" value="${UI.ina}" data-ina="1"></div><div class="lst" style="margin-top:10px">${inactL().map(p=>`<div class="it"><span>${esc(p.nick)} · último: ${esc(fmtD(p.last||p.since))}</span><button class="btn sm red" data-a="kick" data-i="${p.id}">Retirar</button></div>`).join('')||'<span class="mut">Nadie inactivo.</span>'}</div></div>
 <div class="pn pad"><h3 class="h3">Cómo se forma la media de la carta</h3><p class="mut" style="margin:6px 0 12px">Cada jugador arranca con sus atributos base y sube con lo que hace en la cancha. Acá definís cuánto pesa cada cosa.</p><div class="grid g3">${nc('g','Tiro por gol',C.g)}${nc('a','Pase por asistencia',C.a)}${nc('mvp','Por MVP (regate y velocidad)',C.mvp)}${nc('pj','Físico por partido',C.pj,'0.01')}${nc('cs','Defensa por valla invicta',C.cs)}${nc('t','Físico por copa',C.t)}${nc('cap','Tope de mejora por atributo',C.cap,'1')}</div></div>
 <div class="pn pad"><h3 class="h3">Respaldo</h3><p class="mut" style="margin:6px 0 12px">Guardá una copia de todos los datos o recuperá una anterior.</p><div class="row"><button class="btn ghost" data-a="export">Descargar copia</button><label class="btn ghost">Cargar copia<input type="file" accept="application/json,.json" hidden id="imp"></label></div></div>
 </div></section>`;
}

/* ---------- vistas de detalle ---------- */
function viewTrophy(id){const t=by('trophies',id);if(!t)return;const c=by('comps',t.compId)||{name:'Copa',shape:'copa',tone:'oro'},cb=cl(t.clubId),ps=Object.values(P).filter(o=>o.trophies.includes(id));
 openModal(`<button class="x" data-a="close" aria-label="Cerrar">×</button><div class="eye">${esc(sg(t.seasonId))}${tGame(t)?' · '+esc(tGame(t).name):''}</div><h2 class="h2" style="margin:4px 0 14px">${esc(c.name)}</h2><div class="det"><div class="im">${t.photo?`<img src="${esc(img(t.photo))}" alt="Foto del recuerdo">`:`<div style="text-align:center;padding:20px">${tsvg(c.shape,c.tone).replace('class="ts"','class="ts" style="width:120px;height:140px"')}<div class="mut" style="margin-top:8px">Todavía no hay foto de este recuerdo.</div></div>`}</div>
 <div class="grid" style="gap:12px;align-content:start"><div><div class="eye">Campeón</div><div class="h3" style="font-size:28px">${t.clubId?dot(cb)+esc(cb.name):'La comunidad'}</div></div>${t.score?`<div><div class="eye">Final</div><div class="fee">${esc(t.score)}</div></div>`:''}${t.date?`<div><div class="eye">Fecha</div>${esc(fmtD(t.date))}</div>`:''}${t.mvpId?`<div><div class="eye">MVP de la final</div>${pLink(t.mvpId)}</div>`:''}</div></div>
 ${t.note?`<p style="font-size:18px;color:#d5dcf5;margin:16px 0 0">${ml(t.note)}</p>`:''}${ps.length?`<div style="margin-top:16px"><div class="eye" style="margin-bottom:8px">Plantel campeón</div><div class="row" style="gap:14px">${ps.map(o=>pLink(o.p.id,30)).join('')}</div></div>`:''}`,true)}
function viewNews(id){const n=by('news',id);if(!n)return;const pl=(n.pids||[]).filter(i=>by('players',i));
 openModal(`<button class="x" data-a="close" aria-label="Cerrar">×</button><span class="tag ${n.urgent?'red':'acc'}">${n.urgent?'Urgente · ':''}${esc(catN(n.cat))}</span> <span class="mut">${esc(fmtD(n.date))}</span><h2 class="h2" style="margin:10px 0 12px">${esc(n.title)}</h2>${n.cat==='rumor'&&n.rel!=null&&n.rel!==''?`<div class="mut" style="font:700 14px var(--disp);letter-spacing:.1em;text-transform:uppercase">Fiabilidad del rumor ${n0(n.rel)}%</div><div class="rel" style="max-width:260px;margin-bottom:14px"><i style="width:${Math.min(100,+n.rel||0)}%"></i></div>`:''}${n.photo?`<img src="${esc(img(n.photo))}" alt="" style="border-radius:10px;margin-bottom:14px;width:100%">`:''}<p style="font-size:18px;color:#d5dcf5;margin:0">${ml(n.body)}</p>${pl.length?`<div class="row" style="gap:14px;margin-top:16px">${pl.map(i=>pLink(i,30)).join('')}</div>`:''}`)}


/* ---------- extensión: roles, diario, inscripción, apoyo, premios ---------- */
const ROLES=[['','Sin rol'],['Capitán','Capitán'],['Crack','Crack'],['Pibe de oro','Pibe de oro'],['Villano','Villano oficial'],['Troll','Troll del vestuario'],['DT','DT de sillón'],['Promesa','Promesa']];
const TACS=[['','Sin táctica'],['4-4-2','4-4-2 Clásico'],['4-3-3','4-3-3 Ofensivo'],['3-5-2','3-5-2 Carrileros'],['5-3-2','5-3-2 Cerrojo'],['4-2-3-1','4-2-3-1 Moderno'],['1-0-9','1-0-9 Caos total']];
const tx=k=>(S.set.tx||{})[k]||(k===SUBS[0]?(curSeason()?sg(curSeason().id)+' · ':'')+'Inscripciones abiertas':k);
const SUBS=['Temporada 1 · Inscripciones abiertas','La sala de trofeos','Fichajes y cotizaciones','Las fichas de la comunidad','Todo lo que pasa en el mundo de la liga','Lo que se dice en el vestuario','Ser parte de la historia','Se decide en stream'];
const ROLES0='Capitán\nCrack\nPibe de oro\nVillano oficial\nTroll del vestuario\nDT de sillón\nPromesa';
const rolesL=()=>[['','Sin rol'],...(S.set.roles??ROLES0).split('\n').map(x=>x.trim()).filter(Boolean).map(x=>[x,x])];
const roleTxt=p=>p.role?' · '+esc(p.role.toUpperCase()):'';
function pitch(f){const r=(f||'').split('-').map(Number).filter(x=>x>=0);if(!r.length)return '';
 let d='<circle cx="100" cy="130" r="26" fill="none" stroke="#fff5"/><path d="M0 130h200" stroke="#fff5"/><circle cx="100" cy="240" r="7" fill="#fff"/>';
 r.forEach((n,i)=>{const y=r.length>1?200-i*150/(r.length-1):110;for(let j=0;j<n;j++)d+=`<circle cx="${((j+1)*200/(n+1)).toFixed(1)}" cy="${y.toFixed(1)}" r="8" fill="var(--acc)" stroke="#000" stroke-width="1.5"/>`});
 return `<svg viewBox="0 0 200 260" class="pit" role="img" aria-label="Táctica ${esc(f)}"><rect width="200" height="260" rx="10" fill="#0e4527"/>${d}</svg>`}
function carr(id){const m={};S.stats.filter(r=>r.playerId===id).forEach(r=>{const g=gameOf(r.seasonId),k=g?g.id:'x',o=m[k]=m[k]||{n:g?g.name:'Sin juego',gid:k,g:0,a:0,pj:0,t:0};o.g+=+r.g||0;o.a+=+r.a||0;o.pj+=+r.pj||0});
 S.trophies.forEach(t=>{const g=gameOf(t.seasonId);if(g&&m[g.id]&&S.stats.some(r=>r.playerId===id&&r.seasonId===t.seasonId&&r.clubId===t.clubId))m[g.id].t++});
 const L=Object.values(m),mx=Math.max(1,...L.map(x=>x.g));
 return `<div class="pn pad" style="grid-column:1/-1"><div class="eye">Carrera por juego</div>${L.length?L.map(x=>`<div class="tr"><div><b class="h3">${esc(x.n)}</b><div class="bar" style="width:100%;margin:8px 0 0"><i style="width:${Math.round(x.g/mx*100)}%"></i></div></div><span class="dl" style="font-size:17px">${x.pj} PJ · ${x.g} G · ${x.a} A${x.t?' · '+x.t+' 🏆':''}</span></div>`).join(''):'<div class="mut" style="margin-top:6px">Todavía no tiene estadísticas cargadas.</div>'}</div>`}
function facc(p){if(S.set.solo!==false)return '';const c=cl(p.clubId),rv=by('clubs',c.rival),an=autoNews().filter(x=>x.pid===p.id);
 return `<div class="grid g2" style="gap:14px;align-items:start"><div class="pn pad"><div class="eye">Táctica${p.tac?' · '+esc(p.tac):''}</div>${p.tac?pitch(p.tac):'<div class="mut" style="margin-top:6px">Todavía no eligió táctica.</div>'}${p.tnote?`<p class="mut" style="margin:8px 0 0">${ml(p.tnote)}</p>`:''}</div><div class="pn pad"><div class="eye">Facción</div><div class="h3" style="font-size:28px;margin-top:6px">${dot(c)}${esc(c.name)}</div>${c.lema?`<p class="q" style="font-size:20px;margin:10px 0">“${esc(c.lema)}”</p>`:''}${p.role?`<span class="tag acc">${esc(p.role)}</span>`:''}${rv?`<div class="eye" style="margin:14px 0 6px;color:var(--red)">Rival histórico</div><div class="h3">${dot(rv)}${esc(rv.name)}</div>`:''}</div>${carr(p.id)}${an.length?`<div class="pn pad" style="grid-column:1/-1"><div class="eye">En el diario</div>${an.map(x=>`<p style="margin:8px 0 0"><span class="tag acc">${esc(x.cat)}</span> ${esc(x.h)}</p>`).join('')}</div>`:''}</div>`}
const TPL=['Absurdo|{a} entró al estadio disfrazado de pingüino y exigió que lo traten como tal|El árbitro lo dejó jugar. Dicen que {b} ya le ofreció contrato.',
'Absurdo|Desfile de disfraces en el vestuario: {a} de reina, {b} de astronauta y nadie recuerda por qué|La comisión de disfraces pide más brillantina para la próxima fecha.',
'Absurdo|{a} juró que el pasto estaba embrujado y pidió cambiar de cancha|Su excusa duró 14 minutos. El chat, ni uno.',
'Absurdo|Se filtra el audio: {a} le habla a la pelota como si fuera su ex|{b} escuchó todo y pidió disculpas por reírse.',
'Absurdo|{a} apareció con peluca rosa, tacos de {b} y un gol de otro planeta|Pidieron antidoping. Dio positivo de carisma.',
'Absurdo|Tragedia en {c}: {a} festejó un gol que no era suyo|{b} reclama la autoría ante escribano.',
'Absurdo|{a} propone jugar con una sola bota para sentir más el juego|Su DT lo mira como quien mira un eclipse.',
'Polémica|Bomba: {a} quiere irse de {c} y {b} ya le ofreció un kiosco|El mercado está al rojo vivo. Las milanesas, también.',
'Polémica|Escándalo en {c}: {a} le robó la camiseta a {b} y duerme con ella|Hay testigos. Hay fotos. Hay vergüenza.',
'Polémica|El VAR revisa un penal de {a} desde hace {n} minutos y no hay veredicto|El chat ya votó. El VAR no escucha.',
'Polémica|Derbi caliente: {a} y {b} no se hablan desde el último sorteo|Ninguno quiere ser el primero en saludar.',
'Récord|Récord absurdo: {a} perdió {n} balones seguidos y lo festeja como un título|Su familia pidió que lo dejen tranquilo.',
'Chat|URGENTE: {a} promete dedicar su próximo gol a quien se suscriba primero|{b} ya avisó que se suscribe por si acaso. Faltan {m} para {t}.',
'Chat|Faltan {m} para {t}: el vestuario entero le pide al chat que se mueva|Cada sub acerca el sueño. Cada duda lo aleja.',
'Chat|{b} regaló una sub y {a} quedó en deuda moral hasta fin de temporada|En esta liga, lo que se da vuelve. Y rápido.',
'Chat|Lluvia de bits: la tapa de mañana es para quien más tire esta noche|{a} ya está practicando su cara de portada.',
'Chat|Ranking secreto: quien más bits done esta noche elige la táctica de {a}|{a} negocia desde hoy. Rumores de sobornos en empanadas.',
'Chat|Últimos cupos: solo {n} hinchas fundadores entran a la ficha dorada|Cuando se cierren, no vuelven. {b} ya apartó su lugar.',
'Chat|El chat le ganó a {a}: {t} se movió sola esta semana|Quedan {m}. Quien llegue tarde mira desde la tribuna.',
'Chat|{b} se suscribió para tener voz en el VAR de {a}|Su primer pedido: revisar el 2014.'].map(s=>s.split('|'));
const rng=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
function edition(){
 const E=Math.floor(Date.now()/216e5),R=rng(E*7919+13),sh=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 const g=S.goals[0],m=g?Math.max(1,(+g.max||0)-(+g.cur||0)):Math.ceil(R()*30)+5,t=g?g.title:'la meta de subs';
 const pl=sh(S.players.length?S.players:[{nick:'El misterioso'},{nick:'Un pibe del fondo'},{nick:'El nuevo'}]);
 const pick=sh([...sh(TPL.filter(x=>x[0]==='Chat')).slice(0,3),...sh(TPL.filter(x=>x[0]!=='Chat')).slice(0,5)]);
 const items=pick.map((x,i)=>{const a=pl[i%pl.length],b=pl[(i+1)%pl.length],c=by('clubs',a.clubId),n=Math.ceil(R()*40)+3;
  const f=s=>s.replace(/\{a\}/g,a.nick).replace(/\{b\}/g,b.nick).replace(/\{c\}/g,c?c.name:'su equipo').replace(/\{n\}/g,n).replace(/\{m\}/g,m).replace(/\{t\}/g,t);
  return{cat:x[0],h:f(x[1]),d:f(x[2])}});
 return{E,items,next:(E+1)*216e5-Date.now()}}
function autoNews(){const R=rng(Math.floor(Date.now()/216e5)*31+7),out=[];
 const all=[...S.players.map(p=>({n:p.nick,pid:p.id,c:p.clubId})),...S.signups.filter(s=>!s.pid).map(s=>({n:s.nick,c:''}))].slice(-6).reverse();
 all.forEach(x=>{const o=S.clubs.filter(k=>k.id!==x.c),k=o.length?o[Math.floor(R()*o.length)]:null,c=by('clubs',x.c),r=R();
  if(r<.4||!k)out.push({cat:'Bienvenida',pid:x.pid,h:`Llegó ${x.n} a la liga y el vestuario ya lo mira de reojo`,d:'Dicen que viene con hambre y sin saber dónde queda el baño.'});
  else if(r<.7)out.push({cat:'Fichaje',pid:x.pid,h:`${x.n} ${c?'deja '+c.name+' y ':''}suena fuerte en ${k.name}`,d:'Todavía no hay oficial, pero ya se habla de un contrato en servilletas.'});
  else out.push({cat:'Rumor',pid:x.pid,h:`Rumor: ${x.n} estaría negociando con ${k.name}`,d:`Fiabilidad ${Math.round(20+R()*70)}%. El chat no confirma ni desmiente.`})});
 return out}
const JT=[h=>`Abuelo Jorge asegura: ${h}`,h=>`“En mis tiempos también pasaba”: ${h}`,h=>`Última hora desde la mecedora: ${h}`,h=>`Jorge lo vio todo y opina: ${h}`,h=>`Escándalo en el barrio: ${h}`,h=>`El abuelo no lo puede creer: ${h}`];
const JD=['Fuentes cercanas al mate confirman la versión.','Jorge pidió silencio y subió el volumen de la radio.','Dicen que el abuelo ya lo anotó en su libretita.','El chat exige una investigación y un budín.','Se espera un comunicado oficial después de la siesta.','Jorge ordena que nadie toque el control remoto.'];
const EDI=['El fútbol se juega con el corazón, m’hijo, y el chat con el teclado.','Yo no digo que el árbitro robe, digo que mira para otro lado.','Antes se perdía con dignidad. Ahora se pierde con replay.','Un buen mate y un buen pase: lo demás es cuento.','Si no hay gol, que al menos haya anécdota.','Al que se queja del VAR, que se haga el crack primero.'];
const hsh=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return h};
function humorNews(){return (S.set.humor??DEF.humor).split('\n').map(x=>x.trim()).filter(Boolean).reverse().map(x=>{const h=hsh(x);return{cat:'Humor',h:JT[h%JT.length](x),d:JD[(h>>3)%JD.length]}})}
function dataNews(){const o=[],t=table('all','g')[0],p=t&&t.k>0?by('players',t.pid):null;if(p)o.push({cat:'Goleadores',h:`${p.nick} suma ${t.k} goles y Jorge ya le guarda la camiseta`,d:'El abuelo asegura que él también tenía pegada, pero en otra época.'});
 const f=[...S.transfers].sort((a,b)=>(b.date||'').localeCompare(a.date||''))[0],fp=f&&by('players',f.playerId);if(fp)o.push({cat:'Fichaje',h:`${fp.nick} firma por ${cl(f.to).name} y Jorge dice que él lo recomendó`,d:'Nadie le preguntó, pero igual lo anunció por la ventana.'});return o}
const curSeason=()=>S.seasons.find(x=>x.id===S.set.now)||S.seasons[S.seasons.length-1];
const CT={insc:['Inscripciones','#ffd60a'],mer:['Mercado','#2f6bff'],con:['Contratos','#ff3b30'],par:['Partidos','#ffffff'],liv:['Stream','#ff9f0a'],otr:['Otro','#98989f']};
const ct=e=>CT[e.type]||CT.otr,dI=(a,b)=>Math.round((new Date(a+'T12:00')-new Date(b+'T12:00'))/864e5);
const evOn=d=>S.cal.filter(e=>e.start<=d&&d<=(e.end||e.start));
function calNow(){const t=today(),v=[...S.cal].sort((a,b)=>a.start.localeCompare(b.start));return{on:v.filter(e=>e.start<=t&&t<=(e.end||e.start)),next:v.filter(e=>e.start>t)}}
function when(e){const t=today(),en=e.end||e.start;if(e.start<=t&&t<=en){const r=dI(en,t);return r?'En curso · termina en '+r+' d':'En curso · termina hoy'}const d=dI(e.start,t);return d>0?'Empieza en '+d+' d':'Terminó'}
function calStrip(){const{on,next}=calNow(),a=on[0]||next[0];if(!a)return '';return `<div class="row" style="margin-top:6px"><a class="cd" href="#calendario"><i></i><span>${esc(a.title)} · ${esc(when(a))}</span></a>${on.length&&next[0]?`<a class="cd nx" href="#calendario"><span>Después: ${esc(next[0].title)} · ${esc(when(next[0]))}</span></a>`:''}</div>`}
function pCal(){const now=new Date();UI.cal=UI.cal??(now.getFullYear()*12+now.getMonth());const y=Math.floor(UI.cal/12),m=UI.cal%12,f=new Date(y,m,1),off=(f.getDay()+6)%7,nd=new Date(y,m+1,0).getDate(),t=today(),sel=UI.cd||t,pd=n=>String(n).padStart(2,'0'),cells=[];
 for(let i=0;i<off;i++)cells.push('<span></span>');
 for(let d=1;d<=nd;d++){const iso=y+'-'+pd(m+1)+'-'+pd(d);cells.push(`<button class="cd2 ${iso===t?'td':''} ${iso===sel?'sl':''}" data-a="cday" data-d="${iso}"><b>${d}</b><span>${evOn(iso).slice(0,3).map(e=>`<i style="background:${ct(e)[1]}"></i>`).join('')}</span></button>`)}
 const{on,next}=calNow(),up=[...on,...next.slice(0,5)],se=evOn(sel);
 const row=e=>`<div class="rw pn pad ev" style="--c:${ct(e)[1]}"><span class="tag">${esc(ct(e)[0])}</span><h3 class="h3" style="margin:6px 0 2px">${esc(e.title)}</h3><div class="mut">${esc(fmtD(e.start))}${e.end&&e.end!==e.start?' → '+esc(fmtD(e.end)):''}</div><div class="dl up" style="margin-top:6px">${esc(when(e))}</div>${e.note?`<p class="mut" style="margin:6px 0 0">${ml(e.note)}</p>`:''}${pen('cal',e.id)}</div>`;
 return `<section>${st(lbl('calendario'),CAN&&editing?addB('cal','Nuevo evento'):'','Cuándo pasa cada cosa')}<div class="grid g2" style="align-items:start"><div class="pn pad"><div class="row" style="justify-content:space-between;margin-bottom:10px"><button class="btn sm ghost" data-a="calm" data-d="-1">←</button><h3 class="h3">${esc(f.toLocaleDateString('es-AR',{month:'long',year:'numeric'}))}</h3><button class="btn sm ghost" data-a="calm" data-d="1">→</button></div><div class="cal7">${['L','M','M','J','V','S','D'].map(x=>`<em>${x}</em>`).join('')}${cells.join('')}</div><div class="chips" style="margin-top:12px">${Object.values(CT).map(c=>`<span class="tag"><i class="cdt" style="background:${c[1]}"></i> ${c[0]}</span>`).join('')}</div></div><div class="grid" style="gap:12px"><div class="eye">${sel===t?'Hoy':esc(fmtD(sel))}</div>${se.length?se.map(row).join(''):'<div class="empty">Nada para este día. Tocá otro.</div>'}</div></div><h3 class="h3" style="margin:22px 0 10px">Ahora y lo que viene</h3>${up.length?`<div class="grid g3">${up.map(row).join('')}</div>`:empty('Todavía no hay eventos.','cal','Nuevo evento')}</section>`}
function pDiario(){const e=edition(),no=e.E-Math.floor(Date.UTC(2026,11,1)/216e5)+1,H=[...humorNews(),...dataNews()],ed=EDI[e.E%EDI.length],F=H[0]||e.items[0],rest=[...H.slice(1),...e.items.slice(0,H.length>3?1:4)];
 const art=(x,i)=>`<article class="np-a" style="--d:${(i*.07).toFixed(2)}s"><span class="np-k">${esc(x.cat)}</span><h3>${esc(x.h)}</h3><p>${esc(x.d)}</p>${x.cat==='Chat'?`<button class="btn sm ghost" data-a="copy" data-t="${esc(x.h)}" style="margin-top:8px;color:#1b1814;border-color:#1b1814">Mandar al chat</button>`:''}</article>`;
 return `<section class="np"><div class="np-top"><span>Año I · Nº ${no}</span><span>Precio: un saludo al chat</span><span>Nueva edición cada 6 h</span></div><h2 class="np-mast">El Bachero Diario</h2><div class="np-sub">Dirigido por Abuelo Jorge · desde la mecedora · BCO</div><div class="np-front"><div class="np-main"><span class="np-stamp">Última hora</span><h2>${esc(F.h)}</h2><p>${esc(F.d)}</p></div><aside class="np-ed"><div class="np-av">👴</div><h4>Editorial de Jorge</h4><p>“${esc(ed)}”</p><small>Abuelo Jorge, director</small></aside></div><div class="np-cols">${rest.map(art).join('')}</div><p class="np-foot">Cada idea cargada en Ajustes → Humor se vuelve una noticia de Jorge. ${CAN&&editing?'<a href="#ajustes" style="text-decoration:underline">Cargar humor</a>':''}</p></section>`}
function pDiarioOld(){const e=edition(),no=e.E-Math.floor(Date.UTC(2026,11,1)/216e5)+1,mm=Math.max(0,Math.floor(e.next/6e4)),[f,...r]=e.items,an=autoNews();
 const sc=x=>`<article class="sc"><div><span class="tag ${x.cat==='Chat'?'red':'acc'}">${esc(x.cat)}</span></div><h3>${esc(x.h)}</h3><p>${esc(x.d)}</p>${x.cat==='Chat'?`<button class="btn sm ghost" data-a="copy" data-t="${esc(x.h)}" style="align-self:flex-start">Mandar al chat</button>`:''}</article>`;
 return `<section><div class="mast"><span class="bco">BCO</span><b>${esc(lbl('diario'))}</b><span class="ed">Edición Nº ${no}<br>Nueva en ${Math.floor(mm/60)}h ${String(mm%60).padStart(2,'0')}m</span></div><div class="f1"><span class="tag ${f.cat==='Chat'?'red':'acc'}">${esc(f.cat)} · Tapa</span><h2>${esc(f.h)}</h2><p class="mut" style="font-size:19px;margin:0 0 12px">${esc(f.d)}</p>${f.cat==='Chat'?`<button class="btn sm" data-a="copy" data-t="${esc(f.h)}">Mandar al chat</button>`:''}</div>${an.length?`<div class="eye" style="margin:18px 0 8px">Última hora de la plantilla</div><div class="grid g3">${an.map(sc).join('')}</div>`:''}<div class="grid g3" style="margin-top:16px">${r.map(sc).join('')}</div><p class="mut" style="margin-top:14px">El diario cambia solo cada 6 horas con los jugadores y metas reales de la liga. Tus noticias manuales están en <a class="up" href="#noticias">${esc(lbl('noticias'))}</a>.</p></section>`}
function pInscr(){const L=[...S.signups];
 return `<section>${st(lbl('inscripcion'),CAN&&editing?addB('signup','Anotar jugador'):'',inscSt().open?'Inscripciones abiertas':'Inscripciones cerradas')}
 ${CAN&&editing?pastePanel():''}${convo2()}<div class="grid g2" style="align-items:start"><div class="pn pad"><div id="sgs"></div><div id="sgf"></div></div>
 <div class="pn pad"><div class="row" style="justify-content:space-between"><h3 class="h3">El hilo de la plantilla</h3><span class="tag acc">${L.length} inscriptos</span></div>${L.length?`<div class="tl" style="margin-top:14px">${L.map(s=>`<div class="ti ${s.st==='Confirmado'?'t-tro':''}"><time>${esc(s.st||'Pendiente')}</time><h4>${esc(s.nick)}${s.role?' · '+esc(s.role):''}</h4><p>${s.emoji?esc(s.emoji)+' ':''}${esc(s.real||'Sin nombre de personaje')} · ${esc(s.pos||'')}${s.pos==='DT'&&s.tac?' · '+esc(s.tac):''}${s.alt?' · '+esc(s.alt)+' cm':''}${s.note?'. '+esc(s.note):''}</p>${CAN&&editing?`<div class="row" style="margin-top:6px"><button class="btn sm ghost" data-a="edit" data-k="signup" data-i="${s.id}">Editar</button>${s.pid?'':`<button class="btn sm" data-a="mk" data-i="${s.id}">Pasar a jugador</button>`}</div>`:''}</div>`).join('')}</div>`:empty('Todavía no hay inscriptos. El primero queda en la historia.','signup','Anotar jugador')}</div></div></section>`}
function sgnSubmit(e){e.preventDefault();const v=i=>$('#'+i).value.replace(/\|/g,'/').trim()||'-',n=v('sg_n');
 if(dupNick(n,null)){$('#cmd').innerHTML='<div class="pn pad dn">Ese nombre ya está inscripto. Si sos vos, hablá con el DT en el chat.</div>';return}
 const p=v('sg_p'),t=v('sg_t'),c=`!inscribirme ${n} | ${p} | ${v('sg_c')} | ${v('sg_a')} | ${v('sg_f')} | ${v('sg_y')} | ${v('sg_r')||'Sin rol'} | ${v('sg_s')} | ${v('sg_q')} | ${v('sg_e')} | ${t==='-'?'Sin táctica':t}`;
 $('#cmd').innerHTML=`<div class="pn pad"><div class="eye">Pegá esto en el chat</div><div class="h3" style="margin:8px 0;word-break:break-word">${esc(c)}</div><button class="btn sm" type="button" data-a="copy" data-t="${esc(c)}">Copiar</button>${p==='DT'&&t!=='-'?pitch(t):''}</div>`}
function pApoyar(){const cl0=closeLeft(),G=S.goals,P2=S.perks;
 return `<section>${st(lbl('apoyar'),CAN&&editing?addB('perk','Nuevo beneficio')+' '+addB('goal','Nueva meta')+' <button class="btn sm" data-a="draw">🎁 Sorteo</button>':'','Ser parte de la historia')}
 ${cl0&&!cl0.over?`<div style="margin-bottom:16px"><span class="cd"><i></i><span>Ficha de fundador: cierra en ${cl0.d}d ${String(cl0.h).padStart(2,'0')}h</span></span></div>`:''}
 ${drawsHTML()}${G.length?`<div class="grid g2" style="margin-bottom:18px">${G.map(g=>{const p=Math.min(100,Math.round((+g.cur||0)/(+g.max||1)*100));return `<div class="pn pad rw"><div class="eye">Meta de la comunidad</div><h3 class="h3" style="margin:6px 0">${esc(g.title)}</h3><div class="fee">${n0(g.cur)} / ${n0(g.max)}</div><div class="rel" style="max-width:none;height:10px;margin:8px 0"><i style="width:${p}%"></i></div><div class="mut">${p>=100?'Meta cumplida. ':'Faltan '+n0((+g.max||0)-(+g.cur||0))+'. '}${g.reward?'Premio: '+esc(g.reward):''}</div>${pen('goal',g.id)}</div>`}).join('')}</div>`:''}
 ${P2.length?`<div class="grid g3" style="align-items:stretch">${P2.map(p=>{const left=p.cupos>0?Math.max(0,p.cupos-(+p.taken||0)):null,low=left!=null&&left/p.cupos<.3;return `<div class="tier rw ${p.star?'star':''}">${p.star?'<span class="tag acc" style="align-self:flex-start">Más elegido</span>':`<span class="tag" style="align-self:flex-start">${esc(p.kind||'')}</span>`}<h3 class="h3" style="font-size:30px">${esc(p.name)}</h3><div class="price">${esc(p.price||'')}</div><ul>${(p.perks||'').split('\n').filter(Boolean).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>${left!=null?`<div class="${low?'dn':'mut'}" style="font:700 15px var(--disp);letter-spacing:.08em;text-transform:uppercase;margin-top:auto">${left?`Quedan ${left} de ${p.cupos}`:'Agotado'}</div><div class="rel" style="max-width:none"><i style="width:${100-Math.round(left/p.cupos*100)}%"></i></div>`:''}${left===0?'':p.url?`<a class="btn" href="${esc(p.url)}" target="_blank" rel="noopener">Quiero este</a>`:`<button class="btn" data-a="copy" data-t="!apoyar ${esc(p.name)}">Pedilo en el chat</button>`}${pen('perk',p.id)}</div>`}).join('')}</div>`:empty('Cargá tus beneficios: suscripción, bits, donaciones.','perk','Nuevo beneficio')}
 ${CAN&&editing?`<div class="pn pad" style="margin-top:18px"><h3 class="h3">Guía para el stream (solo la ves vos)</h3><ul class="mut"><li>Escasez real: poné cupos limitados y actualizá cuántos se llevaron.</li><li>Meta visible: una barra que casi se llena empuja a completar la última parte.</li><li>Anclaje: mostrá primero el beneficio más caro; el del medio parece razonable.</li><li>Reciprocidad: regalá algo antes de pedir (una noticia con su nombre, una táctica elegida).</li><li>Reconocimiento público: nombralos en el diario y en pantalla apenas apoyan.</li><li>Fecha de cierre: que la ficha de fundador tenga límite de tiempo.</li></ul></div>`:''}</section>`}
function pPrem(){const N=Object.values(P).map(o=>({o,s:o.g*3+o.a*2+o.mvp*5+o.trophies.length*4})).sort((a,b)=>b.s-a.s).slice(0,5),mx=N[0]?N[0].s||1:1;
 return `<section>${st(lbl('premios'),CAN&&editing?addB('award','Nuevo premio'):'','Se decide en stream')}
 <h3 class="h3" style="margin-bottom:10px">Nominados según los números</h3>${N.length?`<div class="pn pad">${N.map((x,i)=>`<div class="tr"><div class="row"><span class="fee" style="color:var(--mut);width:30px">${i+1}</span>${pLink(x.o.p.id,40)}<span class="mut">${x.o.g} G · ${x.o.a} A · ${x.o.mvp} MVP · ${x.o.trophies.length} copas</span></div><div class="bar" style="width:120px"><i style="width:${Math.round(x.s/mx*100)}%"></i></div></div>`).join('')}</div>`:empty('Cuando haya estadísticas, aparecen los candidatos.')}
 <h3 class="h3" style="margin:22px 0 10px">Palmarés</h3>${S.awards.length?`<div class="grid g3">${S.awards.map(a=>{const p=by('players',a.playerId),hid=a.hide&&!UI['r'+a.id];return `<div class="aw rw ${UI['r'+a.id]?'rvl':''}">${tsvg('copon','oro')}<div class="eye" style="margin-top:8px">${esc(a.name)} · ${esc(seasonName(a.seasonId))}</div>${p?`<div class="${hid?'hid':''}" style="margin-top:8px;display:grid;justify-items:center;gap:6px">${av(p,64)}<div class="h3" style="font-size:30px">${esc(p.nick)}</div></div>${hid?`<button class="btn" data-a="rv" data-i="${a.id}" style="margin-top:10px">Abrir sobre</button>`:''}`:'<div class="h3" style="margin-top:10px">A definir en vivo</div>'}${a.note&&!hid?`<p class="mut" style="margin:8px 0 0">${ml(a.note)}</p>`:''}${pen('award',a.id)}</div>`}).join('')}</div>`:empty('Todavía no hay premios.','award','Nuevo premio')}</section>`}
function pSec(id){const x=by('sections',id);if(!x)return `<section>${empty('Esa sección no existe.')}</section>`;
 return `<section class="rw">${x.photo?`<img src="${esc(img(x.photo))}" alt="" style="max-height:120px;margin-bottom:12px;border-radius:12px">`:''}${st((x.icon?x.icon+' ':'')+x.title,CAN&&editing?`<button class="btn sm" data-a="edit" data-k="section" data-i="${x.id}">Editar</button>`:'')}<div class="pn pad" style="font-size:18px;color:#d5dcf5">${ml(x.body)||'<span class="mut">Sin contenido todavía.</span>'}</div></section>`}

/* ---------- formularios ---------- */
const OPT={roles:()=>rolesL(),games:()=>S.games.map(x=>[x.id,x.name]),games0:()=>[['','Sin juego'],...S.games.map(x=>[x.id,x.name])],clubs:()=>S.clubs.map(x=>[x.id,x.name]),clubs0:()=>[['','Libre / sin club'],...S.clubs.map(x=>[x.id,x.name])],comps:()=>S.comps.map(x=>[x.id,x.name]),seasons:()=>S.seasons.map(x=>[x.id,sg(x.id)]),players:()=>S.players.map(x=>[x.id,x.nick]),players0:()=>[['','—'],...S.players.map(x=>[x.id,x.nick])],clubsOpt:()=>[['','Sin equipo'],...S.clubs.map(x=>[x.id,x.name])],usersOpt:()=>[['','Sin cuenta vinculada'],...Object.entries((window.LIGA&&window.LIGA.users&&window.LIGA.users())||{}).map(([i,u])=>[i,(u.name||i)+(u.team?' · '+u.team:'')])]};
const lastSeason=()=>S.seasons.length?S.seasons[S.seasons.length-1].id:'';
const R1={req:1};
const FORMS={
 game:{t:'Juego',l:'games',f:[['name','Nombre del juego','text',{req:1,ph:'PES 2013'}],['year','Año o edición','text',{ph:'2012'}]],blank:()=>({})},
 club:{t:'Equipo',l:'clubs',f:[['name','Nombre del equipo','text',R1],['c1','Color principal','color'],['c2','Color secundario','color'],['lema','Lema de la facción','text'],['rival','Rival histórico','select','clubsOpt']],blank:()=>({c1:'#1f6fe5',c2:'#ffffff'})},
 comp:{t:'Copa o torneo',l:'comps',f:[['name','Nombre de la copa','text',{req:1,ph:'Copa Bachero'}],['shape','Forma del trofeo','select',SHAPES],['tone','Metal','select',TONES]],blank:()=>({shape:'copa',tone:'oro'})},
 cal:{t:'Evento',l:'cal',f:[['title','Título','text',{req:1,ph:'Inscripciones abiertas'}],['type','Tipo','select',[['insc','Inscripciones'],['mer','Mercado de fichajes'],['con','Contratos'],['par','Partidos'],['liv','Stream especial'],['otr','Otro']]],['start','Desde','date',R1],['end','Hasta (opcional)','date'],['note','Detalle','textarea']],blank:()=>({type:'insc',start:today()})},
season:{t:'Temporada',l:'seasons',f:[['name','Título (ej: Temporada 1)','text',{req:1,ph:'Temporada 1'}],['theme','Lugar o temática (ej: Estados Unidos)','text',{ph:'Estados Unidos',hint:'Se muestra así: Temporada 1 - Estados Unidos'}],['cupos','Cupos de jugadores (vacío = sin límite)','number'],['gameId','Juego (opcional)','select','games0']],blank:()=>({gameId:''})},
 player:{t:'Jugador',l:'players',f:[['nick','Apodo o nombre en el chat','text',R1],['real','Nombre del personaje (roleplay)','text'],['alt','Altura (cm)','number'],['foot','Pierna hábil','select',FOOT],['country','País o lugar del personaje','text'],['style','Estilo de juego / habilidad','text'],['emoji','Emoji de avatar (si no hay foto)','text'],['pos','Posición','select',POS],['num','Número de camiseta','number'],['b_vel','Velocidad base (1 a 99)','number',{hint:'Vacío = 50. Arquero: tiro=saque, pase=manos, regate=reflejos, defensa=posición. DT: velocidad=táctica, tiro=ataque, pase=motivación, regate=carisma, físico=experiencia.'}],['b_tir','Tiro base','number'],['b_pas','Pase base','number'],['b_reg','Regate base','number'],['b_def','Defensa base','number'],['b_fis','Físico base','number'],['age','Edad','number'],['clubId','Equipo actual','select','clubsOpt'],['since','En la comunidad desde','date'],['photo','Foto','photo'],['uid','Cuenta de la comunidad (esa persona puede cambiar su foto)','select','usersOpt'],['role','Rol en la liga','select','roles'],['tac','Táctica','select',TACS],['tnote','Notas de su táctica','textarea'],['quote','Frase que lo identifica','text'],['bio','Su historia','textarea'],['lineup','Puesto en la plantilla','select',[['','Automático por rendimiento'],['Titular','Titular fijo'],['Suplente','Suplente fijo'],['Reserva','Reserva fijo']]],['pname','Jugador que representa en el juego','text',{ph:'Ej: Ronaldo (Brasil)'}],['sup','Aporte a la comunidad','select',SUP],['pts','Puntos del chat (para canjear)','number'],['skin','Skin de carta','select',SKO],['last','Última vez en stream','date'],['fixed','Valor fijo (vacío para que se calcule solo)','number']],blank:()=>({pos:'DEL',since:today()})},
 stat:{t:'Estadística de temporada',l:'stats',f:[['playerId','Jugador','select','players',R1],['seasonId','Temporada','select','seasons',R1],['clubId','Equipo','select','clubsOpt'],['pj','Partidos jugados','number'],['g','Goles','number'],['a','Asistencias','number'],['mvp','Premios MVP','number'],['cs','Vallas invictas (def. y arqueros)','number']],blank:()=>({seasonId:lastSeason(),pj:0,g:0,a:0,mvp:0,cs:0})},
 trophy:{t:'Trofeo',l:'trophies',f:[['compId','Copa','select','comps',R1],['seasonId','Temporada','select','seasons'],['gameId','¿En qué juego lo ganaste?','select','games0'],['clubId','Equipo campeón (opcional, dejalo en "Sin equipo" si no usás equipos)','select','clubsOpt'],['date','Fecha','date'],['score','Resultado de la final','text',{ph:'3-1 vs Racing'}],['mvpId','MVP de la final','select','players0'],['photo','Foto del recuerdo','photo'],['note','Recuerdo o anécdota','textarea']],blank:()=>({seasonId:lastSeason(),date:today(),gameId:(gameOf(lastSeason())||{}).id||''})},
 transfer:{t:'Fichaje',l:'transfers',f:[['playerId','Jugador','select','players',R1],['from','Sale de','select','clubs0'],['to','Llega a','select','clubs',R1],['fee','Monto (en tu moneda)','number'],['seasonId','Temporada','select','seasons'],['date','Fecha','date'],['note','Comentario','textarea'],['setClub','Cambiar el equipo actual del jugador','check']],blank:()=>({seasonId:lastSeason(),date:today(),setClub:true})},
 news:{t:'Noticia',l:'news',f:[['title','Titular','text',R1],['cat','Categoría','select',CATS],['date','Fecha','date'],['urgent','Marcar como urgente','check'],['rel','Fiabilidad del rumor (0 a 100)','number',{hint:'Solo se muestra en rumores.'}],['pids','Jugadores involucrados','multi','players'],['photo','Foto (opcional)','photo'],['body','Texto','textarea',{rows:7}]],blank:()=>({cat:'fichaje',date:today(),pids:[]})},
 chapter:{t:'Capítulo',l:'chapters',f:[['playerId','Jugador','select','players',R1],['date','Fecha','date'],['title','Título','text',R1],['body','Texto','textarea',{rows:6}]],blank:()=>({date:today()})}
};
Object.assign(FORMS,{
 section:{t:'Sección del menú',l:'sections',f:[['title','Título del menú','text',R1],['icon','Emoji','text',{ph:'📜'}],['photo','Logo o imagen','photo'],['body','Contenido','textarea',{rows:9}]],blank:()=>({})},
 signup:{t:'Inscripción',l:'signups',f:[['nick','Nick de Twitch','text',R1],['pos','Posición','select',POS],['real','Nombre del personaje','text'],['alt','Altura (cm)','number'],['foot','Pierna hábil','select',FOOT],['country','País del personaje','text'],['style','Estilo de juego','text'],['quote','Frase del personaje','text'],['emoji','Emoji de avatar','text'],['photo','Foto o logo','photo'],['seasonId','Temporada','select','seasons'],['pname','Jugador que representa en el juego','text',{ph:'Ej: Ronaldo (Brasil)'}],['role','Rol','select','roles'],['tac','Táctica','select',TACS],['st','Estado','select',[['Pendiente','Pendiente'],['Confirmado','Confirmado'],['Titular','Titular (juega hoy)'],['Suplente','Suplente']]],['note','Nota','textarea']],blank:()=>({st:'Pendiente',seasonId:lastSeason(),pos:'DEL'})},
 perk:{t:'Beneficio',l:'perks',f:[['name','Nombre','text',R1],['kind','Tipo','select',[['Sub','Suscripción'],['Bits','Bits'],['Donación','Donación'],['Gratis','Gratis']]],['price','Precio o monto','text',{ph:'Sub Tier 3'}],['url','Link (opcional)','text'],['perks','Qué incluye (uno por línea)','textarea',{rows:5}],['cupos','Cupos totales (vacío = sin límite)','number'],['taken','Cupos ya tomados','number'],['star','Destacar como más elegido','check']],blank:()=>({kind:'Sub'})},
 goal:{t:'Meta',l:'goals',f:[['title','Meta','text',R1],['cur','Va por','number'],['max','Objetivo','number',R1],['reward','Premio al cumplirla','text']],blank:()=>({cur:0})},
 award:{t:'Premio',l:'awards',f:[['name','Premio','text',{req:1,ph:'Balón de Oro'}],['seasonId','Temporada','select','seasons'],['playerId','Ganador','select','players0'],['hide','Ocultar ganador hasta abrir el sobre','check'],['note','Nota','textarea']],blank:()=>({seasonId:lastSeason(),hide:true})}
});
const FO=f=>(f[2]==='select'||f[2]==='multi')?f[3]:null,FX=f=>((f[2]==='select'||f[2]==='multi')?f[4]:f[3])||{};
function fieldHTML(f,v){const [k,l,type]=f,opt=FO(f),x=FX(f),id='f_'+k;let inp='';
 if(type==='text')inp=`<input id="${id}" name="${k}" type="text" maxlength="160" value="${esc(v)}" placeholder="${esc(x.ph||'')}">`;
 else if(type==='number')inp=`<input id="${id}" name="${k}" type="number" step="any" value="${v==null?'':esc(v)}">`;
 else if(type==='date')inp=`<input id="${id}" name="${k}" type="date" min="2020-01-01" max="2100-12-31" value="${esc(v)}">`;
 else if(type==='color')inp=`<input id="${id}" name="${k}" type="color" value="${esc(v||'#ffffff')}">`;
 else if(type==='textarea')inp=`<textarea id="${id}" name="${k}" rows="${x.rows||4}" maxlength="4000">${esc(v)}</textarea>`;
 else if(type==='select'){const o=typeof opt==='string'?OPT[opt]():opt;inp=`<select id="${id}" name="${k}">${o.map(([a,b])=>`<option value="${esc(a)}" ${String(v??'')===a?'selected':''}>${esc(b)}</option>`).join('')}</select>`}
 else if(type==='check')return `<div class="fl"><label class="ck"><input name="${k}" type="checkbox" ${v?'checked':''}> ${esc(l)}</label></div>`;
 else if(type==='multi')inp=`<div class="mp">${OPT[opt]().map(([a,b])=>`<label><input type="checkbox" name="${k}" value="${esc(a)}" ${(v||[]).includes(a)?'checked':''}> ${esc(b)}</label>`).join('')||'<span class="mut">No hay jugadores todavía.</span>'}</div>`;
 else if(type==='photo')inp=`<div class="phr" data-ph="${k}"><span class="phv">${v?`<img src="${esc(img(v))}" alt="">`:'Sin foto'}</span><input type="hidden" name="${k}" value="${esc(v)}">${ASSETS?`<label class="btn ghost sm">Subir foto<input type="file" accept="image/*" hidden data-up="${k}"></label><button type="button" class="btn ghost sm" data-a="rmph" data-k="${k}">Quitar</button>`:'<small>Para subir fotos tenés que abrir la página con tu cuenta de editor.</small>'}</div>`;
 return `<div class="fl"><label for="${id}">${esc(l)}</label>${inp}${x.hint?`<small>${esc(x.hint)}</small>`:''}</div>`}
let FRM=null;
function openForm(kind,id,pre){
 const F=FORMS[kind],ex=id?by(F.l,id):null,val=ex?{...ex}:{...F.blank(),...(pre||{})};
 FRM={kind,id:ex?ex.id:null};
 openModal(`<button class="x" data-a="close" aria-label="Cerrar">×</button><div class="eye">${ex?'Editar':'Nuevo'}</div><h2 class="h2">${esc(F.t)}</h2><form class="fm" id="frm" novalidate>${F.f.map(f=>fieldHTML(f,val[f[0]])).join('')}<div class="row" style="justify-content:space-between;margin-top:6px"><div class="row"><button class="btn" type="submit">Guardar</button><button class="btn ghost" type="button" data-a="close">Cancelar</button></div>${ex?'<button class="btn red" type="button" data-a="del">Borrar</button>':''}</div><div id="ferr" class="dn" role="alert"></div></form>`);
 const first=$('#frm input[type=text],#frm select');first&&first.focus();
}
function submitForm(e){
 e.preventDefault();const F=FORMS[FRM.kind],f=e.target,o={};
 for(const fd of F.f){const k=fd[0],type=fd[2],x=FX(fd);
  if(type==='date'&&!f.elements[k].checkValidity()){$('#ferr').textContent='Fecha incompleta o fuera de rango: '+fd[1];return}
  if(type==='check')o[k]=f.elements[k].checked;
  else if(type==='multi')o[k]=$$(`input[name="${k}"]:checked`,f).map(i=>i.value);
  else if(type==='number'){const r=f.elements[k].value;o[k]=r===''?null:parseFloat(r)}
  else o[k]=f.elements[k].value.trim();
  if(x&&x.req&&(o[k]===''||o[k]==null)){$('#ferr').textContent='Completá: '+fd[1];return}
 }
 if(FRM.kind==='signup'&&dupNick(o.nick,FRM.id)){$('#ferr').textContent='Ese nombre ya está inscripto o es jugador.';return}
 if(FRM.kind==='player'&&S.players.some(p=>p.id!==FRM.id&&nk(p.nick)===nk(o.nick))){$('#ferr').textContent='Ya hay un jugador con ese nombre. Está en la lista de Jugadores (revisá los filtros).';return}
 if(FRM.kind==='match'){const bad=mEvents({evtxt:o.evtxt}).filter(e=>!e.ok);if(bad.length){$('#ferr').textContent='No entiendo la línea: '+bad[0].raw+' (revisá el nick y el tipo)';return}}
 const list=S[F.l];let rec;
 if(FRM.id){rec=list.find(x=>x.id===FRM.id);Object.assign(rec,o)}else{rec={id:uid(),...o};list.push(rec)}
 if(FRM.kind==='player'&&!FRM.id){const s=S.signups.find(x=>!x.pid&&nk(x.nick)===nk(rec.nick));if(s){s.pid=rec.id;s.st='Confirmado'}}
 if(FRM.kind==='transfer'){if(o.setClub&&o.to){const p=by('players',o.playerId);if(p)p.clubId=o.to}delete rec.setClub}
 if(FRM.kind==='stat'&&!rec.clubId){const p=by('players',rec.playerId);if(p)rec.clubId=p.clubId}
 closeModal();touch();toast('Guardado en tu borrador');
}
function cascade(kind,id){
 const rm=(l,fn)=>S[l]=S[l].filter(x=>!fn(x));
 if(kind==='player'){rm('stats',x=>x.playerId===id);rm('chapters',x=>x.playerId===id);rm('transfers',x=>x.playerId===id);S.news.forEach(n=>n.pids=(n.pids||[]).filter(i=>i!==id));S.trophies.forEach(t=>{if(t.mvpId===id)t.mvpId=''})}
 if(kind==='season'){rm('stats',x=>x.seasonId===id)}
 if(kind==='comp'){rm('trophies',x=>x.compId===id)}
}

/* ---------- modal, avisos y guardado ---------- */
function openModal(h,wide){const m=$('#modal');m.innerHTML=`<div class="mo" data-a="bg"><div class="md ${wide?'wide':''}" role="dialog" aria-modal="true">${h}</div></div>`;m.hidden=false}
function closeModal(){const m=$('#modal');m.hidden=true;m.innerHTML='';FRM=null}
let tt;function toast(t){const e=$('#toast');e.textContent=t;e.hidden=false;clearTimeout(tt);tt=setTimeout(()=>e.hidden=true,2600)}
let dtm;function touch(){dirty=true;clearTimeout(dtm);dtm=setTimeout(()=>ls.set('liga_draft',JSON.stringify({base:S.meta.updated,state:S})),400);render()}
const splitState=st=>{const o={};Object.keys(st).forEach(k=>{if(/^[A-Za-z0-9_]+$/.test(k)&&st[k]!==undefined)o[k]=JSON.stringify(st[k])});return o};
function dedupe(st){let n=0;Object.keys(st).forEach(k=>{if(!Array.isArray(st[k]))return;const seen=new Set();st[k]=st[k].filter(x=>{if(!x||typeof x!=='object'||!x.id)return true;if(seen.has(x.id)){n++;return false}seen.add(x.id);return true})});return n}
async function save(){
 if(!CAN||!FB){toast('Para guardar tenés que entrar con la cuenta de administrador');return}
 clearTimeout(dtm);const prev=S.meta.updated,dup=dedupe(S);
 S.meta.updated=Date.now();ls.set('liga_pending',String(S.meta.updated));
 const parts=splitState(S),changed={};Object.keys(parts).forEach(k=>{if(REMOTE[k]!==parts[k])changed[k]=parts[k]});
 try{toast('Guardando…');await FB.publish(changed,{expect:prev});
  REMOTE={...REMOTE,...changed};dirty=false;ls.del('liga_draft');ls.del('liga_pending');render();
  toast('Publicado: ya lo ven todos'+(dup?' ('+dup+' repetidos descartados)':''));return true}
 catch(e){S.meta.updated=prev;const c=e&&e.code;
  toast(c==='conflict'?'Otra sesión guardó antes. Recargá la página y repetí el cambio':c==='toobig'?'Hay demasiados datos o fotos en "'+e.key+'". Sacá alguna foto pesada':c==='permission-denied'||c==='not_admin'?'Firestore rechazó el guardado. Revisá las reglas y que estés con la cuenta de administrador':'No se pudo guardar. Tus cambios siguen en este borrador');return false}
}
async function seed(){
 if(seeding)return;seeding=true;
 try{const b=JSON.parse($('#data').textContent);['games','clubs','comps','seasons','players','stats','trophies','transfers','news','chapters','signups','perks','goals','awards','sections','cal','draws','matches'].forEach(k=>b[k]=b[k]||[]);
  const n=dedupe(b);if(await FB.publish(splitState(b),{seed:true}))toast('Listo: los datos de la liga ya están en la nube'+(n?' ('+n+' repetidos descartados)':''))}
 catch(e){console.error(e);toast('No se pudieron subir los datos iniciales')}
 seeding=false;
}
const maybeSeed=()=>{if(CAN&&LOADED&&!REMOTE.meta)seed()};
function onRemote(map){
 LOADED=true;REMOTE=map;if(!map.meta){maybeSeed();return}
 const sig=JSON.stringify(map);if(sig===LASTSIG)return;LASTSIG=sig;if(dirty)return;
 const nx={};Object.keys(map).forEach(k=>{try{nx[k]=JSON.parse(map[k])}catch(e){}});
 if(!nx.players||!nx.set)return;S=nx;fix();render();draftCheck();
}
function draftCheck(){
 if(!CAN||$('#restore'))return;const pend=ls.get('liga_pending'),dr=ls.get('liga_draft');if(!dr)return;
 if(pend&&String(S.meta.updated)===pend){ls.del('liga_draft');ls.del('liga_pending');return}
 let old=false;try{old=JSON.parse(dr).base!==S.meta.updated}catch(e){}
 const b=D.createElement('div');b.id='restore';b.className='sv';
 b.innerHTML='<span>Quedaron cambios sin publicar en este navegador'+(old?' (de una versión más vieja)':'')+'</span><button class="btn" data-a="restore">Recuperarlos</button><button class="btn ghost" data-a="dropdraft">Descartar</button>';D.body.appendChild(b);
}
async function doLogin(){try{await FB.login()}catch(e){console.error(e);toast('No se pudo iniciar sesión')}}
async function doLogout(){try{await FB.logout();toast('Saliste de tu cuenta')}catch(e){}}
const authBtn=()=>FB?(ME?`<button class="btn sm ghost" data-a="logout" title="${esc(ME.email||'')}">Salir</button>`:'<button class="btn sm ghost" data-a="login">Entrar con Google</button>'):'';
D.addEventListener('error',e=>{const g=e.target;if(g&&g.tagName==='IMG'&&/\/_blob\//.test(g.src||''))g.style.display='none'},true);
const RESET=':root{color-scheme:light;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}body{margin:0;font:14px system-ui,sans-serif}img{max-width:100%}[hidden]{display:none!important}';
async function upPhoto(file,kind){
 const max=kind==='bgimg'?1280:kind==='logo'?512:420,bm=await createImageBitmap(file),k=Math.min(1,max/Math.max(bm.width,bm.height)),c=D.createElement('canvas');
 c.width=Math.max(1,Math.round(bm.width*k));c.height=Math.max(1,Math.round(bm.height*k));const x=c.getContext('2d');
 if(kind!=='bgimg'&&/^image\/(png|webp|gif)$/.test(file.type)){x.drawImage(bm,0,0,c.width,c.height);const o=c.toDataURL('image/webp',.8);if(o.startsWith('data:image/webp'))return o}
 x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(bm,0,0,c.width,c.height);return c.toDataURL('image/jpeg',kind==='bgimg'?.7:.8);
}

/* ---------- acciones ---------- */
const ACT={art:t=>viewArt(t.dataset.i),logo:()=>logoMod(),crem:t=>{S.set.crest={...cr(),em:t.dataset.v};$('#crprev').innerHTML=crest(170)},crpre:t=>{S.set.crest={...cr(),...CPRE[+t.dataset.v]};logoMod()},crsave:()=>{closeModal();touch();toast('Logo guardado en tu borrador')},crdl:()=>dlCrest(),
 paste:()=>{const x=($('#pst').value||'').replace(/^\s*!inscribirme\s*/i,'').split('|').map(z=>z.trim()),g=i=>{const q=x[i]||'';return q==='-'||/^sin (rol|táctica)$/i.test(q)?'':q};if(!g(0)){toast('Comando vacío o mal pegado');return}if(dupNick(g(0),null)){toast('Ese nombre ya existe');return}S.signups.push({id:uid(),nick:g(0),pos:POS.some(z=>z[0]===g(1))?g(1):'DEL',real:g(2),alt:+g(3)||null,foot:g(4),country:g(5),role:g(6),style:g(7),quote:g(8),emoji:g(9),tac:g(10),st:'Pendiente',seasonId:lastSeason()});touch();toast('Inscripción cargada')},
 pts:t=>{const p=by('players',t.dataset.i);if(p){p.pts=(+p.pts||0)+ +t.dataset.n;touch()}},
 here:t=>{const p=by('players',t.dataset.i);if(!p)return;const r=mark(p);touch();toast(r?p.nick+' presente · racha '+r[1]+' · +'+r[0]+' pts':p.nick+' ya estaba presente')},
 live:()=>{S.set.days=S.set.days||[];const T=today();if(!S.set.days.includes(T))S.set.days.push(T);touch();toast('Stream de hoy abierto: se ven las rachas en riesgo')},
 roll:()=>openModal(`<button class="x" data-a="close" aria-label="Cerrar">×</button><div class="eye">Pasar lista</div><h2 class="h2">¿Quién está en stream?</h2><div class="mp" style="max-height:50vh;overflow:auto;margin-top:10px">${S.players.map(p=>{const o=P[p.id],on=(p.att||[]).includes(today());return `<label><input type="checkbox" name="rl" value="${p.id}" ${on?'checked disabled':''}> ${esc(p.nick)} ${o&&o.streak?'🔥'+o.streak:''}</label>`}).join('')||'<span class="mut">No hay jugadores.</span>'}</div><button class="btn" data-a="rollsave" style="margin-top:12px">Marcar presentes</button>`),
 rollsave:()=>{let n=0;$$('input[name=rl]:checked:not(:disabled)').forEach(i=>{const p=by('players',i.value);if(p&&mark(p))n++});closeModal();touch();toast(n+' presentes marcados')},
 redeem:t=>{const p=by('players',t.dataset.i),k=t.dataset.k;if(!p)return;if(k===''){p.skin='';touch();return}if(p.skin===k)return;const c=SKC[k],h=+p.pts||0;if(h<c){toast('Faltan '+(c-h)+' puntos');return}p.pts=h-c;p.skin=k;touch();toast('¡Skin canjeada!')},
 kick:t=>{if(!t.dataset.armed){t.dataset.armed=1;t.textContent='¿Seguro?';return}const id=t.dataset.i;S.players=S.players.filter(x=>x.id!==id);cascade('player',id);touch();toast('Jugador retirado')},
 draw:()=>openModal(`<button class="x" data-a="close" aria-label="Cerrar">×</button><div class="eye">Sorteo en vivo</div><h2 class="h2">Sortear</h2><div class="fl" style="margin:12px 0"><label for="pz">Premio</label><input id="pz" type="text" placeholder="Ficha dorada"></div><div id="spn" class="fee" style="font-size:44px;text-align:center;min-height:64px">—</div><p class="mut">Participan quienes estuvieron en stream hace menos de 14 días y los inscriptos confirmados. Quien apoya tiene más boletos.</p><button class="btn" data-a="spin">¡Sortear!</button>`),
 spin:t=>{const pl=drawPool();if(!pl.length){toast('Nadie en el pozo todavía');return}const pz=$('#pz').value.trim(),w=pl[crypto.getRandomValues(new Uint32Array(1))[0]%pl.length],el=$('#spn');t.disabled=true;let i=0;const iv=setInterval(()=>{el.textContent=pl[Math.floor(Math.random()*pl.length)];if(++i>32){clearInterval(iv);el.textContent='🏆 '+w;S.draws.push({id:uid(),date:today(),name:w,prize:pz});touch()}},80)},
 calm:t=>{UI.cal+=+t.dataset.d;render()},cday:t=>{UI.cd=t.dataset.d;render()},
 menu:t=>{const o=$('.hd').classList.toggle('open');t.setAttribute('aria-expanded',o);if(t.classList.contains('mb'))t.textContent=o?'✕ Cerrar':'☰ Menú'},
 claim:async t=>{const p=by('players',t.dataset.i);if(!p||!ME||!CAN)return;if(linkUid(p.id,ME.uid)){render();await save();toast('Carta vinculada a tu cuenta')}},
 rmlogo:()=>{S.set.logo='';touch()},
 copy:t=>{const x=t.dataset.t;(navigator.clipboard?navigator.clipboard.writeText(x):Promise.reject()).then(()=>toast('Copiado. Pegalo en el chat'),()=>toast('Copiá a mano: '+x.slice(0,70)))},
 mk:t=>{const s=by('signups',t.dataset.i);if(!s||s.pid)return;const p={id:uid(),nick:s.nick,pos:s.pos||'DEL',real:s.real,alt:s.alt,foot:s.foot,country:s.country,style:s.style,emoji:s.emoji,quote:s.quote,photo:s.photo,role:s.role,tac:s.tac,tnote:s.note,pname:s.pname,since:today()};S.players.push(p);s.pid=p.id;s.st='Confirmado';touch();toast('Ya es jugador')},
 rv:t=>{UI['r'+t.dataset.i]=1;render()},
 edit:t=>openForm(t.dataset.k,t.dataset.i),
 new:t=>openForm(t.dataset.k,null,t.dataset.k==='chapter'?{playerId:t.dataset.i}:null),
 trophy:t=>viewTrophy(t.dataset.i),news:t=>viewNews(t.dataset.i),
 close:()=>closeModal(),
 bg:(t,e)=>{if(e.target===t)closeModal()},
 f:t=>{UI[t.dataset.k]=t.dataset.v;render()},
 etoggle:()=>{editing=!editing;ls.set('liga_edit',editing?'1':'0');if(!editing&&location.hash==='#ajustes')location.hash='inicio';render()},
 login:()=>doLogin(),logout:()=>doLogout(),save:()=>save(),
 discard:()=>{ls.del('liga_draft');location.reload()},
 restore:()=>{try{const d=JSON.parse(ls.get('liga_draft'));S=d.state;fix();dirty=true;editing=true}catch(e){}const b=$('#restore');b&&b.remove();render()},
 dropdraft:()=>{ls.del('liga_draft');$('#restore')&&$('#restore').remove()},
 del:t=>{if(!t.dataset.armed){t.dataset.armed=1;t.textContent='¿Borrar de verdad?';return}
  const F=FORMS[FRM.kind],id=FRM.id;S[F.l]=S[F.l].filter(x=>x.id!==id);cascade(FRM.kind,id);closeModal();if(location.hash==='#jugador-'+id)location.hash='jugadores';touch()},
 rmph:t=>{const w=t.closest('[data-ph]');$('input[type=hidden]',w).value='';$('.phv',w).textContent='Sin foto'},
 reset:t=>{if(!t.dataset.armed){t.dataset.armed=1;t.textContent='Tocá otra vez para borrar todo';return}
  ['games','clubs','comps','seasons','players','stats','trophies','transfers','news','chapters','signups','perks','goals','awards','sections'].forEach(k=>S[k]=[]);S.meta.example=false;touch()},
 export:async()=>{if(!DL){toast('Descargas no disponibles en esta vista');return}
  try{await DL.save({filename:'liga-respaldo.json',data:new Blob([JSON.stringify(S,null,1)],{type:'application/json'})})}catch(e){toast('No se descargó')}}
};
/* ---------- arrancar desde cero ---------- */
function bajar(nombre,obj){const a=D.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(obj,null,1)],{type:'application/json'}));a.download=nombre;D.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
function desdeCero(){['matches','stats','trophies','transfers','draws'].forEach(k=>S[k]=[]);S.set.days=[];S.set.desde=today();const O=ONC();O.ov={};O.last='';
 S.players.forEach(p=>{Object.assign(p,{att:[],last:'',pts:0,fixed:0,lineup:'',veterano:true});AK.forEach(k=>p['b_'+k]=50)});ls.del('liga_tv');ls.del('liga_live')}
Object.assign(ACT,{
 cero:()=>{if(!CAN)return;openModal(`<button class="x" data-a="close" aria-label="Cerrar">×</button><div class="eye">No se puede deshacer</div><h2 class="h2">Arrancar desde cero</h2><p>Primero se baja un respaldo a esta computadora. Después se borran partidos, estadísticas, copas, fichajes, asistencias, puntos y el Prode.</p><div class="fl"><label for="cero_t">Escribí DESDE CERO para confirmar</label><input id="cero_t" type="text" autocomplete="off"></div><div id="ferr" class="dn"></div><button class="btn red" data-a="cerook" style="margin-top:12px">Bajar respaldo y reiniciar</button>`)},
 cerook:async t=>{if(!CAN)return;const err=x=>{const e=$('#ferr');if(e)e.textContent=x};
  if($('#cero_t').value.trim().toUpperCase()!=='DESDE CERO'){err('Escribí DESDE CERO tal cual');return}
  if(!window.PRODE||!PRODE.respaldo){err('La comunidad todavía no cargó. Esperá unos segundos y probá de nuevo');return}
  t.disabled=true;let nube;
  try{nube=await PRODE.respaldo();bajar('respaldo-antes-de-cero-'+today()+'.json',{liga:S,comunidad:nube})}catch(e){console.error(e);err('No se pudo hacer el respaldo. No se borró nada');t.disabled=false;return}
  try{await PRODE.reiniciar(nube)}catch(e){console.error(e);err('No se pudieron borrar los puntos de la comunidad (¿están publicadas las reglas nuevas?). La liga no se tocó');t.disabled=false;return}
  desdeCero();closeModal();touch();await save()}});
D.addEventListener('click',e=>{const t=e.target.closest('[data-a]');if(!t||!ACT[t.dataset.a])return;ACT[t.dataset.a](t,e)});
D.addEventListener('submit',e=>{if(e.target.id==='frm')submitForm(e);if(e.target.id==='sgn')sgnSubmit(e)});
D.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#modal').hidden)closeModal()});
D.addEventListener('input',e=>{const t=e.target;if(t.id==='q'){UI.q=t.value;$('#pgrid').innerHTML=pgrid(filterPlayers())}
 if(t.dataset.b==='dim'&&CAN){S.set.bg.dim=+t.value;applyTheme()}});
function filterPlayers(){let R=ranked();const q=UI.q.trim().toLowerCase();if(q)R=R.filter(o=>(o.p.nick+' '+(o.p.real||'')).toLowerCase().includes(q));if(UI.pos!=='all')R=R.filter(o=>o.p.pos===UI.pos);const so={value:(a,b)=>b.value-a.value,g:(a,b)=>b.g-a.g,a:(a,b)=>b.a-a.a,ovr:(a,b)=>b.ovr-a.ovr,n:(a,b)=>a.p.nick.localeCompare(b.p.nick)};return R.sort(so[UI.sort])}
D.addEventListener('change',e=>{const t=e.target;if(t.type!=='date'||!CAN||!t.dataset.s)return;e.stopImmediatePropagation();if(!t.checkValidity())return;S.set[t.dataset.s]=t.value;dirty=true;if(!t._bl){t._bl=1;t.addEventListener('blur',()=>{t._bl=0;setTimeout(()=>{const a=D.activeElement;if(!a||!/INPUT|TEXTAREA|SELECT/.test(a.tagName))touch()},350)},{once:true})}},true);
D.addEventListener('change',async e=>{const t=e.target,d=t.dataset;
 if(d.f){UI[d.f]=t.value;render();return}
 if(d.ina){UI.ina=Math.max(1,+t.value||30);render();return}
 if(!CAN)return;
 if(d.x!=null){S.set.tx=S.set.tx||{};S.set.tx[SUBS[d.x]]=t.value;touch();return}
 if(d.b3!=null){S.set.bg.t3d=t.checked;touch();return}
 if(d.s){S.set[d.s]=t.value;touch();return}
 if(d.l){S.set.labels[d.l]=t.value;touch();return}
 if(d.b){S.set.bg[d.b]=d.b==='dim'?+t.value:t.value;touch();return}
 if(d.rw){const q=d.rw.split('.'),x=parseFloat(t.value);if(q[1])S.set.rend[q[0]][q[1]]=isNaN(x)?DEF.rend[q[0]][q[1]]:x;else S.set.rend[q[0]]=isNaN(x)?DEF.rend[q[0]]:x;touch();return}
 if(d.cv){const x=parseFloat(t.value);S.set.card[d.cv]=isNaN(x)?DEF.card[d.cv]:x;touch();return}
 if(d.pl){const[p,k]=d.pl.split('.'),x=parseFloat(t.value),q=S.set.planilla=S.set.planilla||{};q[p]={...(q[p]||{})};if(isNaN(x))delete q[p][k];else q[p][k]=x;touch();return}
 if(d.v){const x=parseFloat(t.value);S.set.val[d.v]=isNaN(x)?DEF.val[d.v]:x;touch();return}
 if(t.id==='imp'&&t.files[0]){try{const j=JSON.parse(await t.files[0].text());if(!Array.isArray(j.players))throw 0;S=j;fix();touch();toast('Copia cargada en tu borrador')}catch(x){toast('Ese archivo no es una copia válida')}return}
 if(d.up&&t.files[0]){const w=t.closest('[data-ph]');$('.phv',w).textContent='Subiendo…';
  try{const id=await upPhoto(t.files[0],d.up);
   if(d.up==='logo'){S.set.logo=id;touch()}else if(d.up==='bgimg'){S.set.bg.img=id;S.set.bg.mode='image';touch()}else{$('input[type=hidden]',w).value=id;$('.phv',w).innerHTML=`<img src="${esc(img(id))}" alt="">`}}
  catch(x){$('.phv',w).textContent='No se pudo subir';toast('No se pudo subir la foto')}}
});

/* ---------- tema ---------- */
function applyTheme(){
 const s=S.set,b=s.bg,bg=$('#bg'),r=D.documentElement.style;
 r.setProperty('--acc',s.acc);r.setProperty('--red',s.red||'#ff3b30');r.setProperty('--blu',s.blue||'#2f6bff');r.setProperty('--act',lum(s.acc)>.55?'#161100':'#ffffff');
 let css;
 if(b.mode==='pitch')css='repeating-linear-gradient(90deg,#0b3a22 0 90px,#0e4527 90px 180px),#0b3a22';
 else if(b.mode==='color')css=`linear-gradient(160deg,${b.c1},${b.c2})`;
 else if(b.mode==='video'&&b.img)css=`linear-gradient(rgba(4,8,22,${b.dim/100}),rgba(4,8,22,${b.dim/100})),url("${img(b.img)}") center/cover`;
 else if(b.mode==='image'&&b.img)css=`linear-gradient(rgba(4,8,22,${b.dim/100}),rgba(4,8,22,${b.dim/100})),url("${img(b.img)}") center/cover`;
 else css='radial-gradient(900px 480px at 18% -8%,rgba(120,160,255,.38),transparent 62%),radial-gradient(800px 460px at 86% -6%,rgba(255,226,150,.24),transparent 62%),linear-gradient(180deg,#0a1230 0%,#070c1f 60%,#050f26 100%)';
 bg.style.background=css;bgFx();
}
const ytId=u=>{const m=/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/.exec(u||'');return m?m[1]:''};
const LIVE=()=>{const r=(a,b)=>a+Math.random()*(b-a),sh=n=>Array.from({length:n},()=>`${r(0,100).toFixed(1)}vw ${r(0,100).toFixed(1)}vh 0 ${r(0,1).toFixed(1)}px rgba(255,${Math.round(r(214,255))},${Math.round(r(120,255))},${r(.25,.8).toFixed(2)})`).join(',');
 return `<i class="tod"></i><i class="grain"></i><i class="glow"></i><div class="bpar"><i class="lb l1"></i><i class="lb l2"></i><i class="lb l3"></i></div><div class="ppar"><i class="pl3"></i></div><div class="ppar2"><i class="ptc" style="box-shadow:${sh(26)}"></i><i class="ptc" style="box-shadow:${sh(18)};animation-duration:31s;animation-delay:-9s"></i></div><i class="cmt"></i><i class="cmt c2"></i>`};
window.celebrate=(x,y)=>{window.bg3dKick&&window.bg3dKick();if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;x=x==null?innerWidth/2:x;y=y==null?innerHeight*.6:y;const C=['#ff3b30','#ffd60a','#2f6bff','#ffffff'];for(let i=0;i<34;i++){const e=D.createElement('i');e.className='cf';e.style.cssText=`left:${x}px;top:${y}px;background:${C[i%4]};--dx:${(Math.random()*2-1)*180|0}px;--dy:${60+Math.random()*140|0}px;--r:${(Math.random()*2-1)*720|0}deg`;D.body.appendChild(e);setTimeout(()=>e.remove(),1500)}};
if(!window.__bgl){window.__bgl=1;let q=0;addEventListener('scroll',()=>{if(q)return;q=1;requestAnimationFrame(()=>{q=0;const e=$('#bgv');if(e)e.style.setProperty('--sd',Math.min(1,scrollY/Math.max(1,D.documentElement.scrollHeight-innerHeight)).toFixed(3))})},{passive:true});D.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const b=$('#bgv');if(!b)return;b.style.setProperty('--px',(e.clientX/innerWidth-.5).toFixed(3));b.style.setProperty('--py',(e.clientY/innerHeight-.5).toFixed(3))},{passive:true})}
async function init3d(){
 const cv=$('#bg3d');if(!cv)return;let T;
 try{T=await import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js')}catch(e){console.warn('3D no disponible',e);return}
 let R;try{R=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true})}catch(e){return}
 const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 R.setPixelRatio(Math.min(devicePixelRatio||1,1.5));R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.05;R.setClearColor(0x000000,0);
 const sc=new T.Scene(),cam=new T.PerspectiveCamera(35,1,.1,60);cam.position.set(0,0,12);
 /* entorno de estudio con luces de colores: rojo, amarillo, azul y blanco */
 const pm=new T.PMREMGenerator(R),es=new T.Scene();es.background=new T.Color(0x070c1f);
 const pl=(c,i,w,h,x,y,z)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);es.add(m)};
 pl(0xffffff,10,10,3,0,7,2);pl(0xff3b30,6,3,8,-7,1,1);pl(0x2f6bff,7,3,8,7,1,1);pl(0xffd60a,5,8,3,0,-1,-7);pl(0xffffff,3,6,2,0,-6,4);
 sc.environment=pm.fromScene(es,.04).texture;
 const dl=new T.DirectionalLight(0xffffff,1.1);dl.position.set(4,6,6);sc.add(dl);
 const pr=new T.PointLight(0xff3b30,40,14);pr.position.set(-5,1,4);sc.add(pr);const pb=new T.PointLight(0x2f6bff,48,14);pb.position.set(5,1,4);sc.add(pb);
 const gold=new T.MeshStandardMaterial({color:0xffc62a,metalness:1,roughness:.2,envMapIntensity:1.5,side:T.DoubleSide}),dark=new T.MeshStandardMaterial({color:0x0b1436,metalness:.7,roughness:.25,envMapIntensity:1.2});
 const root=new T.Group(),spin=new T.Group(),tro=new T.Group(),orb=new T.Group();root.add(spin,orb);spin.add(tro);sc.add(root);
 const add=(g,m,y)=>{const o=new T.Mesh(g,m);o.position.y=y||0;tro.add(o);return o};
 add(new T.CylinderGeometry(1.25,1.4,.28,64),dark,.14);add(new T.CylinderGeometry(1.0,1.2,.22,64),gold,.39);add(new T.CylinderGeometry(.8,.95,.34,64),dark,.67);add(new T.CylinderGeometry(.62,.78,.2,64),gold,.94);
 const pf=[[0,1.04],[.3,1.04],[.26,1.25],[.2,1.5],[.17,1.8],[.24,2.0],[.34,2.12]];
 for(let i=0;i<=24;i++){const t=i/24;pf.push([.3+.95*Math.pow(Math.sin(t*Math.PI*.5),.75),2.1+t*1.6])}
 pf.push([1.27,3.72],[1.2,3.72],[1.16,3.55]);
 add(new T.LatheGeometry(pf.map(p=>new T.Vector2(p[0],p[1])),64),gold);
 add(new T.TorusGeometry(.3,.07,16,48),gold,1.75).rotation.x=Math.PI/2;
 add(new T.TorusGeometry(1.04,.04,12,80),gold,2.9).rotation.x=Math.PI/2;add(new T.TorusGeometry(1.215,.035,12,80),gold,3.38).rotation.x=Math.PI/2;
 const hd=(x,rz)=>{const o=add(new T.TorusGeometry(.62,.07,16,48,Math.PI),gold,3.0);o.position.x=x;o.rotation.z=rz};hd(.68,-Math.PI/2);hd(-.68,Math.PI/2);
 tro.position.y=-1.85;
 /* balones y anillos orbitales */
 const mkBall=()=>{const g=new T.IcosahedronGeometry(.28,1).toNonIndexed(),c=[];for(let f=0;f<g.attributes.position.count/3;f++){const d=f%5===0?.05:.95;c.push(d,d,d,d,d,d,d,d,d)}g.setAttribute('color',new T.Float32BufferAttribute(c,3));return new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.45,metalness:.1}))};
 const balls=[[2.5,.9,0,1.1],[3.0,-.7,1.2,.8],[3.5,.55,2.4,.6]].map(([r,sp,ph,tl])=>{const b=mkBall(),g=new T.Group();g.rotation.x=tl*.5;g.add(b);orb.add(g);return{b,g,r,sp,ph}});
 [[2.6,0xff3b30,1.2,0],[3.0,0x2f6bff,1.9,.4],[3.4,0xffd60a,.7,-.5]].forEach(([r,c,rx,ry])=>{const m=new T.Mesh(new T.TorusGeometry(r,.014,8,140),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.55,blending:T.AdditiveBlending,depthWrite:false}));m.rotation.set(rx,ry,0);orb.add(m)});
 const dot=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
 const glow=new T.Sprite(new T.SpriteMaterial({map:dot,color:0xffc62a,transparent:true,opacity:.5,blending:T.AdditiveBlending,depthWrite:false}));glow.scale.set(9,9,1);glow.position.z=-1.5;root.add(glow);
 const N=260,pp=new Float32Array(N*3),sp2=new Float32Array(N);for(let i=0;i<N;i++){pp[i*3]=(Math.random()-.5)*20;pp[i*3+1]=(Math.random()-.5)*13;pp[i*3+2]=(Math.random()-.5)*9-1;sp2[i]=.12+Math.random()*.3}
 const pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(pp,3));
 const pts=new T.Points(pg,new T.PointsMaterial({map:dot,color:0xffd77a,size:.16,transparent:true,opacity:.85,blending:T.AdditiveBlending,depthWrite:false}));sc.add(pts);
 /* poses por sección: x e y en fracción de la pantalla, s tamaño, rx/rz inclinación, sp giro */
 const POSE={inicio:{x:.6,y:-.05,s:1.2,rx:.12,rz:.04,sp:.5},jugadores:{x:-.62,y:0,s:1,rx:.3,rz:.32,sp:.4},goleadores:{x:.62,y:.02,s:1.05,rx:.25,rz:-.5,sp:.6},mercado:{x:-.6,y:.05,s:.85,rx:.1,rz:-.95,sp:.35},vitrina:{x:0,y:.02,s:1.45,rx:.06,rz:0,sp:.28},premios:{x:0,y:.08,s:1.5,rx:.1,rz:0,sp:.9},noticias:{x:.65,y:0,s:.9,rx:-.1,rz:.28,sp:.4},calendario:{x:-.65,y:-.02,s:.9,rx:-.25,rz:-.25,sp:.45},prode:{x:.62,y:0,s:1,rx:.3,rz:.6,sp:.55},comunidad:{x:-.62,y:0,s:.95,rx:.15,rz:.2,sp:.45},sorteo:{x:.62,y:0,s:.95,rx:.2,rz:-.2,sp:.7},def:{x:.62,y:0,s:.95,rx:.12,rz:.1,sp:.45}};
 const VAR=[[0,0],[.22,.3],[-.18,-.28],[.35,-.15]];
 let name='inicio',cur=null,kick=0,spinA=0,tt=0,sd=0,mx=0,my=0,tx=0,ty=0,hw=1,hh=1,last=performance.now();
 const fit=()=>{const w=innerWidth,h=innerHeight;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();hh=Math.tan(17.5*Math.PI/180)*12;hw=hh*cam.aspect};
 const tgt=()=>{const p=POSE[name]||POSE.def,v=VAR[Math.floor(tt/9)%VAR.length],m=cam.aspect<.85;return{x:m?0:p.x,y:m?.55:p.y,s:p.s*(m?.62:1),rx:p.rx+v[0],rz:p.rz+v[1]}};
 const upd=dt=>{const g=tgt();if(!cur||calm)cur={...g};else{const k=1-Math.exp(-dt*2.2);for(const q in g)cur[q]+=(g[q]-cur[q])*k}
  kick*=Math.exp(-dt*1.4);spinA+=dt*((POSE[name]||POSE.def).sp+kick);tx+=(mx-tx)*(1-Math.exp(-dt*4));ty+=(my-ty)*(1-Math.exp(-dt*4));
  root.position.set(cur.x*hw,cur.y*hh*2+Math.sin(tt*1.2)*.14,0);root.scale.setScalar(cur.s);root.rotation.set(cur.rx+ty*.14,0,cur.rz);
  spin.rotation.y=spinA+sd*Math.PI*2+tx*.35;
  balls.forEach(o=>{const a=tt*o.sp+o.ph;o.b.position.set(Math.cos(a)*o.r,Math.sin(a*1.3)*.4,Math.sin(a)*o.r);o.b.rotation.x+=dt*1.5;o.b.rotation.y+=dt});
  orb.rotation.y+=dt*.12;glow.material.opacity=.42+Math.sin(tt*1.5)*.1;
  const a=pg.attributes.position;for(let i=0;i<N;i++){let y=a.array[i*3+1]+sp2[i]*dt;if(y>6.5)y=-6.5;a.array[i*3+1]=y}a.needsUpdate=true;pts.position.x=-tx*.5;pts.position.y=-ty*.3};
 const off=()=>document.hidden||S.set.bg.t3d===false||D.body.classList.contains('paper');
 const draw=()=>{if(off())return;R.render(sc,cam)};
 const frame=now=>{requestAnimationFrame(frame);const dt=Math.max(0,Math.min(.05,(now-last)/1000));last=now;if(off())return;tt+=dt;upd(dt);R.render(sc,cam)};
 fit();addEventListener('resize',()=>{fit();draw()});
 addEventListener('scroll',()=>{sd=Math.min(1,scrollY/Math.max(1,D.documentElement.scrollHeight-innerHeight))},{passive:true});
 D.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5},{passive:true});
 window.bg3dPose=n=>{if(n===name)return;name=n;kick=calm?0:7;if(calm){upd(0);draw()}};
 window.bg3dKick=()=>{kick=Math.max(kick,9)};
 upd(0);R.render(sc,cam);cv.style.opacity=1;
 if(!calm)requestAnimationFrame(frame);
}
function bgFx(){const b=S.set.bg,h=$('#bgv');if(!h)return;{const c=$('#bg3d');if(c)c.style.display=b.t3d===false?'none':''}
 const calm=matchMedia('(prefers-reduced-motion:reduce)').matches||(navigator.connection&&navigator.connection.saveData),vid=/^https:\/\//.test(b.vid||'')?b.vid.trim():'';
 const key='';
 if(h.dataset.k!==key){h.dataset.k=key;
  if(key==='live'){h.innerHTML=LIVE();const hr=new Date().getHours();h.dataset.t=hr>=20||hr<6?'night':hr>=17?'dusk':'day'}
  else if(key){const y=ytId(vid),po=b.img?` poster="${esc(img(b.img))}"`:'';
   h.innerHTML=(y?`<iframe src="https://www.youtube-nocookie.com/embed/${y}?autoplay=1&mute=1&loop=1&playlist=${y}&controls=0&modestbranding=1&playsinline=1&rel=0&disablekb=1" allow="autoplay; encrypted-media" tabindex="-1" aria-hidden="true"></iframe>`:`<video src="${esc(vid)}" muted loop autoplay playsinline preload="auto"${po} onerror="this.remove()"></video>`)+'<i class="vd"></i>';
   const v=$('video',h);if(v){v.muted=true;v.play().catch(()=>{})}}
  else h.innerHTML=''}
 const d=$('.vd',h);if(d)d.style.background=`rgba(4,8,22,${(+b.dim||0)/100})`}

/* ---------- render ---------- */
const route=()=>{const h=location.hash.slice(1)||'inicio';if(h.startsWith('jugador-'))return{page:'jugadores',pid:h.slice(8)};if(h.startsWith('u-'))return{page:'perfil',uid:h.slice(2).replace(/[^\w-]/g,'')};if(h==='ajustes'&&CAN&&editing)return{page:'ajustes'};if(h.startsWith('sec-'))return{page:'seccion',sid:h.slice(4)};return{page:ROUTES.includes(h)?h:'inicio'}};
let lastKey='',lastTv='';
/* ===== partidos, diario automático e imágenes ===== */
const EVT={g:['Gol','⚽'],a:['Asistencia','👟'],mvp:['MVP','⭐'],cs:['Valla invicta','🧤'],am:['Amarilla','🟨'],ro:['Roja','🟥'],ec:['Gol en contra','🤦'],pa:['Penal atajado','🧤'],pe:['Penal errado','😬']};
const MRES=m=>(+m.gf||0)>(+m.ga||0)?'w':(+m.gf||0)<(+m.ga||0)?'l':'d';
const pick=(R,a)=>a[Math.floor(R()*a.length)];
function mEvents(m){const o=[];(m.evtxt||'').split('\n').forEach(l=>{l=l.trim();if(!l)return;const w=l.split(/\s+/),mn=w.length>2&&/^\d+'?$/.test(w[w.length-1])?parseInt(w.pop()):null,t=(w.pop()||'').toLowerCase(),q=w.join(' ').toLowerCase(),p=S.players.find(x=>x.nick.toLowerCase()===q)||(q&&S.players.find(x=>x.nick.toLowerCase().startsWith(q)));o.push({t,p,min:mn,raw:l,ok:!!(p&&EVT[t])})});return o}
function syncStats(){S.stats=S.stats.filter(r=>!r.auto);S.matches.forEach(x=>{if(!x.rival)x.rival='el rival';if(!x.date)return;(x.pids||[]).forEach(id=>{const p=by('players',id);if(!p)return;p.att=p.att||[];if(!p.att.includes(x.date))p.att.push(x.date);if(!p.last||p.last<x.date)p.last=x.date});S.set.days=S.set.days||[];if(!S.set.days.includes(x.date))S.set.days.push(x.date)});const m={};
 S.matches.forEach(x=>{const ev=mEvents(x).filter(e=>e.ok);new Set([...(x.pids||[]),...ev.map(e=>e.p.id)]).forEach(id=>{const p=by('players',id);if(!p)return;const k=id+'|'+x.seasonId,o=m[k]=m[k]||{id:'au'+k,auto:true,playerId:id,seasonId:x.seasonId,clubId:x.clubId||p.clubId,pj:0,g:0,a:0,mvp:0,cs:0,w:0,d:0,l:0,am:0,ro:0,ec:0};o.pj++;o[MRES(x)]++});
  ev.forEach(e=>{const o=m[e.p.id+'|'+x.seasonId];if(o&&e.t in o)o[e.t]++})});
 S.stats.push(...Object.values(m))}
FORMS.match={t:'Partido',l:'matches',f:[['date','Fecha','date',R1],['seasonId','Temporada (define el juego)','select','seasons'],['team','Equipo que usaste hoy (opcional)','text',{ph:'Colo Colo'}],['rival','Rival (opcional)','text',{ph:'Los Pibes FC'}],['gf','Goles a favor','number'],['ga','Goles en contra','number'],['pids','Quiénes jugaron','multi','players'],['evtxt','Eventos (uno por línea: jugador tipo minuto)','textarea',{rows:6,hint:'Tipos: g gol, a asistencia, mvp, cs valla invicta, am amarilla, ro roja, ec gol en contra, pa penal atajado, pe penal errado. Ejemplo: Nico g 23'}],['note','Qué pasó (detalle para la crónica)','textarea',{rows:4}]],blank:()=>({date:today(),seasonId:lastSeason(),gf:0,ga:0,pids:[]})};
OPT.matches0=()=>[['','Ninguno'],...S.matches.map(m=>[m.id,fmtD(m.date)+' vs '+(m.rival||'?')])];
FORMS.news.f.splice(2,0,['tone','Tono','select',[['pro','Profesional'],['abs','Absurda']]],['sub','Bajada (resumen corto)','text'],['matchId','Partido relacionado','select','matches0'],['quote','Declaración destacada','text'],['noauto','No generar imagen automática','check']);
FORMS.news.blank=()=>({cat:'resultado',date:today(),pids:[],tone:'pro'});
/* imágenes automáticas con sentido */
function aimg(k,o){const c=o.c1||'#1f6fe5',d=o.c2||'#0a1230',u='a'+(o.u||0),t=esc(o.t||''),s=esc(o.s||''),F='font-family="Barlow Condensed,Impact,sans-serif" font-weight="800"';
 const E={w:'🏆',l:'🌧️',d:'🤝',mvp:'⭐',ro:'🟥',am:'🟨',cs:'🧤',ec:'🤦',fich:'✍️',rum:'🕵️',pol:'🚨',hist:'📜',abs:o.e||'🤡',x:'📰'}[k]||'📰';
 let sc;
 if(k==='g')sc='<rect x="400" y="70" width="200" height="130" fill="#fff" fill-opacity=".12" stroke="#fff" stroke-width="6"/><path d="M400 100h200M400 130h200M400 160h200M440 70v130M480 70v130M520 70v130M560 70v130" stroke="#fff" stroke-opacity=".3"/><path d="M90 250Q250 80 470 150" stroke="#fff" stroke-dasharray="10 12" stroke-width="5" fill="none"/><text x="470" y="170" font-size="64" text-anchor="middle">⚽</text><text x="130" y="250" font-size="70" text-anchor="middle">🏃</text>';
 else if(k==='a')sc='<text x="130" y="230" font-size="76" text-anchor="middle">🏃</text><text x="500" y="200" font-size="76" text-anchor="middle">🎯</text><path d="M170 190Q320 60 460 170" stroke="#ffd60a" stroke-width="6" fill="none" stroke-dasharray="4 12" stroke-linecap="round"/><text x="320" y="110" font-size="60" text-anchor="middle">👟</text>';
 else{sc=`<circle cx="320" cy="150" r="95" fill="#fff" fill-opacity=".1"/><text x="320" y="190" font-size="120" text-anchor="middle">${E}</text>`;if(k==='abs')sc+='<text x="90" y="110" font-size="46" transform="rotate(-18 90 110)">🧉</text><text x="540" y="120" font-size="46" transform="rotate(16 540 120)">🐐</text><text x="520" y="250" font-size="40">🦆</text><text x="70" y="240" font-size="40">🍕</text>'}
 return `<svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${t}"><defs><linearGradient id="${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c}"/><stop offset="1" stop-color="${d}"/></linearGradient></defs><rect width="640" height="360" fill="url(#${u})"/><g fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="3"><circle cx="320" cy="150" r="130"/><path d="M0 40h640M0 300h640"/></g>${sc}<rect y="292" width="640" height="68" fill="#000" fill-opacity=".55"/><text x="24" y="336" font-size="36" fill="#fff" ${F}>${t}</text><text x="616" y="336" font-size="36" fill="#ffd60a" text-anchor="end" ${F}>${s}</text></svg>`}
const KMAP={fichaje:'fich',rumor:'rum',record:'mvp',polemica:'pol',historia:'hist'};
function nctx(n){const p=by('players',(n.pids||[])[0]||n.pid),c=p?cl(p.clubId):{},m=n.matchId&&by('matches',n.matchId);return{c1:c.c1,c2:c.c2,t:p?p.nick:(n.title||n.h||'').slice(0,26),s:n.sc||(m?m.gf+' - '+m.ga:''),e:n.e,u:hsh(String(n.id||n.title||'x'))}}
const kindOf=n=>{if(n.k)return n.k;const m=n.matchId&&by('matches',n.matchId);return n.tone==='abs'?'abs':n.cat==='resultado'?(m?MRES(m):'w'):KMAP[n.cat]||'x'};
const cover=n=>n.photo?`<img src="${esc(img(n.photo))}" alt="" loading="lazy">`:n.noauto?'':`<div class="aimg">${aimg(kindOf(n),nctx(n))}</div>`;
/* generadores de noticias */
const ABSM=[(p,r,n)=>[`${p} metió ${n} y exige que el árbitro revise si no fue una ilusión óptica`,`Testigos aseguran que ${p} festejó frente a la cámara equivocada. ${r} todavía busca el vestuario correcto.`],(p,r)=>[`Escándalo: ${p} habría pedido el balón del partido “para el museo personal”`,`Fuentes cercanas al mate confirman que ${r} no se enteró de nada hasta el lunes.`],(p,r)=>[`${p} jura que jugó contra ${r} con el control al revés y aun así lo ganó`,`El chat pide un test antidoping de budín. El afectado no lo desmintió.`],(p,r,n)=>[`Científicos estudian cómo ${p} hizo ${n} gol(es) sin mirar la pantalla`,`Según el informe, el 80% fue suerte y el otro 80% fue talento.`],(p,r)=>[`Piden que ${p} sea declarado patrimonio histórico tras el partido con ${r}`,`El abuelo Jorge ya pidió reunión con el intendente. Llevó facturas.`],(p,r)=>[`Insólito: ${p} se disculpó con ${r} después de ganar. Nadie entiende nada`,`“Es costumbre”, dijo. Después pidió un tutorial para festejar.`]];
const ABSP=[(p,s)=>[`${p} lleva ${s.g} goles y todavía no sabe cómo se activa el replay`,`Dicen que cada gol lo festeja con un baile distinto. El chat ya perdió la cuenta.`],(p,s)=>[`${p} suma ${s.a} asistencias y exige un porcentaje de cada gol`,`Su agente, un loro llamado Ernesto, negocia con el club.`],(p,s)=>[`Alarma en el vestuario: ${p} jugó ${s.pj} partidos sin pedir “un último” más`,`Los médicos hablan de un fenómeno inexplicable.`],(p,s)=>[`${p} fue visto entrenando de noche con una pelota y un casco de obra`,`Dice que el estadio es “un estado mental”.`]];
const QT=['“Yo solo pasaba por la cancha.”','“Si pierdo, fue lag.”','“Esto lo hice por la comunidad y por el postre.”','“No tengo nada que declarar, tengo hambre.”'];
function mCtx(m){const ev=mEvents(m).filter(e=>e.ok),cl_=m.clubId&&by('clubs',m.clubId),gm=m.comp?{name:m.comp}:gameOf(m.seasonId);return{ev,T:m.team||(cl_?cl_.name:'El equipo'),gm,res:MRES(m)}}
function proMatch(m){const R=rng(hsh(m.id)),{ev,T,gm,res}=mCtx(m),by_=t=>ev.filter(e=>e.t===t),nm=e=>e.p.nick+(e.min?` (${e.min}')`:''),gs=by_('g'),as=by_('a'),mv=by_('mvp')[0],cnt={};gs.forEach(e=>cnt[e.p.nick]=(cnt[e.p.nick]||0)+1);const top=Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0];
 const h=res==='w'?pick(R,[`${T} se quedó con el triunfo ${m.gf}-${m.ga} ante ${m.rival}`,`Victoria de ${T}: ${m.gf}-${m.ga} a ${m.rival}`]):res==='l'?`${m.rival} se impuso ${m.ga}-${m.gf} y dejó sin puntos a ${T}`:`${T} y ${m.rival} igualaron ${m.gf}-${m.ga}`;
 const P=[`${T} ${res==='w'?'venció a':res==='d'?'igualó con':'cayó ante'} ${m.rival} por ${m.gf} a ${m.ga}${gm?' en '+gm.name:''}${m.date?', el '+fmtD(m.date):''}.`,gs.length?`Los goles fueron de ${gs.map(nm).join(', ')}.`:'',top&&top[1]>=3?`${top[0]} se vistió de figura con ${top[1]} goles: hat-trick para la historia de la liga.`:top&&top[1]===2?`${top[0]} anotó un doblete clave.`:'',as.length?`Dieron asistencias ${as.map(nm).join(', ')}.`:'',mv?`La figura del partido fue ${mv.p.nick}, elegido MVP.`:'',by_('ro').length?`Hubo expulsión para ${by_('ro').map(nm).join(', ')}.`:by_('am').length?`Vieron la amarilla ${by_('am').map(nm).join(', ')}.`:'',by_('cs').length?`Valla invicta para ${by_('cs').map(e=>e.p.nick).join(', ')}.`:'',m.note||'',res==='w'?'Con este resultado el equipo suma confianza de cara a lo que viene.':res==='l'?'Habrá que ajustar piezas: la revancha ya se espera en el chat.':'Un punto que deja sabor a poco y a revancha.'].filter(Boolean);
 return{id:'mp'+m.id,date:m.date,cat:'resultado',catl:'Crónica',tone:'pro',k:gs.length?'g':res,h,sub:P[0],body:P.join('\n\n'),pids:[...new Set(ev.map(e=>e.p.id))].slice(0,4),sc:m.gf+' - '+m.ga,matchId:m.id}}
function absMatch(m){const R=rng(hsh(m.id)+9),{ev,res}=mCtx(m),pool=ev.length?ev.map(e=>e.p):S.players.filter(p=>(m.pids||[]).includes(p.id));if(!pool.length)return null;const g=ev.filter(e=>e.t==='g'),s=(g[0]||ev[0]||{}).p||pick(R,pool),n=ev.filter(e=>e.t==='g'&&e.p===s).length||m.gf||1,[h,b]=pick(R,ABSM)(s.nick,m.rival,n);
 return{id:'ma'+m.id,date:m.date,cat:'polemica',catl:'Absurdo',tone:'abs',k:'abs',e:pick(R,['🤡','🐐','🧉','🦆','🍕','👽']),h,sub:b,body:b+'\n\nDato inútil: el partido terminó '+m.gf+' a '+m.ga+' y nadie recuerda quién tenía el control 2.\n\nDeclaración: '+pick(R,QT)+' — '+s.nick,quote:pick(R,QT),pids:[s.id],sc:m.gf+' - '+m.ga,matchId:m.id}}
function absPlayers(){const E=Math.floor(Date.now()/216e5),R=rng(E*13+5),pl=S.players.filter(p=>P[p.id]&&P[p.id].pj>0);return [0,1].map(i=>{const p=pl.length?pl[Math.floor(R()*pl.length)]:null;if(!p)return null;const[h,b]=pick(R,ABSP)(p.nick,P[p.id]);return{id:'ap'+i+E+p.id,date:today(),cat:'humor',catl:'Absurdo',tone:'abs',k:'abs',e:pick(R,['🤡','🐐','🧉','🦆']),h,sub:b,body:b,pids:[p.id]}}).filter(Boolean)}
const ebtn=x=>x.man&&CAN&&editing?`<button class="btn sm" data-a="edit" data-k="news" data-i="${esc(x.id)}" style="margin-bottom:8px">✎ Editar</button>`:'';
const vmNews=()=>(window.__vm||[]).filter(m=>m.st==='ok').map(m=>{const d=m.at&&m.at.toDate?m.at.toDate().toISOString().slice(0,10):today(),w=m.ga>m.gb?m.na:m.gb>m.ga?m.nb:null,TN={g:'Gol',a:'Asistencia',y:'Amarilla',r:'Roja',o:'Gol en contra'},ev=String(m.evt||'').split('\n').map(l=>l.split('|')).filter(a=>a.length>=4).sort((x,y)=>(+x[0]||0)-(+y[0]||0)).map(a=>`${+a[0]||0}' ${TN[a[2]]||''} de ${a[3]} (${a[1]==='a'?m.na:m.nb})`);return{id:'vm'+m.id,date:d,cat:'resultado',catl:'Entre viewers',tone:'pro',k:w?'w':'d',h:w?`${w} se quedó con el partido: ${m.na} ${m.ga}-${m.gb} ${m.nb}`:`${m.na} y ${m.nb} igualaron ${m.ga}-${m.gb}`,sub:`${m.game||'Partido'}${m.comp?' · '+m.comp:''}, jugado entre viewers de la comunidad.`,body:[`${m.na} y ${m.nb} jugaron ${m.ga}-${m.gb}${m.game?' en '+m.game:''}${m.comp?' por '+m.comp:''}.`,ev.length?'Cómo se jugó: '+ev.join(' · ')+'.':'',m.mvp?`Figura del partido: ${m.mvp}.`:'',m.txt||'','Resultado confirmado por los dos jugadores.'].filter(Boolean).join('\n\n'),pids:[],sc:m.ga+' - '+m.gb}});
function diary(){const A=[...S.news.map(n=>({...n,man:true,catl:catN(n.cat),h:n.title,sub:n.sub||'',body:n.body||''}))];
 A.push(...vmNews());[...S.matches].sort((a,b)=>(b.date||'').localeCompare(a.date||'')).slice(0,14).forEach(m=>{A.push(proMatch(m));const x=absMatch(m);if(x)A.push(x)});A.push(...absPlayers(),...rivalNews());
 return A.sort((a,b)=>(b.date||'').localeCompare(a.date||'')||(b.man?1:0)-(a.man?1:0))}
function viewArt(id){const n=diary().find(a=>a.id===id);if(!n)return;const pl=(n.pids||[]).filter(i=>by('players',i));
 openModal(`<button class="x" data-a="close" aria-label="Cerrar">×</button><span class="tag ${n.urgent?'red':n.tone==='abs'?'':'acc'}">${n.urgent?'Urgente · ':''}${esc(n.catl)}</span> <span class="mut">${esc(fmtD(n.date))}${n.tone==='abs'?' · Sección absurda':''}</span><h2 class="h2" style="margin:10px 0 8px">${esc(n.h)}</h2>${n.sub?`<p class="mut" style="font-size:18px;margin:0 0 12px">${esc(n.sub)}</p>`:''}${n.cat==='rumor'&&n.rel!=null&&n.rel!==''?`<div class="mut" style="font:700 14px var(--disp);letter-spacing:.1em;text-transform:uppercase">Fiabilidad ${n0(n.rel)}%</div><div class="rel" style="max-width:260px;margin-bottom:14px"><i style="width:${Math.min(100,+n.rel||0)}%"></i></div>`:''}<div style="margin-bottom:14px">${cover(n)}</div>${n.quote?`<blockquote style="border-left:4px solid var(--acc);margin:0 0 14px;padding:4px 14px;font-size:20px;font-style:italic">${esc(n.quote)}</blockquote>`:''}${String(n.body||'').split(/\n\n+/).map(x=>`<p style="font-size:17px;color:#d5dcf5;margin:0 0 12px">${ml(x)}</p>`).join('')}${pl.length?`<div class="row" style="gap:14px;margin-top:16px">${pl.map(i=>pLink(i,30)).join('')}</div>`:''}${n.man&&CAN&&editing?`<div class="row" style="margin-top:18px"><button class="btn" data-a="edit" data-k="news" data-i="${esc(n.id)}">✎ Editar o borrar noticia</button></div>`:''}`)}
function viewNews(id){viewArt(id)}
function mList(){const L=[...S.matches].sort((a,b)=>(b.date||'').localeCompare(a.date||'')).slice(0,8);if(!L.length)return CAN&&editing?`<div class="np-res"><h4>Resultados</h4>${addB('match','Cargar primer partido')}</div>`:'';
 return `<div class="np-res"><h4>Resultados</h4>${L.map(m=>{const{ev,T,res}=mCtx(m),gl=ev.filter(e=>e.t==='g').map(e=>e.p.nick+(e.min?" "+e.min+"'":'')).join(', ');return `<div class="np-r"><b>${esc(T)} ${m.gf}-${m.ga} ${esc(m.rival)}</b> <span class="np-k">${{w:'Ganó',d:'Empató',l:'Perdió'}[res]}</span><div>${esc(fmtD(m.date))}${gl?' · ⚽ '+esc(gl):''}</div>${pen('match',m.id)}</div>`}).join('')}</div>`}
function pDiario(){const e=edition(),no=e.E-Math.floor(Date.UTC(2026,11,1)/216e5)+1,A=diary(),H=[...humorNews(),...dataNews()],ed=EDI[e.E%EDI.length],F=A[0]||H[0]||e.items[0],rest=[...A.slice(1),...(A.length?H:H.slice(1)),...(A.length>4?[]:e.items.slice(0,3))];
 const att=x=>x.id?`data-a="${x.man?'news':'art'}" data-i="${esc(x.id)}" style="cursor:pointer"`:'';
 const art=(x,i)=>`<article class="np-a" ${att(x)}>${ebtn(x)}<span class="np-k">${esc(x.catl||x.cat)}</span>${x.id?`<div class="aimg-w">${cover(x)}</div>`:''}<h3>${esc(x.h)}</h3><p>${esc(x.sub||x.d||'')}</p>${x.cat==='Chat'?`<button class="btn sm ghost" data-a="copy" data-t="${esc(x.h)}" style="margin-top:8px;color:#1b1814;border-color:#1b1814">Mandar al chat</button>`:''}</article>`;
 return `<section class="np"><div class="np-top"><span>Año I · Nº ${no}</span><span>Precio: un saludo al chat</span><span>Nueva edición cada 6 h</span></div><h2 class="np-mast">El Bachero Diario</h2><div class="np-sub">Dirigido por Abuelo Jorge · desde la mecedora · BCO</div><div class="np-front"><div class="np-main" ${att(F)}>${ebtn(F)}<span class="np-stamp">Última hora</span>${F.id?cover(F):''}<h2>${esc(F.h)}</h2><p>${esc(F.sub||F.d||'')}</p></div><aside class="np-ed"><div class="np-av">👴</div><h4>Editorial de Jorge</h4><p>“${esc(ed)}”</p><small>Abuelo Jorge, director</small></aside></div><div class="np-cols">${rest.map(art).join('')}</div>${mList()}<p class="np-foot">Las noticias que cargues y los partidos que registres aparecen acá solos, con imagen automática. ${CAN&&editing?addB('match','Nuevo partido')+' '+addB('news','Nueva noticia'):''}</p></section>`}

/* ===== identidad ABF: escudo, hero y gancho ===== */
const CRD={c1:'#ffd60a',c2:'#0a1230',em:'⚽',shape:'escudo',txt:'ABF'};
const CPRE=[{c1:'#ffd60a',c2:'#0a1230'},{c1:'#ff3b30',c2:'#1a0505'},{c1:'#35d07f',c2:'#04140b'},{c1:'#ff9f0a',c2:'#2b1500'},{c1:'#ffffff',c2:'#2f6bff'}];
const cr=()=>({...CRD,...(S.set.crest||{})});
function crest(sz,o){o={...cr(),...o};const id='c'+Math.random().toString(36).slice(2,7),D_={escudo:'M50 4 92 16v38c0 22-18 36-42 44C26 90 8 76 8 54V16z',circulo:'M50 4a46 46 0 1 0 .1 0z',hexa:'M50 3 90 26v48L50 97 10 74V26z',rombo:'M50 2 98 50 50 98 2 50z'}[o.shape]||'M50 4 92 16v38c0 22-18 36-42 44C26 90 8 76 8 54V16z';
 return `<svg class="crest" width="${sz}" height="${sz}" viewBox="0 0 100 100" role="img" aria-label="Escudo ${esc(o.txt)}"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${esc(o.c2)}"/><stop offset="1" stop-color="${esc(o.c1)}" stop-opacity=".55"/></linearGradient></defs><path d="${D_}" fill="url(#${id})" stroke="${esc(o.c1)}" stroke-width="4"/><path d="${D_}" transform="translate(8 8) scale(.84)" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.5"/><text x="50" y="56" font-size="38" text-anchor="middle">${esc(o.em)}</text><text x="50" y="80" font-size="19" font-weight="800" font-style="italic" text-anchor="middle" fill="${esc(o.c1)}" font-family="Barlow Condensed,Impact,sans-serif" letter-spacing="1">${esc(o.txt)}</text></svg>`}
function logoMod(){const o=cr();openModal(`<button class="x" data-a="close" aria-label="Cerrar">×</button><div class="eye">Identidad</div><h2 class="h2">Diseñá el escudo</h2><div class="row" style="align-items:flex-start;margin-top:12px"><div id="crprev">${crest(170)}</div><div class="fm" style="flex:1;min-width:220px"><div class="fl"><label>Forma</label><select data-cr="shape">${[['escudo','Escudo'],['circulo','Círculo'],['hexa','Hexágono'],['rombo','Rombo']].map(([a,b])=>`<option value="${a}" ${o.shape===a?'selected':''}>${b}</option>`).join('')}</select></div><div class="fl"><label>Siglas</label><input data-cr="txt" maxlength="4" value="${esc(o.txt)}"></div><div class="row"><input type="color" data-cr="c1" value="${esc(o.c1)}"><input type="color" data-cr="c2" value="${esc(o.c2)}"></div></div></div><div class="chips" style="margin:12px 0">${['⚽','🐶','🔥','👑','⭐','🦅','🧉','🐐','⚡','🦁'].map(e=>`<button class="chip" data-a="crem" data-v="${e}">${e}</button>`).join('')}</div><div class="eye">Paletas rápidas</div><div class="chips" style="margin:8px 0 14px">${CPRE.map((p,i)=>`<button class="chip" data-a="crpre" data-v="${i}" style="border-color:${p.c1}">${i+1}</button>`).join('')}</div><div class="row"><button class="btn" data-a="crsave">Guardar escudo</button>${DL?'<button class="btn ghost" data-a="crdl">Bajar PNG</button>':''}</div>`)}
D.addEventListener('input',e=>{const k=e.target.dataset&&e.target.dataset.cr;if(!k)return;S.set.crest={...cr(),[k]:e.target.value};const p=$('#crprev');if(p)p.innerHTML=crest(170)});
function dlCrest(){const s=crest(512).replace('<svg','<svg xmlns="http://www.w3.org/2000/svg"'),im=new Image();im.onload=()=>{const c=D.createElement('canvas');c.width=c.height=512;c.getContext('2d').drawImage(im,0,0);c.toBlob(b=>DL.save({filename:'escudo-abf.png',data:b}).catch(()=>toast('No se pudo descargar')))};im.src='data:image/svg+xml;charset=utf8,'+encodeURIComponent(s)}
function hero(){const cs=curSeason(),g=S.goals[0],cx=closeLeft(),ps=Object.values(P),gl=ps.reduce((s,o)=>s+o.g,0),nx=calNow().next[0],T=[];
 if(cs&&+cs.cupos)T.push(`🔥 Quedan ${Math.max(0,+cs.cupos-S.players.length)} cupos en ${esc(sg(cs.id))}`);if(cx&&!cx.over)T.push(`⏳ Inscripciones cierran en ${cx.d}d ${cx.h}h`);if(g)T.push(`🎯 Meta: faltan ${Math.max(0,(+g.max||0)-(+g.cur||0))} para ${esc(g.reward||'el premio')}`);if(nx)T.push(`📅 ${esc(nx.title)} · ${esc(when(nx))}`);T.push(`👴 Hoy sale una edición nueva del Diario: ¿quién será la tapa?`,`⚽ ${n0(gl)} goles ya son historia`,`🏆 Tu nombre puede ser el próximo en la vitrina`);
 const tk=rivT().concat(T).map(x=>`<span>${x}</span>`).join('');
 return `<section class="hero"><div class="hero-glow"></div><div class="hero-crest">${S.set.logo?`<img src="${esc(img(S.set.logo))}" alt="" width="150" height="150" style="object-fit:contain">`:crest(150)}</div><div class="eye" style="margin-top:8px">${cs?esc(sg(cs.id))+' · ':''}La liga ya empezó</div><h1 class="hero-t" aria-label="${esc(S.set.name)}">${[...S.set.name].map(c=>`<span>${esc(c)}</span>`).join('')}</h1><div class="hero-f">${esc(S.set.full||'')}</div><p class="hero-s">${esc(S.set.tag)}</p><div class="row" style="justify-content:center;margin-top:16px"><a class="btn pulse" href="#inscripcion">Reclamá tu ficha</a><a class="btn ghost" href="#diario">Leé el diario de hoy</a>${CAN&&editing?'<button class="btn sm ghost" data-a="logo">🎨 Diseñar escudo</button>':''}</div><div class="hstats"><div><b data-count="${S.players.length}">0</b><span>Jugadores</span></div><div><b data-count="${gl}">0</b><span>Goles</span></div><div><b data-count="${S.matches.length}">0</b><span>Partidos</span></div></div>${g?`<div class="gbar"><span>${esc(g.title)} · ${n0(g.cur)}/${n0(g.max)}</span><i><u style="width:${Math.min(100,100*(+g.cur||0)/(+g.max||1))}%"></u></i></div>`:''}<div class="tick" aria-hidden="true"><div class="tick-i">${tk}${tk}</div></div></section>`}
/* ===== competitividad y debate ===== */
const nkx=r=>(by('players',r.pid)||{}).nick||'?',rkx=m=>table('all',m).filter(r=>r.k>0&&by('players',r.pid));
function debateQ(){const G=rkx('g'),A=rkx('a'),E=Math.floor(Date.now()/864e5),R=rng(E*7+3),pl=S.players,q=[];
 if(G[0]&&A[0]&&G[0].pid!==A[0].pid)q.push(`¿Vale más el goleador ${nkx(G[0])} (${G[0].k} goles) o el asistidor ${nkx(A[0])} (${A[0].k} pases gol)?`);
 if(G[1])q.push(`¿${nkx(G[1])} le saca el trono a ${nkx(G[0])} hoy? Apuesten en el chat.`);
 if(pl.length>1){const a=pick(R,pl),b=pick(R,pl.filter(x=>x!==a));q.push(`Cara a cara: ${a.nick} vs ${b.nick}. ¿Quién la rompe esta noche?`)}
 q.push('¿El mejor es el que más goles mete o el que más partidos gana? Defiendan su postura.','Si hoy hubiera Balón de Oro, ¿quién se lo lleva y por qué?','¿Quién es el jugador más sobrevalorado de la liga? Con nombre y apellido.');return q[E%q.length]}
function arena(){const mk=(m,lab,ic,w)=>{const T=rkx(m);if(!T.length)return '';const a=T[0],b=T[1],gap=b?a.k-b.k:a.k,ch=T.slice(1).filter(r=>a.k-r.k<=2).slice(0,3);
 return `<div class="pn pad ar"><div class="eye">${ic} ${lab} · el trono</div><div class="ar-v"><div class="row" style="flex-wrap:nowrap">${pLink(a.pid,44)}<b class="ar-n">${a.k}</b></div>${b?`<span class="ar-vs">VS</span><div class="row" style="flex-wrap:nowrap">${pLink(b.pid,44)}<b class="ar-n">${b.k}</b></div>`:''}</div>${b?`<div class="ar-bar"><i style="width:${Math.round(100*a.k/((a.k+b.k)||1))}%"></i></div>`:''}<p class="mut" style="margin:8px 0 0">${b?(gap===0?'Empate en la cima: quien sume hoy se queda con el trono.':`${esc(nkx(a))} lidera por ${gap}. Para destronarlo, ${esc(nkx(b))} necesita ${gap+1} ${w} esta noche.`):`${esc(nkx(a))} está solo en la cima. ¿Quién se anima a perseguirlo?`}</p>${ch.length?`<div class="row" style="gap:6px;margin-top:8px">${ch.map(r=>`<span class="tag red">${esc(nkx(r))} a ${a.k-r.k}</span>`).join('')}</div>`:''}</div>`},d=debateQ();
 return `<section><div class="grid g2">${mk('g','Goleadores','⚽','goles')}${mk('a','Asistidores','👟','asistencias')}</div><div class="pn pad deb"><div class="eye">🔥 Debate del día · se renueva cada 24 h</div><h3 class="h3" style="margin:6px 0 12px;font-size:26px">${esc(d)}</h3><button class="btn sm" data-a="copy" data-t="${esc(d)}">Llevarlo al chat</button></div></section>`}
function rivT(){const T=rkx('g'),o=[];if(T[1]){const g=T[0].k-T[1].k;o.push(g?`🔥 ${nkx(T[0])} lidera por ${g}: ¿hoy lo alcanzan?`:`⚔️ ${nkx(T[0])} y ${nkx(T[1])} empatados en la cima`)}const A=rkx('a');if(A[0])o.push(`👟 ${nkx(A[0])} manda en asistencias con ${A[0].k}`);return o}
function rivalNews(){const T=rkx('g'),out=[];if(T.length<2)return out;const a=by('players',T[0].pid),b=by('players',T[1].pid),g=T[0].k-T[1].k,R=rng(Math.floor(Date.now()/216e5)*5+1),id=a.id+b.id+T[0].k+T[1].k;
 out.push({id:'rv'+id,date:today(),cat:'record',catl:'Duelo',tone:'pro',k:'mvp',h:g?`${a.nick} manda, pero ${b.nick} lo respira en la nuca: ${g} de diferencia`:`${a.nick} y ${b.nick} empatan en la cima de goleadores`,sub:`Con ${T[0].k} y ${T[1].k} goles, la pelea por el trono se define en el próximo stream.`,body:`${a.nick} suma ${T[0].k} goles y ${b.nick} ${T[1].k}. ${g?`Con ${g} de diferencia, un solo buen partido puede cambiarlo todo.`:'La tabla no se mueve y los nervios tampoco.'}\n\nEl chat ya tomó partido: cada gol de hoy puede cambiar el nombre en lo más alto. ¿Quién lo logra?`,pids:[a.id,b.id]});
 const[h,s]=pick(R,[[`${b.nick} exige revisar con lupa los goles de ${a.nick}`,'Dice que algunos “no cuentan por tener demasiado estilo”.'],[`${a.nick} denuncia que ${b.nick} entrena de madrugada con un casco de obra`,'El aludido respondió con un emoji de risa y un pedido de VAR.'],[`${b.nick} promete destronar a ${a.nick} “sin mirar la pantalla”`,'Los especialistas piden calma y empanadas.']]);
 out.push({id:'ra'+id,date:today(),cat:'polemica',catl:'Absurdo',tone:'abs',k:'abs',e:'🐐',h,sub:s,body:s+'\n\nEl chat divide opiniones y ya se arman bandos. Se aceptan apuestas en mates.',quote:pick(R,QT),pids:[a.id,b.id]});return out}
function render(){
 calc();applyTheme();if(/^#ov-/.test(location.hash)){ovr();return}const R=route(),ex=S.meta.example;
 const tvk=(ME?ME.uid:'')+'|'+editing+'|'+dirty+'|'+!!FB;if(R.page==='directo'&&lastKey==='directo'&&tvk===lastTv&&$('#redtv')){RED.mount();return}lastTv=tvk;
 const last=curSeason();
 const NAVG=[['ABF',['inicio','perfil','facciones','prensa','votaciones']],['La liga',['jugadores','diario','noticias','calendario','sorteo','envivo','goleadores','chat','mercado','vitrina','premios']],['Comunidad',['comunidad','prode','inscripcion','apoyar']],['Ayuda',['tutoriales']],['Universo (en construcción)',['ligas','equipos','torneos','directo','galardones']]],
 NAVI={perfil:['🪪','#30d158'],prensa:['🎬','#ff9f0a'],votaciones:['🗳️','#ffd60a'],ligas:['🪜','#ffd60a'],equipos:['🛡️','#2f6bff'],facciones:['⚔️','#bf5af2'],torneos:['🏟️','#ff9f0a'],directo:['📺','#9146ff'],galardones:['🏅','#ffd60a'],inicio:['🏠','#ffd60a'],jugadores:['👥','#2f6bff'],diario:['📰','#ff6b61'],noticias:['📣','#ff9f0a'],vitrina:['🏆','#ffd60a'],premios:['🥇','#ffd60a'],calendario:['📅','#5ac8fa'],sorteo:['🎲','#bf5af2'],envivo:['🔴','#ff453a'],chat:['📊','#30d158'],goleadores:['⚽','#30d158'],mercado:['💸','#64d2ff'],comunidad:['💬','#2f6bff'],prode:['🎯','#ff453a'],inscripcion:['📝','#ffd60a'],apoyar:['⭐','#ff9f0a'],tutoriales:['🧭','#5ac8fa']};
 let nvN=0;
 const nvL=r=>{const v=NAVI[r]||['•','#ffd60a'];return `<a href="#${r}" data-n class="${R.page===r?'on':''}" style="--c:${v[1]};--i:${++nvN}"><span class="nvi">${v[0]}</span><span class="nvt">${esc(lbl(r))}</span>${r==='comunidad'?'<em class="bdg" style="display:none"></em>':''}</a>`};
 const nvS=new Set(NAVG.flatMap(g=>g[1])),nvR=ROUTES.filter(r=>!nvS.has(r));
 const nav=NAVG.map(([g,rs])=>`<span class="nvg">${g}</span>`+rs.filter(r=>ROUTES.includes(r)).map(nvL).join('')).join('')+(nvR.length?`<span class="nvg">Más</span>`+nvR.map(nvL).join(''):'')+(S.sections.length?`<span class="nvg">Secciones</span>`:'')+S.sections.map(x=>`<a href="#sec-${x.id}" data-n class="${R.sid===x.id?'on':''}" style="--c:#7ea6ff;--i:${++nvN}">${x.photo?`<img src="${esc(img(x.photo))}" alt="">`:`<span class="nvi">${esc(x.icon||'📌')}</span>`}<span class="nvt">${esc(x.title)}</span></a>`).join('')+(CAN&&editing?`<span class="nvg">Administración</span><a href="#ajustes" data-n class="${R.page==='ajustes'?'on':''}" style="--c:#98989f;--i:${++nvN}"><span class="nvi">⚙️</span><span class="nvt">Ajustes</span></a>`:'');
 let body;
 try{body=R.pid?pFicha(R.pid):{...Object.fromEntries(['perfil','facciones','prensa','votaciones'].map(k=>[k,()=>window.ABF?ABF.view(k,R.uid||''):'<section><div class="empty">Cargando…</div></section>'])),...Object.fromEntries(['ligas','equipos','torneos','directo','galardones'].map(k=>[k,()=>window.RED?RED.view(k):'<section><div class="empty">Cargando…</div></section>'])),inicio:()=>hero()+(window.ABF?ABF.banner():'')+(window.RED?RED.banner():'')+commBanner()+(window.PRODE?PRODE.banner():'')+arena()+pHome(),vitrina:pVitrina,goleadores:()=>arena()+pGol()+torneos()+mmList(),mercado:pMerc,jugadores:pJug,sorteo:()=>pSorteo()+namesBox(),envivo:pVivo,chat:()=>pChat()+chatX()+(CAN&&editing?"<section><button class='btn' data-a='bulk'>Carga masiva de fichas</button></section>":''),noticias:pNews,ajustes:pSet,tutoriales:pTuto,comunidad:()=>window.COMM?COMM.view():'<section><div class="empty">Cargando comunidad…</div></section>',prode:()=>window.PRODE?PRODE.view():'<section><div class="empty">Cargando prode…</div></section>',diario:pDiario,inscripcion:pInscr,calendario:pCal,premios:pPrem,apoyar:pApoyar,seccion:()=>pSec(R.sid)}[R.page]()}catch(err){body=`<div class="empty">Algo salió mal al mostrar esta sección.</div>`;console.error(err)}
 const y=scrollY,key=R.page+(R.pid||'')+(R.uid||''),fresh=key!==lastKey;lastKey=key;
 D.title=S.set.name;window.bg3dPose&&window.bg3dPose(R.page==='ajustes'||R.page==='seccion'||R.page==='envivo'||R.page==='chat'?'def':R.page);$('#pgbg').dataset.p=R.page;D.body.classList.toggle('paper',R.page==='diario');
 $('#root').className=editing?'editing':'';
 $('#root').innerHTML=(ex?'<div class="ex">Datos de ejemplo. '+(CAN?'Borralos desde Ajustes cuando quieras cargar los tuyos.':'')+'</div>':'')
  +`<header class="hd"><div class="w hdin"><a class="bug" href="#inicio">${S.set.logo?`<img class="lg" src="${esc(img(S.set.logo))}" alt="">`:''}${S.set.logo?'':crest(32)}<b>${esc(S.set.name)}</b>${last?`<i>${esc(sg(last.id))}</i>`:''}</a><button class="btn sm ghost mb" data-a="menu" aria-expanded="false">☰ Menú</button><nav class="nav" aria-label="Secciones">${nav}</nav>${CAN?`<button class="btn sm ed ${editing?'on':''}" data-a="etoggle">${editing?'Salir de edición':'Editar'}</button>`:''}<span id="soc"></span>${authBtn()}</div></header><div class="w pres" id="pres"></div>`
  +`<main class="w pg ${fresh?'rv':''}">${body}</main><footer><div class="w">${esc(S.set.name)} · ${esc(S.set.tag)}</div></footer>`
  +(CAN&&dirty?`<div class="sv"><span>Tenés cambios sin publicar</span><button class="btn" data-a="save">Guardar y publicar</button><button class="btn ghost" data-a="discard">Descartar</button></div>`:'');
 $('#root').insertAdjacentHTML('beforeend',`<nav class="tabs">${[['inicio','🏠','Inicio'],['jugadores','⚽','Liga'],['prensa','🎬','Noticias'],['votaciones','🏆','Premios'],['perfil','🪪','Mi ABF']].map(([r,i,t])=>`<a href="#${r}" class="${R.page===r?'on':''}"><i>${i}</i>${t}${r==='comunidad'?'<em class="bdg" style="display:none"></em>':''}</a>`).join('')}<button data-a="menu"><i>⋯</i>Más</button></nav>${CAN&&editing?'<a class="gear" href="#ajustes">⚙ Personalizar</a>':''}<button class="helpfab" data-a="help" aria-label="Ayuda sobre esta sección" title="¿Necesitás ayuda?">?</button>`);scrollTo(0,y);window.COMM&&COMM.mount();window.PRODE&&PRODE.mount();window.RED&&RED.mount();window.ABF&&ABF.mount();
 if(!matchMedia('(prefers-reduced-motion:reduce)').matches)$$('[data-count]').forEach(el=>{const n=+el.dataset.count;if(!n)return;const t0=performance.now();const st=t=>{const k=Math.min(1,(t-t0)/900);el.textContent=n0(Math.round(n*(1-Math.pow(1-k,3))));if(k<1)requestAnimationFrame(st)};requestAnimationFrame(st)});
}
setInterval(()=>$$('[data-cd] span').forEach(e=>e.textContent=cdTxt()),30000);
D.addEventListener('change',e=>{if(e.target.id==='now'){S.set.now=e.target.value;touch()}if(e.target.id==='humor'){S.set.humor=e.target.value;touch()}});
addEventListener('hashchange',()=>{closeModal();render();scrollTo(0,0)});

D.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const c=e.target.closest&&e.target.closest('.pc');if(!c)return;const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.transform=`perspective(700px) rotateX(${(-y*14).toFixed(1)}deg) rotateY(${(x*14).toFixed(1)}deg) translateY(-6px)`});
D.addEventListener('pointerout',e=>{const c=e.target.closest&&e.target.closest('.pc');if(c&&!c.contains(e.relatedTarget))c.style.transform=''});
/* ---------- sorteo del 11 ---------- */
const SQF={'4-4-2':[1,4,4,2],'4-3-3':[1,4,3,3],'4-2-3-1':[1,4,2,3,1],'3-5-2':[1,3,5,2],'3-4-3':[1,3,4,3],'5-3-2':[1,5,3,2],'4-5-1':[1,4,5,1],'4-1-4-1':[1,4,1,4,1],'5-4-1':[1,5,4,1],'4-3-2-1':[1,4,3,2,1]};
const GR=['Titular','Suplente','Reserva'],GRL={Titular:'Titulares',Suplente:'Suplentes',Reserva:'Reserva'},PC={ARQ:'#ffd60a',DEF:'#4da3ff',MED:'#35d07f',DEL:'#ff6470'},INK=['#ffd60a','#ffffff','#ff6470','#4da3ff'];
const OWN=()=>CAN;function inscSt(){const{on,next}=calNow(),a=on.find(e=>e.type==='insc');return{open:!!a,ev:a||null,end:a?(a.end||a.start):'',next:next.find(e=>e.type==='insc')||null}}
function mkFrom(x){if(dupNick(x.nick,null))return{ok:0,msg:'Ese nick ya existe en la plantilla'};const id=uid(),p={id,nick:x.nick,pos:x.pos||'DEL',real:x.real,alt:x.alt,foot:x.foot,country:x.country,style:x.style,emoji:x.emoji,quote:x.quote,role:x.role,tac:x.tac,since:today()};if(x.id&&String(x.id).length>=20)p.uid=x.id;S.players.push(p);S.signups.push({id:uid(),nick:x.nick,pos:p.pos,real:x.real,role:x.role,emoji:x.emoji,st:'Confirmado',pid:id,seasonId:lastSeason()});touch();return{ok:1,pid:id}}
function linkUid(pid,u){const p=by('players',pid);if(!p||p.uid||!u)return false;p.uid=u;touch();return true}
/* Lectura segura de la base: el id lo pone siempre Firestore (un campo "id" guardado por un usuario no lo pisa) y se descartan ids con caracteres raros */
const safeId=i=>/^[\w-]{1,128}$/.test(i);
const rows=s=>s.docs.filter(d=>safeId(d.id)).map(d=>({...d.data(),id:d.id}));
window.LIGA={safeId,rows,linkUid,presentes:(uids,fecha)=>{const r=markAll(S.players.filter(p=>p.uid&&uids.includes(p.uid)),fecha);if(r.length)touch();return r.length},curSeasonId:()=>(curSeason()||{}).id||'',ficha:u=>(FIC&&FIC[u])||null,upPhoto,img,rendimiento:id=>(P[id]&&P[id].rendimiento!=null)?P[id].rendimiento:null,phHas:u=>PHR?!!PHO[u]:null,save,get ready(){return CAN&&LOADED&&!dirty},S:()=>S,P:()=>P,esc,ml,render:()=>render(),toast:t=>toast(t),insc:inscSt,mkFrom,dupNick:(n,i)=>dupNick(n,i),fmtD,get POS(){return POS},get FOOT(){return FOOT},get EMO(){return EMO},get TACS(){return TACS},rolesL:()=>rolesL()};
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
let RV=null,DR=null,DW=null,CHK='',CHV={};
const typesOf=f=>{const r=SQF[f],o=[];r.forEach((n,k)=>{const t=k===0?'ARQ':k===1?'DEF':k===r.length-1?'DEL':'MED';for(let i=0;i<n;i++)o.push(t)});return o};
function buildSlots(f,ids){const r=SQF[f],ty=typesOf(f),out=[];let c=0;
 r.forEach((n,k)=>{const y=k===0?90:72-(k-1)*(56/Math.max(1,r.length-2));for(let i=0;i<n;i++)out.push({t:ty[c++],x:Math.round((i+1)/(n+1)*1000)/10,y:Math.round(y*10)/10,id:null})});
 const left=[...ids];
 out.forEach(s=>{const j=left.findIndex(id=>{const p=by('players',id);return p&&p.pos===s.t});if(j>=0){s.id=left[j];left.splice(j,1)}});
 out.forEach(s=>{if(!s.id&&left.length)s.id=left.shift()});
 return out}
function ONC(){const s=S.set;s.once=s.once||{};const O=s.once;
 delete O.pr;delete O.pen;delete O.dry;if(O.cupo==null)O.cupo=ABFL.SORTEO.cupo;if(O.pn==null)O.pn=ABFL.SORTEO.partidosNuevo;
 O.form=SQF[O.form]?O.form:'4-4-2';O.off=O.off||{};O.ov=O.ov||{};O.dr=O.dr||[];O.plays=O.plays||[];O.notes=O.notes||'';
 const n=typesOf(O.form).length;
 if(!Array.isArray(O.slots)||O.slots.length!==n)O.slots=buildSlots(O.form,(O.slots||[]).map(x=>x&&x.id).filter(Boolean));
 return O}
const avail=()=>{const O=ONC();return Object.values(P).filter(o=>o.p.pos!=='DT'&&!O.off[o.p.id])};
const grp=o=>GR.includes(o.line)?o.line:'Reserva';
const ultimosStreams=()=>{const T=today();return [...new Set(S.set.days||[])].filter(d=>d<=T).sort().slice(-ABFL.SORTEO.streams)};
function pesoDe(o){const at=new Set(o.p.att||[]);return ABFL.pesoSorteo({asistencias:ultimosStreams().filter(d=>at.has(d)).length,prode:window.PRODE&&o.p.uid?PRODE.bonus(o.p.uid):0,rend:o.rendimiento||0})}
const esNue=o=>ABFL.esNuevo({since:o.p.since,pj:o.pj,veterano:o.p.veterano},S.set.desde,{partidosNuevo:ONC().pn});
const pct=o=>{const v=ONC().ov[o.p.id];return v!==undefined&&v!==''&&v!==null&&!isNaN(+v)?clamp(+v,0,100):pesoDe(o).total};
const WT=o=>Math.max(.002,pct(o)/100);
const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const lottery=(av,types,cupo=ONC().cupo)=>ABFL.sortear(av.map(o=>({id:o.p.id,pos:o.p.pos,peso:WT(o),nuevo:esNue(o)})),types,{cupo});
function chances(){const O=ONC(),av=avail(),ty=typesOf(O.form),key=O.form+'|'+O.cupo+'|'+av.map(o=>o.p.id+':'+WT(o).toFixed(3)+(esNue(o)?'n':'')).join(',');
 if(key===CHK)return CHV;
 const c={},N=1200;av.forEach(o=>c[o.p.id]=0);
 for(let r=0;r<N;r++)lottery(av,ty).forEach(id=>{if(id)c[id]++});
 Object.keys(c).forEach(k=>c[k]=Math.round(c[k]/N*100));CHK=key;CHV=c;return c}
const comoSorteo=()=>{const O=ONC();return `<p class="mut" style="margin:6px 0 0">Cada persona entra con un peso de 0 a 100: <b>20</b> de base, <b>5</b> por cada uno de los últimos 8 streams en los que estuvo (hasta 40), hasta <b>30</b> por el prode y hasta <b>10</b> por rendimiento. En cada sorteo hay <b>${O.cupo}</b> lugar${O.cupo===1?'':'es'} reservado${O.cupo===1?'':'s'} para gente nueva (menos de ${O.pn} partidos).</p>`};
function chgForm(O,f){if(!SQF[f])return;O.form=f;O.lock={};O.slots=buildSlots(f,O.slots.map(s=>s.id).filter(Boolean))}
function tapSlot(i){const O=ONC(),s=UI.sel;
 if(!s){UI.sel={k:'s',i};render();return}
 if(s.k==='s'){if(s.i===i){UI.sel=null;render();return}const a=O.slots[s.i],b=O.slots[i];[a.id,b.id]=[b.id,a.id];UI.sel=null;touch();return}
 if(s.k==='b'){O.slots[i].id=s.id;UI.sel=null;touch()}}

const PITCH=`<svg class="sq-pitch" viewBox="0 0 680 1050" preserveAspectRatio="none" aria-hidden="true">${Array.from({length:14},(_,i)=>`<rect x="0" y="${i*75}" width="680" height="75" fill="${i%2?'#1c8444':'#1f8f49'}"/>`).join('')}<g fill="none" stroke="rgba(255,255,255,.75)" stroke-width="4"><rect x="30" y="30" width="620" height="990"/><path d="M30 525H650"/><circle cx="340" cy="525" r="91.5"/><rect x="138.5" y="30" width="403" height="165"/><rect x="138.5" y="855" width="403" height="165"/><rect x="248.5" y="30" width="183" height="55"/><rect x="248.5" y="965" width="183" height="55"/><path d="M266.9 195A91.5 91.5 0 0 0 413.1 195"/><path d="M266.9 855A91.5 91.5 0 0 1 413.1 855"/><rect x="300" y="14" width="80" height="16"/><rect x="300" y="1020" width="80" height="16"/></g><circle cx="340" cy="525" r="6" fill="rgba(255,255,255,.8)"/></svg>`;
const strokePath=d=>{const q=d.p;if(!q||q.length<2)return '';const pl=q.map((a,i)=>(i?'L':'M')+a[0]+' '+a[1]).join(''),b=q[q.length-1],a=q[Math.max(0,q.length-6)],ang=Math.atan2(b[1]-a[1],b[0]-a[0]),L=28,sp=.5,
 h=`M${b[0]} ${b[1]}L${Math.round(b[0]-L*Math.cos(ang-sp))} ${Math.round(b[1]-L*Math.sin(ang-sp))}L${Math.round(b[0]-L*Math.cos(ang+sp))} ${Math.round(b[1]-L*Math.sin(ang+sp))}Z`,c=INK.includes(d.c)?d.c:INK[0];
 return `<path d="${pl}" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" opacity=".95"/><path d="${h}" fill="${c}"/>`};

function sqField(O,own){
 const toks=O.slots.map((s,i)=>{const o=s.id&&P[s.id],pk=UI.sel&&UI.sel.k==='s'&&UI.sel.i===i?' pk':'',pos=`style="left:${s.x}%;top:${s.y}%;--pc:${PC[s.t]}"`;
  if(RV&&i>=RV.n)return `<span class="sq-t ph" ${pos}><span class="sq-w"><span class="sq-a">?</span></span></span>`;
  if(!o)return `<button class="sq-t emp${pk}" data-i="${i}" ${pos} aria-label="Puesto libre de ${s.t}"><span class="sq-w"><span class="sq-a">+</span></span><b>${s.t}</b></button>`;
  const p=o.p;
  return `<button class="sq-t${pk}" data-i="${i}" style="left:${s.x}%;top:${s.y}%;--pc:${PC[p.pos]||'#fff'}" aria-label="${esc(p.nick)}"><span class="sq-w"><span class="sq-a">${phSrc(p)?`<img src="${esc(phSrc(p))}" alt="" referrerpolicy="no-referrer">`:esc(p.emoji||(p.nick||'?').slice(0,2).toUpperCase())}</span>${p.num?`<i class="sq-n">${esc(p.num)}</i>`:''}</span><b>${(O.lock||{})[i]?'🔒 ':''}${esc(p.nick)}<small style="display:block;font-size:9px;color:${p.pos!==s.t?'#ffb21f':'#cbd5ff'}">${p.pos!==s.t?'⚠ '+esc(p.pos||'?')+' en '+s.t:esc(p.pos||'')}</small></b></button>`}).join('');
 return `<div class="sq-field">${PITCH}${toks}<svg class="sq-dr${UI.sqd&&own?' on':''}" viewBox="0 0 680 1050" preserveAspectRatio="none">${O.dr.map(strokePath).join('')}</svg></div>`}

function pSorteo(){
 const O=ONC(),own=OWN(),av=avail(),CH=chances(),inF=new Set(O.slots.map(s=>s.id).filter(Boolean)),all=Object.values(P).filter(o=>o.p.pos!=='DT'),
  head=st(lbl('sorteo'),own?`<div class="row"><button class="btn" data-a="sqdraw">🎲 Sortear el 11</button><button class="btn ghost sm" data-a="sqend">🏁 Cerrar partido</button><button class="btn ghost sm" data-a="sqcopy">📋 Copiar 11</button></div>`:'','Armá el equipo por probabilidades');
 if(!all.length)return `<section>${head}<div class="empty">Todavía no hay jugadores. Cargalos en ${esc(lbl('jugadores'))} y volvé acá.</div></section>`;
 const filled=O.slots.filter(s=>s.id&&P[s.id]).length;
 const tools=own?`<div class="sq-tl"><select class="sel" data-o="form" aria-label="Formación">${Object.keys(SQF).map(f=>`<option value="${f}" ${O.form===f?'selected':''}>Formación ${f}</option>`).join('')}</select><button class="chip ${UI.sqd?'on':''}" data-a="sqdrawmode">✏️ Pizarra</button>${UI.sqd?INK.map(c=>`<button class="sq-sw ${(UI.sqc||INK[0])===c?'on':''}" style="background:${c}" data-a="sqcol" data-c="${c}" aria-label="Color"></button>`).join('')+`<button class="btn sm ghost" data-a="squndo">Deshacer</button><button class="btn sm ghost" data-a="sqclr">Borrar todo</button>`:''}</div><p class="mut" style="margin:8px 0 0;font-size:14px">${UI.sqd?'Dibujá flechas y movimientos con el dedo o el mouse sobre el campo.':'Tocá un jugador y después otro (o uno de la lista) para cambiarlos. Arrastralo para moverlo.'}</p>`:'';
 const notes=own?`<div class="pn pad"><div class="eye">Estrategia</div><h3 class="h3">Plan de juego</h3><textarea class="sq-note" data-o="notes" rows="3" placeholder="Ej: presionar alto, juego por la banda derecha, el 9 espera en el área…" aria-label="Plan de juego">${esc(O.notes)}</textarea></div>`:(O.notes?`<div class="pn pad"><div class="eye">Estrategia</div><p style="margin:6px 0 0">${ml(O.notes)}</p></div>`:'');
 const plays=own?`<div class="pn pad"><div class="eye">Pizarra</div><h3 class="h3">Tácticas guardadas</h3><p class="mut" style="margin:6px 0 10px">Guarda la formación, las posiciones, los dibujos y el plan para volver a usarlos.</p><div class="row"><input id="sqpn" class="sel" type="text" maxlength="40" placeholder="Nombre (ej: Presión alta)" aria-label="Nombre de la táctica"><button class="btn sm" data-a="sqsave">Guardar</button></div><div class="lst" style="margin-top:10px">${O.plays.map(x=>`<div class="it"><span>${esc(x.name)} · ${esc(x.form)}</span><span class="row"><button class="btn sm ghost" data-a="sqload" data-i="${x.id}">Cargar</button><button class="btn sm red" data-a="sqdelp" data-i="${x.id}">Borrar</button></span></div>`).join('')||'<span class="mut">Todavía no guardaste ninguna.</span>'}</div></div>`:'';
 const left=`<div>${sqField(O,own)}${chipsBar(O,own)}<div class="row" style="margin:10px 0 0;justify-content:space-between"><span class="tag acc">${esc(O.form)}</span><span class="mut">${filled}/${O.slots.length} en el campo · ${av.length} disponibles de ${all.length}</span></div>${tools}</div>${notes}${plays}`;
 let right;
 if(own){
  const probs=`<div class="pn pad"><div class="eye">Probabilidades</div><h3 class="h3">Cómo se arma la chance</h3>${comoSorteo()}${S.set.desde?'':'<p class="dn" style="margin:8px 0 0;font-size:14px">El cupo de nuevos empieza a funcionar cuando arranques la temporada desde cero (Ajustes).</p>'}<div class="grid g3" style="margin-top:12px"><div class="fl"><label for="sqcupo">Cupo de nuevos</label><input id="sqcupo" type="number" min="0" max="11" value="${O.cupo}" data-o="cupo"></div><div class="fl"><label for="sqpnv">Es nuevo con menos de (partidos)</label><input id="sqpnv" type="number" min="1" max="50" value="${O.pn}" data-o="pn"></div><div class="fl"><label for="sqbn">Cantidad de suplentes</label><input id="sqbn" type="number" min="0" max="12" value="${S.set.rend.bench}" data-o="bench"></div></div><p class="mut" style="margin:10px 0 0;font-size:14px">El % grande de cada jugador es su chance real de salir en el 11 con la formación elegida (se calcula simulando el sorteo). Podés ponerle a alguien un peso propio.</p></div>`;
  const row=o=>{const id=o.p.id,off=O.off[id],ch=off?0:(CH[id]||0),f=inF.has(id),bs=UI.sel&&UI.sel.k==='b'&&UI.sel.id===id;
   return `<div class="sq-r${off?' off':''}${bs?' pk':''}"><div class="sq-rh"><button class="sq-nm" ${!f&&!off?`data-a="sqbench" data-i="${id}"`:'disabled'}>${av_(o.p)}<span><b>${esc(o.p.nick)}${esNue(o)?' <em>NUEVO</em>':''}</b><small>${esc(o.p.pos||'')} · rend. ${rendTxt(o)} · media ${o.ovr}${f?' · <em>EN EL 11</em>':''}</small><small>${pesoTxt(o)}</small></span></button><div class="sq-ch"><b>${off?'—':ch+'%'}</b><span class="rel"><i style="width:${ch}%"></i></span></div></div><div class="sq-ct"><button class="chip ${off?'':'on'}" data-a="sqoff" data-i="${id}">${off?'No juega':'Juega'}</button><select class="sel" data-o="grp" data-i="${id}" aria-label="Grupo de ${esc(o.p.nick)}"><option value="">Grupo: auto</option>${GR.map(g=>`<option value="${g}" ${o.p.lineup===g?'selected':''}>Fijo: ${g}</option>`).join('')}</select><label class="sq-pc">Peso<input class="sel" type="number" min="0" max="100" data-o="ov" data-i="${id}" value="${O.ov[id]??''}" placeholder="${pesoDe(o).total}" aria-label="Peso propio de ${esc(o.p.nick)}"></label></div></div>`};
  const groups=GR.map(g=>{const L=all.filter(o=>grp(o)===g).sort(porRend);return `<div class="sq-gh"><div class="eye">${GRL[g]} · ${L.length}</div></div>${L.map(row).join('')||'<div class="mut">Nadie en este grupo.</div>'}`}).join('');
  right=`${probs}<div class="pn pad"><div class="eye">Plantel</div><h3 class="h3">Quién juega hoy</h3><p class="mut" style="margin:6px 0 0">Apagá a los que no están. Tocá el nombre de uno que está afuera para meterlo en el campo.</p>${groups}</div>`;
 }else{
  const out=av.filter(o=>!inF.has(o.p.id)).sort((a,b)=>GR.indexOf(grp(a))-GR.indexOf(grp(b))||b.rend-a.rend);
  right=`<div class="pn pad"><div class="eye">Sorteo</div><h3 class="h3">Cómo se arma la chance</h3>${comoSorteo()}</div><div class="pn pad"><div class="eye">Banco</div><h3 class="h3">Quedaron afuera</h3>${out.map(o=>`<div class="tr"><div class="row">${pLink(o.p.id,30)}<span class="tag">${esc(o.p.pos||'')}</span></div><span class="mut">${GRL[grp(o)]}</span></div>`).join('')||'<div class="mut" style="margin-top:8px">Nadie.</div>'}</div>`}
 return `<section>${head}<div class="sq"><div style="display:grid;gap:16px;align-content:start">${left}</div><div style="display:grid;gap:16px;align-content:start">${right}</div></div></section>`}
const av_=p=>`<span class="av" style="width:34px;height:34px;font-size:14px;background:linear-gradient(140deg,${PC[p.pos]||'#44507a'},#14305f)">${phSrc(p)?`<img src="${esc(phSrc(p))}" alt="" loading="lazy" referrerpolicy="no-referrer">`:esc(p.emoji||(p.nick||'?').slice(0,2).toUpperCase())}</span>`;

Object.assign(ACT,{
 sqdraw:()=>{if(!OWN()||RV)return;const O=ONC(),av=avail();if(!av.length){toast('No hay jugadores disponibles');return}
  const lk=O.lock||{},fixed=new Set(O.slots.filter((s,i)=>lk[i]&&s.id).map(s=>s.id)),free=O.slots.map((s,i)=>i).filter(i=>!(lk[i]&&O.slots[i].id)),res=lottery(av.filter(o=>!fixed.has(o.p.id)),free.map(i=>O.slots[i].t),Math.max(0,O.cupo-av.filter(o=>fixed.has(o.p.id)&&esNue(o)).length));free.forEach((i,j)=>O.slots[i].id=res[j]);O.last=today();UI.sel=null;UI.sqd=false;
  const miss=res.filter(x=>!x).length,n=O.slots.length;RV={n:0};render();
  const iv=setInterval(()=>{RV.n++;if(RV.n>=n){clearInterval(iv);RV=null;touch();toast(miss?'Faltan jugadores: '+miss+' puesto'+(miss>1?'s':'')+' sin cubrir':'¡11 sorteado!')}else render()},300)},
 sqoff:t=>{if(!OWN())return;const O=ONC(),id=t.dataset.i;if(O.off[id])delete O.off[id];else{O.off[id]=1;O.slots.forEach(s=>{if(s.id===id)s.id=null})}touch()},
 sqbench:t=>{if(!OWN())return;const id=t.dataset.i,s=UI.sel,O=ONC();
  if(s&&s.k==='s'){O.slots[s.i].id=id;UI.sel=null;touch();return}
  UI.sel=s&&s.k==='b'&&s.id===id?null:{k:'b',id};render()},
 sqdrawmode:()=>{if(!OWN())return;UI.sqd=!UI.sqd;UI.sel=null;render()},
 sqcol:t=>{UI.sqc=t.dataset.c;render()},
 squndo:()=>{const O=ONC();O.dr.pop();touch()},
 sqclr:()=>{const O=ONC();if(!O.dr.length)return;O.dr=[];touch()},
 sqcopy:()=>{const O=ONC(),ln=t=>O.slots.filter(s=>s.t===t&&s.id&&P[s.id]).map(s=>P[s.id].p.nick).join(', '),
  txt='11 inicial ('+O.form+')\n'+[['ARQ','Arquero'],['DEF','Defensas'],['MED','Medios'],['DEL','Delanteros']].filter(([t])=>ln(t)).map(([t,l])=>l+': '+ln(t)).join('\n'),
  ok=()=>toast('11 copiado'),fb=()=>{const a=D.createElement('textarea');a.value=txt;D.body.appendChild(a);a.select();try{D.execCommand('copy');ok()}catch(e){toast('No se pudo copiar')}a.remove()};
  try{navigator.clipboard.writeText(txt).then(ok,fb)}catch(e){fb()}},
 sqsave:()=>{if(!OWN())return;const O=ONC(),el=$('#sqpn'),n=((el&&el.value)||'').trim().slice(0,40);if(!n){toast('Ponele un nombre a la táctica');return}
  O.plays.push({id:uid(),name:n,form:O.form,slots:O.slots.map(s=>({...s})),dr:JSON.parse(JSON.stringify(O.dr)),notes:O.notes});touch();toast('Táctica guardada')},
 sqload:t=>{if(!OWN())return;const O=ONC(),x=O.plays.find(q=>q.id===t.dataset.i);if(!x||!SQF[x.form])return;
  O.form=x.form;O.slots=x.slots.map(s=>({...s,id:s.id&&P[s.id]?s.id:null}));O.dr=JSON.parse(JSON.stringify(x.dr||[]));O.notes=x.notes||'';UI.sel=null;touch();toast('Táctica cargada: '+x.name)},
 sqdelp:t=>{if(!OWN())return;const O=ONC();O.plays=O.plays.filter(q=>q.id!==t.dataset.i);touch()}
});

D.addEventListener('change',e=>{const t=e.target,k=t.dataset&&t.dataset.o;if(!k||!OWN())return;e.stopImmediatePropagation();
 const O=ONC(),v=t.value;
 if(k==='cupo')O.cupo=clamp(Math.round(+v||0),0,11);
 else if(k==='pn')O.pn=clamp(Math.round(+v||0),1,50);
 else if(k==='bench')S.set.rend.bench=clamp(Math.round(+v||0),0,12);
 else if(k==='ov'){if(v===''||isNaN(+v))delete O.ov[t.dataset.i];else O.ov[t.dataset.i]=clamp(+v,0,100)}
 else if(k==='grp'){const p=by('players',t.dataset.i);if(p)p.lineup=v}
 else if(k==='form')chgForm(O,v);
 else if(k==='notes')O.notes=v.slice(0,2000);
 touch()},true);

D.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('.sq-t[data-i]');if(t&&e.detail===0&&OWN()&&!UI.sqd)tapSlot(+t.dataset.i)});
D.addEventListener('pointerdown',e=>{
 const dr=e.target.closest&&e.target.closest('.sq-dr.on');
 if(dr&&OWN()){const r=dr.getBoundingClientRect(),pt=ev=>[Math.round((ev.clientX-r.left)/r.width*680),Math.round((ev.clientY-r.top)/r.height*1050)],el=D.createElementNS('http://www.w3.org/2000/svg','path');
  el.setAttribute('fill','none');el.setAttribute('stroke',UI.sqc||INK[0]);el.setAttribute('stroke-width','7');el.setAttribute('stroke-linecap','round');el.setAttribute('stroke-linejoin','round');dr.appendChild(el);
  DW={dr,pt,el,p:[pt(e)]};try{dr.setPointerCapture(e.pointerId)}catch(x){}e.preventDefault();return}
 const t=e.target.closest&&e.target.closest('.sq-t[data-i]');
 if(!t||!OWN()||UI.sqd||RV)return;
 DR={t,i:+t.dataset.i,r:t.parentElement.getBoundingClientRect(),sx:e.clientX,sy:e.clientY,mv:false};try{t.setPointerCapture(e.pointerId)}catch(x){}});
D.addEventListener('pointermove',e=>{
 if(DW){const a=DW.p[DW.p.length-1],b=DW.pt(e);if(Math.hypot(b[0]-a[0],b[1]-a[1])<6)return;DW.p.push(b);DW.el.setAttribute('d',DW.p.map((q,i)=>(i?'L':'M')+q[0]+' '+q[1]).join(''));return}
 if(!DR)return;const dx=e.clientX-DR.sx,dy=e.clientY-DR.sy;if(!DR.mv&&Math.hypot(dx,dy)<7)return;
 DR.mv=true;DR.x=clamp((e.clientX-DR.r.left)/DR.r.width*100,4,96);DR.y=clamp((e.clientY-DR.r.top)/DR.r.height*100,4,96);
 DR.t.style.left=DR.x+'%';DR.t.style.top=DR.y+'%';DR.t.classList.add('drag')});
const endPtr=e=>{
 if(DW){const d=DW;DW=null;if(d.p.length>1){ONC().dr.push({c:UI.sqc||INK[0],p:d.p});touch()}else d.el.remove();return}
 if(!DR)return;const d=DR;DR=null;
 if(d.mv){const O=ONC(),s=O.slots[d.i];d.t.style.pointerEvents='none';const el=D.elementFromPoint(e.clientX,e.clientY),tg=el&&el.closest&&el.closest('.sq-t[data-i]'),bn=el&&el.closest&&el.closest('.sq-bn');d.t.style.pointerEvents='';if(tg&&+tg.dataset.i!==d.i){const b=O.slots[+tg.dataset.i];[s.id,b.id]=[b.id,s.id]}else if(bn)s.id=null;else if(s){s.x=Math.round(d.x*10)/10;s.y=Math.round(d.y*10)/10}touch()}
 else if(e.type==='pointerup')tapSlot(d.i)};
D.addEventListener('pointerup',endPtr);D.addEventListener('pointercancel',endPtr);


/* ---------- partidos: editor con contadores ---------- */
let MM=null;
const MK=[['g','⚽ Gol'],['a','👟 Asist'],['mvp','⭐ MVP'],['cs','🧤 Valla'],['am','🟨'],['ro','🟥'],['ec','🤦 EC']];
function mm(id){const ex=id&&by('matches',id),O=ONC(),m=ex?{...ex,pids:[...(ex.pids||[])]}:{date:today(),seasonId:lastSeason(),gf:0,ga:0,rival:'',team:LS().team||'',comp:LS().comp||'',pids:O.slots.map(s=>s.id).filter(i=>i&&by('players',i))};
 if(ex&&m.og===undefined)m.og=Math.max(0,(+m.gf||0)-mEvents(m).filter(e=>e.ok&&e.t==='g').length);MM={id:ex?ex.id:null,m,c:{}};if(!ex){try{const j=JSON.parse(ls.get('liga_live'));if(j&&j.m){MM.m=j.m;MM.c=j.c||{}}}catch(e){}}mEvents(m).filter(e=>e.ok).forEach(e=>{const c=MM.c[e.p.id]=MM.c[e.p.id]||{};c[e.t]=(c[e.t]||0)+1;if(!m.pids.includes(e.p.id))m.pids.push(e.p.id)});mmView()}
function mmRead(){const g=i=>{const e=$('#'+i);return e?e.value:''};if(!$('#mm_gf'))return;Object.assign(MM.m,{date:g('mm_date'),seasonId:g('mm_season'),team:g('mm_team').trim(),rival:g('mm_rival').trim(),og:Math.max(0,+g('mm_og')||0),gf:+g('mm_gf')||0,ga:+g('mm_ga')||0,comp:g('mm_comp').trim()})}
const mmGf=()=>Object.values(MM.c).reduce((s,c)=>s+(c.g||0),0)+(+MM.m.og||0);
D.addEventListener('input',e=>{if(e.target.id==='mm_og'&&MM){MM.m.og=Math.max(0,+e.target.value||0);$('#mm_gf').value=MM.m.gf=mmGf()}});
function mmView(){if(!MM.id)ls.set('liga_live',JSON.stringify({m:MM.m,c:MM.c}));const m=MM.m,ids=m.pids.filter(i=>by('players',i)),rest=S.players.filter(p=>p.pos!=='DT'&&!ids.includes(p.id)).sort((a,b)=>a.nick.localeCompare(b.nick));
 openModal(`<button class="x" data-a="close" aria-label="Cerrar">×</button><div class="eye">${MM.id?'Editar':'Nuevo'}</div><h2 class="h2">Partido</h2><div class="fm"><div class="grid g2"><div class="fl"><label>Fecha</label><input id="mm_date" type="date" value="${esc(m.date)}"></div><div class="fl"><label>Temporada</label><select id="mm_season">${S.seasons.map(s=>`<option value="${s.id}" ${m.seasonId===s.id?'selected':''}>${esc(sg(s.id))}</option>`).join('')}</select></div><div class="fl"><label>Equipo que usaste (opcional)</label><input id="mm_team" type="text" value="${esc(m.team)}" placeholder="Colo Colo"></div><div class="fl"><label>Rival (opcional)</label><input id="mm_rival" type="text" value="${esc(m.rival==='el rival'?'':m.rival)}"></div><div class="fl"><label>Torneo (ej: Libertadores · Octavos)</label><input id="mm_comp" type="text" value="${esc(m.comp||'')}"></div><div class="fl"><label>Goles a favor (suma de goles)</label><input id="mm_gf" type="number" readonly value="${mmGf()}"></div><div class="fl"><label>Goles en contra del rival (a favor)</label><input id="mm_og" type="number" min="0" value="${m.og||0}"></div><div class="fl"><label>Goles en contra</label><input id="mm_ga" type="number" min="0" value="${m.ga||0}"></div></div>
<div class="eye">Jugaron (${ids.length}): el 11 ya viene cargado. Corregí con + / − cuando quieras</div><div class="lst">${ids.map(id=>{const p=by('players',id),c=MM.c[id]||{};return `<div class="it" style="flex-wrap:wrap"><b>${esc(p.nick)} <span class="mut">${esc(p.pos||'')}</span></b><span class="row" style="gap:10px">${MK.map(([k,l])=>`<span class="row" style="gap:4px;flex-wrap:nowrap">${l}<button class="btn sm ghost" data-a="mmc" data-i="${id}" data-k="${k}" data-d="-1">−</button><b>${c[k]||0}</b><button class="btn sm ghost" data-a="mmc" data-i="${id}" data-k="${k}" data-d="1">+</button></span>`).join('')}<button class="btn sm red" data-a="mmx" data-i="${id}">✕</button></span></div>`}).join('')}</div>
<div class="fl"><label>Agregar jugador (suplente que entró)</label><select id="mm_add" data-mmadd="1"><option value="">—</option>${rest.map(p=>`<option value="${p.id}">${esc(p.nick)} · ${esc(p.pos||'')}</option>`).join('')}</select></div><div id="ferr" class="dn"></div><div class="row"><button class="btn" data-a="mmsave">Guardar partido</button>${MM.id?'':'<button class="btn ghost" data-a="mmsave" data-nx="1">Guardar y siguiente partido</button>'}${MM.id?'<button class="btn red" data-a="mmdel">Borrar partido</button>':''}</div></div>`,true)}
D.addEventListener('change',e=>{if(e.target.dataset&&e.target.dataset.mmadd&&MM&&e.target.value){mmRead();MM.m.pids.push(e.target.value);mmView()}});
const _n=ACT.new,_e=ACT.edit;ACT.new=t=>t.dataset.k==='match'?mm(null):_n(t);ACT.edit=t=>t.dataset.k==='match'?mm(t.dataset.i):_e(t);
Object.assign(ACT,{
 mmc:t=>{mmRead();const c=MM.c[t.dataset.i]=MM.c[t.dataset.i]||{},k=t.dataset.k;c[k]=Math.max(0,(c[k]||0)+ +t.dataset.d);mmView()},
 mmx:t=>{mmRead();MM.m.pids=MM.m.pids.filter(i=>i!==t.dataset.i);delete MM.c[t.dataset.i];mmView()},
 mmsave:t=>{mmRead();const m=MM.m;if(!m.date){$('#ferr').textContent='Falta la fecha';return}
  const ids=m.pids.filter(i=>by('players',i)),ev=[];ids.forEach(i=>{const p=by('players',i),c=MM.c[i]||{};Object.keys(EVT).forEach(k=>{for(let n=0;n<(c[k]||0);n++)ev.push(p.nick+' '+k)})});
  m.pids=ids;m.evtxt=ev.join('\n');m.rival=m.rival||'el rival';m.gf=mmGf();
  if(!MM.id&&repetido(m)&&!t.dataset.dup){t.dataset.dup=1;t.textContent='Guardar igual';$('#ferr').textContent='⚠ Ya hay un partido con la misma fecha, rival y resultado.';return}
  if(MM.id)Object.assign(by('matches',MM.id),m);else{S.matches.push({id:uid(),...m});if(window.PRODE)PRODE.use(ids.map(i=>(by('players',i)||{}).uid).filter(u=>u&&PRODE.pase(u)>0));markAll(ids.map(i=>by('players',i)),m.date||today())}
  ls.del('liga_live');ls.set('liga_last',JSON.stringify({team:m.team,comp:m.comp}));closeModal();MM=null;touch();toast('Partido guardado: estadísticas, cartas y rachas al día');if(t&&t.dataset.nx)mm(null)},
 mmdel:t=>{if(!t.dataset.armed){t.dataset.armed=1;t.textContent='¿Borrar de verdad?';return}S.matches=S.matches.filter(x=>x.id!==MM.id);closeModal();MM=null;touch()},
 sqend:()=>{if(OWN())mm(null)},
 chk:t=>{UI.chk=t.dataset.v;UI.chv='';render()},chv:t=>{UI.chv=t.dataset.v;render()}
});
const mmList=()=>CAN&&editing?`<section class="pn pad"><div class="row" style="justify-content:space-between"><h3 class="h3">Partidos cargados</h3><button class="btn sm" data-a="new" data-k="match">+ Nuevo partido</button></div><div class="lst" style="margin-top:10px">${[...S.matches].sort((a,b)=>(b.date||'').localeCompare(a.date||'')).map(m=>`<div class="it"><span>${esc(fmtD(m.date))} · ${esc(m.team||'Nosotros')} ${m.gf}-${m.ga} ${esc(m.rival||'')}</span><button class="btn sm ghost" data-a="edit" data-k="match" data-i="${m.id}">Editar</button></div>`).join('')||'<div class="mut">Todavía no hay partidos.</div>'}</div></section>`:'';
/* ---------- chat: estadísticas ---------- */
function pChat(){const pl=S.players,DM=[['country','País'],['age','Edad'],['pos','Posición'],['foot','Pierna'],['role','Rol']],k=UI.chk||'country',
 val=p=>k==='age'?(p.age>0?(p.age<=17?'Hasta 17':p.age<=24?'18-24':p.age<=29?'25-29':p.age<=34?'30-34':'35+'):''):k==='pos'?((POS.find(x=>x[0]===p.pos)||[])[1]||''):String(p[k]||'').trim(),
 m={};pl.forEach(p=>{const v=val(p);if(v)(m[v.toLowerCase()]=m[v.toLowerCase()]||{v,l:[]}).l.push(p)});
 const rows=Object.values(m).sort((a,b)=>b.l.length-a.l.length),mx=rows[0]?rows[0].l.length:1,sel=rows.find(r=>r.v.toLowerCase()===(UI.chv||'').toLowerCase()),
 ag=pl.map(p=>+p.age).filter(x=>x>0),avg=ag.length?(ag.reduce((a,b)=>a+b,0)/ag.length).toFixed(1).replace('.',','):'-',
 ct=new Set(pl.map(p=>String(p.country||'').trim().toLowerCase()).filter(Boolean)).size,kp=(b,l)=>`<div class="kpi"><b>${b}</b><span>${l}</span></div>`;
 return `<section>${st(lbl('chat'),'','Estadísticas del chat')}<div class="kpis">${kp(pl.length,'En el chat')}${kp(avg,'Edad media')}${kp(ct,'Países')}${kp(ag.length?Math.min(...ag)+'-'+Math.max(...ag):'-','Rango de edad')}</div>
<div class="chips" style="margin:16px 0">${DM.map(([a,b])=>`<button class="chip ${k===a?'on':''}" data-a="chk" data-v="${a}">${b}</button>`).join('')}</div>
<div class="grid g2" style="align-items:start"><div class="pn pad">${rows.length?rows.map(r=>`<button class="tr" data-a="chv" data-v="${esc(r.v)}" style="width:100%;background:none;border:0;color:inherit;text-align:left;cursor:pointer"><div><b class="h3">${esc(r.v)}</b><div class="bar" style="width:100%;margin:6px 0 0"><i style="width:${Math.round(r.l.length/mx*100)}%"></i></div></div><span class="fee">${r.l.length}</span></button>`).join(''):'<div class="mut">Todavía no hay datos de este tipo. Se cargan en la ficha de cada jugador.</div>'}</div>
<div class="pn pad"><div class="eye">${sel?esc(sel.v)+' · '+sel.l.length:'Tocá una barra'}</div>${sel?sel.l.map(p=>`<div class="tr">${pLink(p.id,34)}<span class="tag">${esc(p.pos||'')}</span></div>`).join(''):'<div class="mut" style="margin-top:8px">Elegí un valor y mirá quiénes son.</div>'}</div></div></section>`}

const LS=()=>{try{return JSON.parse(ls.get('liga_last'))||{}}catch(e){return{}}};
const torneos=()=>{const T={};S.matches.forEach(m=>{const k=m.comp||'Sin torneo',o=T[k]=T[k]||{k,pj:0,w:0,d:0,l:0,gf:0,ga:0,sc:{}};o.pj++;o[MRES(m)]++;o.gf+=+m.gf||0;o.ga+=+m.ga||0;mEvents(m).filter(e=>e.ok&&e.t==='g').forEach(e=>o.sc[e.p.nick]=(o.sc[e.p.nick]||0)+1)});const L=Object.values(T);return L.length?`<section><h2 class='h2' style='margin-bottom:12px'>Torneos</h2><div class='grid g3'>${L.map(o=>{const s=Object.entries(o.sc).sort((a,b)=>b[1]-a[1])[0];return `<div class='pn pad'><div class='eye'>${esc(o.k)}</div><div class='fee'>${o.w}G ${o.d}E ${o.l}P</div><div class='mut'>${o.pj} partidos · ${o.gf}-${o.ga} goles${s?' · goleador '+esc(s[0])+' ('+s[1]+')':''}</div></div>`}).join('')}</div></section>`:''};
const namesTxt=()=>ONC().slots.filter(s=>s.id&&P[s.id]).map(s=>{const p=P[s.id].p;return (p.pname||'(sin nombre en el juego)')+' → '+p.nick+' ('+s.t+')'}).join('\n');
const namesBox=()=>OWN()?`<section class='pn pad'><div class='eye'>Antes de jugar</div><h3 class='h3'>Renombrar en el juego</h3><pre class='mut' style='white-space:pre-wrap'>${esc(namesTxt())||'Sorteá el 11 primero.'}</pre><div class='row'><button class='btn sm' data-a='namescopy'>Copiar lista</button>${CAN&&editing?"<button class='btn sm ghost' data-a='bulk'>Carga masiva de fichas</button>":''}</div></section>`:'';
const chatX=()=>{const m={};S.players.forEach(p=>{const c=String(p.country||'').trim();if(c&&P[p.id])m[c]=(m[c]||0)+P[p.id].g});const r=Object.entries(m).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,6),mx=r[0]?r[0][1]:1;return `<section class='grid g2' style='margin-top:16px;align-items:start'><div class='pn pad'><div class='eye'>Goles por país</div>${r.map(([c,n])=>`<div class='tr'><div><b class='h3'>${esc(c)}</b><div class='bar' style='width:100%;margin-top:6px'><i style='width:${Math.round(n/mx*100)}%'></i></div></div><span class='fee'>${n}</span></div>`).join('')||"<div class='mut'>Sin goles todavía.</div>"}</div><div class='pn pad'><div class='eye'>🔥 Pregunta para el chat</div><h3 class='h3' style='margin-top:8px'>${esc(debateQ()||'')}</h3></div></section>`};
Object.assign(ACT,{namescopy:()=>{const x=namesTxt();(navigator.clipboard?navigator.clipboard.writeText(x):Promise.reject()).then(()=>toast('Lista copiada'),()=>toast('No se pudo copiar'))},
 bulk:()=>openModal(`<button class='x' data-a='close' aria-label='Cerrar'>×</button><h2 class='h2'>Carga masiva</h2><div class='lst' style='margin-top:12px'>${S.players.map(p=>`<div class='it' style='flex-wrap:wrap' data-b='${p.id}'><b style='min-width:90px'>${esc(p.nick)}</b><select class='sel' name='pos'>${POS.map(([a])=>`<option ${p.pos===a?'selected':''}>${a}</option>`).join('')}</select><input class='sel' name='age' type='number' placeholder='Edad' value='${p.age||''}' style='width:70px'><input class='sel' name='country' placeholder='País' value='${esc(p.country||'')}' style='width:110px'><input class='sel' name='pname' placeholder='Nombre en el juego' value='${esc(p.pname||'')}' style='width:150px'></div>`).join('')}</div><button class='btn' data-a='bulksave' style='margin-top:12px'>Guardar todo</button>`,true),
 bulksave:()=>{$$('[data-b]').forEach(r=>{const p=by('players',r.dataset.b);if(!p)return;const g=n=>r.querySelector('[name='+n+']').value.trim();p.pos=g('pos');p.age=+g('age')||null;p.country=g('country');p.pname=g('pname')});closeModal();touch();toast('Fichas actualizadas')}});
function ovr(){const O=ONC();$('#bg').style.display='none';D.body.style.background='transparent';D.documentElement.style.background='transparent';let b;
 if(location.hash==='#ov-chat'){const ag=S.players.map(p=>+p.age).filter(x=>x>0),c={};S.players.forEach(p=>{const k=String(p.country||'').trim();if(k)c[k]=(c[k]||0)+1});const t=Object.entries(c).sort((a,b)=>b[1]-a[1]).slice(0,5);b=`<div style='padding:16px;max-width:360px;color:#fff;text-shadow:0 2px 6px #000;font:800 22px var(--disp)'>👥 ${S.players.length} en el chat${ag.length?' · edad media '+(ag.reduce((a,b)=>a+b,0)/ag.length).toFixed(1).replace('.',','):''}${t.map(([k,n])=>`<div style='font-size:18px'>${esc(k)} · ${n}</div>`).join('')}</div>`}else b=`<div style='width:420px;max-width:100vw'>${sqField(O,false)}</div>`;
 $('#root').innerHTML=b}
/* ---------- torneo en vivo ---------- */
const TV=()=>{try{return JSON.parse(ls.get('liga_tv'))||{}}catch(e){return{}}};
const tvs=o=>{if(!o.date&&((o.ev||[]).length||o.ga||o.og||o.mvp))o.date=today();ls.set('liga_tv',JSON.stringify(o));render()};
const tvIds=T=>[...new Set([...ONC().slots.map(s=>s.id).filter(i=>i&&P[i]),...(T.sub||[])])];
const TVE={g:'⚽ Gol',a:'👟 Asistencia',ec:'🤦 Gol en contra'};
const tvScore=T=>{const ev=T.ev||[];return{gf:ev.filter(e=>e.t==='g').length+(+T.og||0),ga:(+T.ga||0)+ev.filter(e=>e.t==='ec').length}};
/* arma el partido a partir de lo cargado en vivo (todavía no guarda nada) */
function tvMatch(){const O=ONC(),T=TV(),ids=tvIds(T),L=LS(),{gf,ga}=tvScore(T),lines=(T.ev||[]).filter(e=>P[e.i]).map(e=>P[e.i].p.nick+' '+e.t);
 if(T.mvp&&P[T.mvp])lines.push(P[T.mvp].p.nick+' mvp');
 if(!ga)ids.forEach(i=>{const s=O.slots.find(x=>x.id===i),t=s?s.t:P[i].p.pos;if(t==='ARQ'||t==='DEF'||t==='MED')lines.push(P[i].p.nick+' cs')});
 return{date:T.date||today(),seasonId:lastSeason(),team:T.team??L.team??'',comp:T.comp??L.comp??'',rival:T.rival||'el rival',gf,ga,og:+T.og||0,pids:ids,evtxt:lines.join('\n')}}
const repetido=(m,id)=>S.matches.some(x=>x.id!==id&&x.date===m.date&&(x.rival||'el rival').toLowerCase()===(m.rival||'el rival').toLowerCase()&&(+x.gf||0)===(+m.gf||0)&&(+x.ga||0)===(+m.ga||0));
function resumenPuntos(m){const ev=mEvents(m).filter(e=>e.ok);return m.pids.filter(i=>P[i]&&P[i].p.pos!=='DT').map(i=>{const c={};ev.forEach(e=>{if(e.p.id===i)c[e.t]=(c[e.t]||0)+1});return{o:P[i],...ABFL.puntosPartido(P[i].p.pos,c,MRES(m),planilla())}}).sort((a,b)=>b.total-a.total)}
function pVivo(){if(!OWN())return `<section><div class='empty'>Esta sección es solo para quien carga los partidos.</div></section>`;
 const T=TV(),L=LS(),ev=T.ev||[],ids=tvIds(T),{gf,ga}=tvScore(T),comp=T.comp??L.comp??'',team=T.team??L.team??'',nm=i=>P[i]?P[i].p.nick:'?',n=(i,t)=>ev.filter(e=>e.i===i&&e.t===t).length,
 rest=Object.values(P).filter(o=>o.p.pos!=='DT'&&!ids.includes(o.p.id)).sort((a,b)=>a.p.nick.localeCompare(b.p.nick)),
 past=S.matches.filter(m=>comp&&m.comp===comp).sort((a,b)=>(b.date||'').localeCompare(a.date||'')),
 inp=(k,l,v,ph,t='text')=>`<div class='fl'><label>${l}</label><input data-tv='${k}' type='${t}' value='${esc(v)}' placeholder='${ph}'></div>`,
 par=(i,t,l)=>`<button class='btn sm' data-a='tve' data-t='${t}' data-i='${i}'>${l} ${n(i,t)||''}</button><button class='btn sm ghost' data-a='tvr' data-t='${t}' data-i='${i}' aria-label='Restar'>−</button>`;
 return `<section>${st(lbl('envivo'),'','Lo que jugás hoy')}${window.ABF?ABF.banner():''}<div class='pn pad'><div class='grid g3'>${inp('date','Fecha del partido',T.date||today(),'','date')}${inp('comp','Torneo',comp,'Libertadores · Octavos')}${inp('team','Equipo que usás',team,'Colo Colo')}${inp('rival','Rival',T.rival||'','Boca')}</div>
<div class='row' style='justify-content:center;gap:24px;margin:16px 0'><div class='kpi'><b>${gf}</b><span>Nosotros</span></div><div class='kpi'><b>${ga}</b><span>Rival</span></div></div>
<div class='row' style='justify-content:center;gap:16px;flex-wrap:wrap'><span class='row'>Gol del rival<button class='btn sm ghost' data-a='tvga' data-d='-1'>−</button><b>${+T.ga||0}</b><button class='btn sm' data-a='tvga' data-d='1'>+</button></span><span class='row'>En contra del rival<button class='btn sm ghost' data-a='tvog' data-d='-1'>−</button><b>${+T.og||0}</b><button class='btn sm' data-a='tvog' data-d='1'>+</button></span></div>
<div class='mut' style='text-align:center;margin-top:10px'>${ga?'El rival hizo gol: no hay valla invicta.':'🧤 Valla invicta: al terminar suma al arquero, defensores y medios.'}</div></div>
<div class='pn pad' style='margin-top:16px'><div class='eye'>Los que juegan hoy</div><div class='lst' style='margin-top:10px'>${ids.map(i=>`<div class='it' style='flex-wrap:wrap'><b>${esc(nm(i))} <span class='mut'>${esc(P[i].p.pos||'')}</span></b><span class='row' style='flex-wrap:wrap'>${par(i,'g','⚽ Gol')}${par(i,'a','👟 Asist')}${par(i,'ec','🤦 En contra')}<button class='btn sm ${T.mvp===i?'':'ghost'}' data-a='tvm' data-i='${i}'>⭐ MVP</button></span></div>`).join('')||`<div class='mut'>Armá el 11 en el sorteo.</div>`}</div>
<div class='fl' style='margin-top:12px'><label>Agregar jugador (suplente)</label><select data-tvadd='1'><option value=''>—</option>${rest.map(o=>`<option value='${o.p.id}'>${esc(o.p.nick)} · ${esc(o.p.pos||'')}</option>`).join('')}</select></div></div>
<div class='pn pad' style='margin-top:16px'><div class='eye'>Lo que cargaste (tocá Quitar si te equivocaste)</div><div class='lst' style='margin-top:10px'>${ev.map((e,k)=>`<div class='it'><span>${TVE[e.t]||''} · ${esc(nm(e.i))}</span><button class='btn sm red' data-a='tvd' data-n='${k}'>Quitar</button></div>`).join('')}${T.mvp&&P[T.mvp]?`<div class='it'><span>⭐ MVP · ${esc(nm(T.mvp))}</span><button class='btn sm red' data-a='tvm' data-i='${T.mvp}'>Quitar</button></div>`:''}${ev.length||T.mvp?'':`<div class='mut'>Todavía nada.</div>`}</div>
<div class='row' style='margin-top:14px'><button class='btn' data-a='tvend'>Terminar partido</button></div></div>
${past.length?`<div class='pn pad' style='margin-top:16px'><div class='eye'>${esc(comp)} · partidos jugados</div><div class='lst' style='margin-top:10px'>${past.map(m=>`<div class='it'><span>${esc(fmtD(m.date))} · ${esc(m.team||'Nosotros')} ${m.gf}-${m.ga} ${esc(m.rival||'')}</span><button class='btn sm ghost' data-a='edit' data-k='match' data-i='${m.id}'>Editar / quitar goles</button></div>`).join('')}</div></div>`:''}</section>`}
D.addEventListener('change',e=>{const d=e.target.dataset||{};if(!OWN()||!(d.tv||d.tvadd))return;e.stopImmediatePropagation();const T=TV();if(d.tv)T[d.tv]=e.target.value.trim();else if(e.target.value)T.sub=[...(T.sub||[]),e.target.value];tvs(T)},true);
Object.assign(ACT,{
 tve:t=>{const T=TV();T.ev=[...(T.ev||[]),{t:t.dataset.t,i:t.dataset.i}];tvs(T)},
 tvm:t=>{const T=TV();T.mvp=T.mvp===t.dataset.i?'':t.dataset.i;tvs(T)},
 tvd:t=>{const T=TV();(T.ev=T.ev||[]).splice(+t.dataset.n,1);tvs(T)},
 tvr:t=>{const T=TV(),k=(T.ev||[]).map((e,n)=>e.i===t.dataset.i&&e.t===t.dataset.t?n:-1).filter(n=>n>=0).pop();if(k==null)return;T.ev.splice(k,1);tvs(T)},
 tvga:t=>{const T=TV();T.ga=Math.max(0,(+T.ga||0)+ +t.dataset.d);tvs(T)},
 tvog:t=>{const T=TV();T.og=Math.max(0,(+T.og||0)+ +t.dataset.d);tvs(T)},
 tvend:()=>{if(!tvIds(TV()).length){toast('Armá el 11 en el sorteo');return}const m=tvMatch();
  openModal(`<button class="x" data-a="close" aria-label="Cerrar">×</button><div class="eye">Revisá antes de guardar</div><h2 class="h2">${m.gf}-${m.ga} ${esc(m.rival)}</h2><p class="mut">${esc(fmtD(m.date))}${m.comp?' · '+esc(m.comp):''}</p>${repetido(m)?'<p class="dn"><b>⚠ Ya hay un partido guardado con la misma fecha, rival y resultado. Fijate que no lo estés cargando dos veces.</b></p>':''}<div style="max-height:45vh;overflow:auto">${resumenPuntos(m).map(x=>`<div class="tr"><div><b>${esc(x.o.p.nick)}</b><div class="mut" style="font-size:13px">${x.detalle.map(d=>`${esc(d.nombre)}${d.n>1?' ×'+d.n:''} ${d.pts>0?'+':''}${d.pts}`).join(' · ')}</div></div><b class="fee" style="font-size:24px">${x.total}</b></div>`).join('')}</div><div class="row" style="margin-top:12px"><button class="btn" data-a="tvok">Guardar partido</button><button class="btn ghost" data-a="close">Seguir cargando</button></div>`,true)},
 tvok:()=>{const T=TV(),m=tvMatch();if(!m.pids.length)return;
  S.matches.push({id:uid(),...m});
  if(window.PRODE)PRODE.use(m.pids.map(i=>(by('players',i)||{}).uid).filter(u=>u&&PRODE.pase(u)>0));markAll(m.pids.map(i=>by('players',i)),m.date);
  ls.set('liga_last',JSON.stringify({team:m.team,comp:m.comp}));ls.set('liga_tv',JSON.stringify({comp:m.comp,team:m.team,sub:T.sub}));closeModal();touch();toast('Partido guardado en el borrador. Publicá para que lo vean todos')}});
/* ---------- sorteo: arrastrar y fijar ---------- */
const chipsBar=(O,own)=>{if(!own)return '';const all=Object.values(P).filter(o=>o.p.pos!=='DT'),inF=new Set(O.slots.map(s=>s.id).filter(Boolean)),sel=UI.sel&&UI.sel.k==='s'?O.slots[UI.sel.i]:null,sp=sel&&sel.id&&P[sel.id];
 return `<div class='pn pad sq-bn' style='margin-top:10px'><div class='eye'>Banco · arrastrá a la cancha. Soltá un jugador de la cancha acá para sacarlo</div>${sp?`<div class='row' style='margin:8px 0'><b>${esc(sp.p.nick)}</b><button class='btn sm ghost' data-a='sqlock' data-i='${UI.sel.i}'>${(O.lock||{})[UI.sel.i]?'🔓 Soltar':'🔒 Fijar en el sorteo'}</button><button class='btn sm ghost' data-a='sqout' data-i='${UI.sel.i}'>⬇ Sacar del campo</button></div>`:''}<div class='row' style='max-height:190px;overflow:auto;margin-top:8px;gap:6px'>${all.sort((a,b)=>(inF.has(a.p.id)-inF.has(b.p.id))||GR.indexOf(grp(a))-GR.indexOf(grp(b))||porRend(a,b)).map(o=>`<span class='chip sq-cp ${inF.has(o.p.id)?'':'on'}' data-pid='${o.p.id}' style='touch-action:none;cursor:grab;user-select:none'>${inF.has(o.p.id)?'✓ ':''}${esc(o.p.nick)} · ${esc(o.p.pos||'')}</span>`).join('')}</div></div>`};
Object.assign(ACT,{sqlock:t=>{const O=ONC(),i=t.dataset.i;O.lock=O.lock||{};if(O.lock[i])delete O.lock[i];else O.lock[i]=1;touch()},sqout:t=>{ONC().slots[+t.dataset.i].id=null;UI.sel=null;touch()}});
let CP=null;
D.addEventListener('pointerdown',e=>{const c=e.target.closest&&e.target.closest('.sq-cp');if(!c||!OWN())return;CP={c,x:e.clientX,y:e.clientY,g:null};try{c.setPointerCapture(e.pointerId)}catch(x){}});
D.addEventListener('pointermove',e=>{if(!CP)return;if(!CP.g){if(Math.hypot(e.clientX-CP.x,e.clientY-CP.y)<7)return;const g=CP.c.cloneNode(true);g.style.cssText='position:fixed;z-index:200;pointer-events:none;opacity:.92';D.body.appendChild(g);CP.g=g}CP.g.style.left=e.clientX-30+'px';CP.g.style.top=e.clientY-16+'px'});
const endCP=e=>{if(!CP)return;const d=CP;CP=null;if(!d.g){UI.sel={k:'b',id:d.c.dataset.pid};render();return}d.g.remove();if(e.type!=='pointerup')return;const el=D.elementFromPoint(e.clientX,e.clientY),tg=el&&el.closest&&el.closest('.sq-t[data-i]');if(!tg)return;const O=ONC(),id=d.c.dataset.pid,i0=O.slots.findIndex(s=>s.id===id),b=O.slots[+tg.dataset.i];if(i0>=0)O.slots[i0].id=b.id;b.id=id;UI.sel=null;touch()};
D.addEventListener('pointerup',endCP);D.addEventListener('pointercancel',endCP);

/* ---------- fichas editables por el jugador, vínculos y tutoriales ---------- */
const norm=x=>String(x||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]/g,'');
function linkPanel(){
 const us=(window.LIGA&&window.LIGA.users&&window.LIGA.users())||{},un=S.players.filter(p=>!p.uid),used=new Set(S.players.map(p=>p.uid).filter(Boolean));
 if(!un.length)return '';
 const acc=Object.entries(us).filter(([i])=>!used.has(i));
 return `<div class="pn pad" style="margin-bottom:16px"><div class="eye">Solo vos</div><h3 class="h3">Vincular jugadores con cuentas</h3><p class="mut" style="margin:6px 0 12px">Cuando vinculás una carta con una cuenta, esa persona puede cambiar la foto y los datos de rol de su carta (nada de estadísticas). ${acc.length?'':'Todavía no hay cuentas sin vincular: las personas tienen que entrar con Google y completar su perfil en Comunidad.'}</p><div class="lst">${un.map(p=>{const sug=acc.find(([i,u])=>norm(u.name)&&norm(u.name)===norm(p.nick));return `<div class="it" style="flex-wrap:wrap;gap:8px"><b style="min-width:120px">${esc(p.nick)}</b><select class="sel" data-lksel="${esc(p.id)}"><option value="">Elegir cuenta</option>${acc.map(([i,u])=>`<option value="${esc(i)}" ${sug&&sug[0]===i?'selected':''}>${esc(u.name||i)}${u.team?' · '+esc(u.team):''}${sug&&sug[0]===i?' (coincide el nombre)':''}</option>`).join('')}</select><button class="btn sm" data-a="lkgo" data-i="${esc(p.id)}">Vincular</button></div>`}).join('')}</div></div>`}
const TG=[['start','🚀','Empezar'],['soc','💬','Social'],['liga','⚽','La liga'],['game','🎮','Juegos y apoyo'],['help','🛟','Ayuda']];
const QUICK=[['✉️','Hablar en privado con un amigo','soc'],['🪪','Armar mi perfil y mi foto','perfil'],['📝','Inscribirme y tener mi carta','insc'],['🎯','Jugar al prode','prode'],['🗳️','Chatear, votar y comentar','com'],['⚽','Cargar un partido contra un amigo','vm'],['🏅','Subir de rango y sumar racha','rangos'],['📊','Entender los números','nums'],['🧭','No sé dónde está cada cosa','menu'],['🛟','Algo no me anda','faq']];
const TUTO=[
 {k:'inicio',g:'start',i:'👋',t:'Empezá acá',d:'La liga en dos minutos.',go:[['Ir al inicio','#inicio']],s:[
  'Esta página es la casa de la liga: acá están las **cartas de los jugadores**, los resultados, las noticias, la comunidad y los juegos.',
  'El **botón ☰ Menú** (arriba) abre todas las secciones, ordenadas por grupos y con su ícono. Es lo único que tenés que recordar para moverte por la página.',
  'En el celular también hay una **barra fija abajo** con lo más usado: Inicio, Jugadores, Diario, Comunidad y Vitrina. El botón ⋯ Más abre el menú completo.',
  'Podés mirar casi todo **sin cuenta**. Para chatear, comentar, votar, pronosticar o editar tu ficha tenés que **entrar con Google** (botón arriba a la derecha).',
  'Si en algún momento te perdés, tocá el **botón redondo ?** (abajo a la derecha): te explica la pantalla donde estás.'],
  tip:'No hace falta saber nada técnico: todo se hace tocando botones. Si te equivocás, no rompés nada.'},
 {k:'menu',g:'start',i:'🧭',t:'Mapa de la página',d:'Qué hay en cada sección y para qué sirve.',go:[['Abrir Jugadores','#jugadores'],['Abrir Comunidad','#comunidad']],s:[
  '**La liga:** Inicio (resumen de todo), Jugadores (las cartas), Diario de Jorge y Noticias (lo que pasa), Vitrina (trofeos) y Premios (nominados).',
  '**Partidos y números:** Calendario (fechas), Sorteo del 11 (quién juega), Torneo en vivo (solo para quien carga los partidos), Estadísticas, Goleadores y Mercado.',
  '**Comunidad:** Comunidad (chat, amigos, mensajes privados, votaciones), Prode (predicciones), Inscripción (pedí tu carta) y Apoyá al club.',
  '**Ayuda:** Tutoriales, que es esta guía.',
  'Arriba, cuando entrás con tu cuenta, aparecen tres botones: **🔔 avisos**, **👥 conectados y amigos** y **✉️ mensajes privados**. El número rojo o verde te dice cuántos hay.',
  'El **puntito rojo sobre Comunidad** (en el menú y en la barra de abajo) avisa que tenés mensajes o avisos sin leer.',
  'Cada ícono del menú es animado: se mueve cuando pasás el dedo o el mouse, y la sección donde estás queda resaltada con un puntito que late.'],
  tip:'¿No encontrás algo? Abrí el menú y mirá el grupo: casi siempre está en Comunidad o en Partidos y números.'},
 {k:'perfil',g:'start',i:'🪪',t:'Tu cuenta y tu perfil',d:'Cómo entrar y qué datos pedimos.',go:[['Ir a mi perfil','#comunidad']],s:[
  'Tocá **Entrar con Google** (arriba a la derecha) y elegí tu cuenta. Si te sale una ventana emergente, aceptala.',
  'La primera vez te pide crear tu perfil: andá a **Comunidad → 🪪 Mi perfil** y completá tu nombre, de qué equipo sos hincha y tu país.',
  'Elegí tu foto: la de Google, un emoji o una que subas vos. Es la misma que aparece en el chat y, si tenés carta, en tu carta.',
  'Tocá **Guardar perfil**. Podés volver a cambiarlo cuando quieras.',
  'Acá solo editás tu perfil. Las estadísticas y las cartas de la liga las maneja el administrador.'],
  tip:'Un perfil completo (nombre, equipo, país y foto) te da la insignia 🪪 Perfil completo.'},
 {k:'insc',g:'start',i:'📝',t:'Inscripción',d:'Cómo conseguir tu carta de jugador.',go:[['Ir a Inscripción','#inscripcion'],['Ver el calendario','#calendario']],s:[
  'Primero creá tu perfil de la comunidad (tutorial anterior). Después entrá en **Inscripción**.',
  'Arriba dice si las inscripciones están **abiertas 🟢 o cerradas 🔒**. Si están cerradas, te dice cuándo abren.',
  'Armá tu ficha: inventá un personaje (nick, posición, nombre del personaje, altura, pierna hábil, país, estilo, frase, avatar y rol).',
  'Es un **personaje, no vos**: no pongas datos personales reales como nombre, edad, ciudad, redes o fotos tuyas.',
  'Tocá **Enviar inscripción**. El administrador la acepta y te llega un aviso en la campanita 🔔. Mientras tanto podés retirarla.',
  'Cuando te aceptan, tu carta aparece en Jugadores y queda vinculada a tu cuenta.']},
 {k:'jug',g:'liga',i:'👥',t:'Jugadores y tu carta',d:'Buscar, mirar fichas y editar la tuya.',go:[['Ir a Jugadores','#jugadores']],s:[
  'En **Jugadores** ves todas las cartas. Podés buscar por nombre, filtrar por posición y ordenar por media, valor, goles o asistencias.',
  'Tocá una carta para abrir la **ficha**: media, atributos, valor, goles, asistencias, trofeos, línea de tiempo y su historia.',
  'Si la carta es tuya, en tu ficha aparece el cuadro **Tu carta**. Con «Cambiar mi foto» actualizás la foto, y con «Editar mi ficha» cambiás altura, pierna hábil, país, estilo, frase, emoji e historia.',
  'Los números (goles, asistencias, media, valor) **cambian solos** según lo que pase en los partidos. No se pueden editar.',
  'Si no ves el cuadro Tu carta en tu ficha, avisale al administrador para que vincule tu carta con tu cuenta.']},
 {k:'soc',g:'soc',i:'✉️',t:'Amigos y mensajes privados',d:'Cómo hablar a solas con alguien.',go:[['Abrir mis mensajes','#comunidad']],s:[
  'El **Chat de todos** lo ve cualquiera. Para hablar a solas existen los **Mensajes privados**: los ves en Comunidad → ✉️ Mensajes privados, o con el botón ✉️ de arriba.',
  'Para chatear en privado primero tienen que ser **amigos** (así nadie recibe mensajes de desconocidos).',
  'Mandá una solicitud de tres formas: tocá el **✉️ junto al nombre** de alguien en el chat; o entrá a su perfil y tocá **➕ Agregar amigo**; o buscalo en **Sumá gente**, dentro de Mensajes privados.',
  'A la otra persona le llega un aviso 🔔. Tiene que aceptar en Mensajes privados (arriba de la lista dice «Te quieren agregar») o en 👥 → Solicitudes.',
  'Cuando aceptan, aparece en **Conversaciones**. Tocalo, escribí abajo y apretá **Enviar** o Enter. Los emojis de abajo se agregan con un toque.',
  'Lo que no leíste se marca con **«nuevo»** y con un número en la solapa y en Comunidad. Las conversaciones con mensajes nuevos suben arriba de todo.',
  'Con el buscador de la izquierda encontrás rápido a un amigo. En el celular, la flecha **←** te devuelve a la lista.',
  'Podés borrar tus mensajes con el 🗑 y quitar a un amigo desde 👥 o desde su perfil.'],
  tip:'Dentro de la página, un chat privado solo lo pueden leer las dos personas. Igual, no compartas contraseñas ni datos personales por ningún chat.'},
 {k:'com',g:'soc',i:'💬',t:'Comunidad',d:'Chat, hilos, votaciones y avisos.',go:[['Entrar a la Comunidad','#comunidad']],s:[
  'Entrá a **Comunidad** (💬 en el menú). Arriba hay solapas: ✉️ Mensajes privados, 💬 Chat de todos, 📝 Hilos y entradas, 🗳️ Votaciones, ⚽ Partidos entre viewers, 🔔 Avisos, 🪪 Mi perfil y 📊 La liga en números.',
  '**Chat de todos:** lo ve todo el mundo. Escribí abajo y tocá Enviar (o Enter). Reaccioná con ⚽ 🔥 👏. Escribí **@** y el nombre de alguien para mencionarlo: le llega un aviso.',
  '**Hilos y entradas:** el administrador publica (un hilo por cada sorteo del 11 y partido) y todos comentan abajo. Los mejores comentarios los puede fijar arriba 📌.',
  '**Votaciones:** elegí tu opción, por ejemplo quién debería ser titular. Cada persona vota una sola vez. Ves los resultados en porcentaje.',
  '**Avisos 🔔:** te avisamos cuando alguien te responde, te menciona o reacciona a lo que escribiste.',
  '**La liga en números:** países, edades, posiciones, mejores jugadores y el ranking de la comunidad.',
  'Tocá el nombre de cualquiera para ver su **perfil público** y, desde ahí, agregarlo o escribirle.']},
 {k:'rangos',g:'soc',i:'🏅',t:'Puntos, rangos, insignias y racha',d:'Cómo se sube de nivel en la comunidad.',go:[['Ver mi perfil','#comunidad']],s:[
  'Sumás **puntos de comunidad** participando: un mensaje en el chat (1), una reacción (1), un comentario en un hilo (2) y un voto (2).',
  'Según tus puntos tenés un **rango** que se ve al lado de tu nombre: Novato 🌱 (0), Hincha 📣 (10), Crack ⭐ (40), Capitán 🎖️ (120) y Leyenda 👑 (300).',
  'Las **insignias** están en Mi perfil: Primera palabra, Comentarista (10 comentarios), Fogoso (25 reacciones), Votante (5 votos), Perfil completo y Leyenda. Las apagadas son las que todavía te faltan.',
  'La **racha 🔥** cuenta los días seguidos que entrás con tu cuenta. Si faltás un día, vuelve a 1. Arriba de la Tribuna se ven las mejores rachas.',
  'Los puntos de comunidad son aparte de los del Prode y **no cambian tus estadísticas de jugador**.']},
 {k:'vm',g:'soc',i:'⚽',t:'Partidos entre viewers',d:'Cargar un partido que jugaron entre ustedes.',go:[['Ir a Partidos entre viewers','#comunidad']],s:[
  'Sirve para registrar partidos que jugaste contra otro viewer (PES, eFootball, FC o lo que sea). Está en **Comunidad → ⚽ Partidos entre viewers**.',
  'Elegí a tu **rival**, el juego y si es torneo o amistoso.',
  'Cargá el resultado: o escribís los goles directo, o agregás **jugada por jugada** (minuto, de quién fue, gol, asistencia o tarjeta, y el nombre del jugador) y el marcador se calcula solo.',
  'Podés sumar la figura del partido y una frase de cómo fue.',
  'Tocá **Enviar partido**. Tu rival recibe un aviso y tiene que **confirmarlo** (o decir «No fue así»). Recién cuando confirma, el partido cuenta y sale en el Diario.',
  'Los confirmados suman a la **Tabla entre viewers** (3 puntos por ganar, 1 por empatar). Podés borrar los que cargaste vos.']},
 {k:'part',g:'liga',i:'🎲',t:'Sorteo del 11 y calendario',d:'Cómo se arma el equipo y cuándo pasa cada cosa.',go:[['Ver el Sorteo del 11','#sorteo'],['Ver el Calendario','#calendario']],s:[
  'En **Sorteo del 11** se arma el equipo de cada partido por probabilidades: las cartas con mejor media tienen más chances, pero nadie tiene el lugar asegurado.',
  'Ahí ves la formación y quién quedó dentro. El sorteo lo lanza el administrador.',
  '**Calendario** te dice cuándo pasa cada cosa: inscripciones, partidos y eventos. Movete entre meses y tocá un día para ver qué hay.',
  'El resultado de cada partido y sus goleadores se cargan después, y mueven las estadísticas de todos.']},
 {k:'nums',g:'liga',i:'📊',t:'Resultados y números',d:'Goleadores, mercado, vitrina y premios.',go:[['Goleadores','#goleadores'],['Mercado','#mercado'],['Vitrina','#vitrina']],s:[
  '**Goleadores:** tabla de goles, asistencias o goles más asistencias. Podés ver el histórico o filtrar por juego y temporada.',
  '**Mercado:** fichajes y cotizaciones. El valor de cada jugador sube o baja según su rendimiento.',
  '**Vitrina:** la sala de trofeos, con las copas ganadas.',
  '**Premios:** los nominados según los números y el palmarés de cada temporada.',
  '**Estadísticas:** agrupa a los jugadores por país, edad, posición, pierna y rol.',
  '**Noticias y Diario:** lo que pasa en la liga. El Diario cambia solo cada 6 horas con los jugadores y metas reales.',
  '**Torneo en vivo:** es solo para quien carga los partidos.']},
 {k:'prode',g:'game',i:'🎯',t:'Prode',d:'Predicciones, combinadas y skins.',go:[['Ir al Prode','#prode']],s:[
  'Prode tiene 4 solapas: **Pronósticos, Combinadas, Ranking y Mi carta**. Es sin plata: se juega por gloria.',
  '**Pronósticos:** elegí quién gana (o empate), el resultado exacto (+7 puntos) y los extras (+2 cada uno). Confirmá. Podés cambiarlo hasta que cierre el partido: hay una cuenta regresiva.',
  '**Joker 🃏:** una vez por semana duplicás los puntos de un partido.',
  '**Combinadas:** juntá de 2 a 4 ganadores. Con 2 aciertos ganás 12 puntos, con 3 ganás 30 y con 4 ganás 70. Si falla uno, se cae.',
  '**Proponé un partido real** con el botón Proponer: tiene que empezar en más de 15 minutos y dentro de 30 días. Si participan 3 o más, ganás +2 puntos.',
  'Los puntos suben tu **nivel** (Hincha, Analista, Estratega, Oráculo, Nostradamus) y tu lugar en el ranking semanal e histórico.',
  '**Mi carta:** con puntos desbloqueás skins que cambian el look de tu carta: Llamas (100), Neón (200), Hielo (350), Glitch (600) y Oro líquido (1000). Necesitás tener la carta vinculada.',
  '**Pase de titular 🎟:** con un Pleno o una combinada de 3 o más aciertos ganás uno, y sube tu chance en el sorteo del 11 (el prode suma hasta 30 de los 100 puntos de peso). Tus estadísticas no cambian.']},
 {k:'apoyo',g:'game',i:'⭐',t:'Apoyá al club',d:'Metas, beneficios y sorteos.',go:[['Ir a Apoyá al club','#apoyar']],s:[
  'En **Apoyá al club** ves las metas de la comunidad con su barra de avance.',
  'También están los beneficios disponibles y los sorteos que se hacen en el stream.',
  'Apoyar es opcional: la liga se puede disfrutar completa sin hacerlo.']},
 {k:'gloss',g:'help',i:'📖',t:'Palabras de la liga',d:'Qué significa cada término.',s:[
  '**Carta:** tu tarjeta de jugador, con foto, posición y atributos.',
  '**Media:** el número grande de la carta. Resume qué tan bueno es el jugador y se mueve con sus goles, asistencias y partidos.',
  '**DT:** director técnico. Tiene su propia ficha.',
  '**Titular, suplente y reserva:** los lugares dentro del equipo. Se ganan o se pierden según el rendimiento.',
  '**Sorteo del 11:** el sorteo que arma el equipo de cada partido.',
  '**Valor y Mercado:** cuánto «vale» un jugador. Sube o baja según cómo rinde.',
  '**Tribuna:** la comunidad (chat, hilos, votaciones y mensajes).',
  '**Viewer:** quien mira el stream y participa desde la página.',
  '**Pleno, Joker, Combinada y Pase de titular:** términos del Prode (ver el tutorial de Prode).',
  '**Skin:** un diseño especial para tu carta. Solo cambia el look.']},
 {k:'faq',g:'help',i:'❓',t:'Problemas frecuentes',d:'Si algo no te anda.',s:[
  '**No puedo entrar con Google:** abrí la página desde su dirección web, no haciendo doble clic sobre un archivo, y permití las ventanas emergentes.',
  '**No veo el chat ni los botones de la comunidad:** tenés que entrar con Google y completar tu perfil.',
  '**No puedo escribirle en privado a alguien:** primero tienen que ser amigos. Mandale la solicitud y esperá a que acepte (ver «Amigos y mensajes privados»).',
  '**No veo mi foto en mi carta:** tu carta tiene que estar vinculada con tu cuenta. Avisale al administrador.',
  '**No puedo editar mis estadísticas:** es a propósito, solo las maneja el administrador.',
  '**La página no muestra lo último:** recargala (F5 en la compu, o deslizá hacia abajo en el celular).',
  '**Escribí algo que no corresponde:** el administrador puede borrar mensajes y bloquear usuarios.']},
 {k:'adm',g:'help',i:'🛡',t:'Para el administrador',d:'Solo lo ves vos.',admin:1,s:[
  'Entrá con tu cuenta de administrador: arriba aparece el botón **Editar**. Al tocarlo se activan los botones para crear y modificar cosas.',
  'Cuando hagas cambios aparece la barra **Guardar y publicar**. Hasta que no la toques, nadie más los ve.',
  'En Jugadores, con la edición activa, el panel **Vincular jugadores con cuentas** te deja asociar cada carta con una cuenta de Google.',
  'En Comunidad → Moderación podés borrar mensajes y bloquear o desbloquear usuarios.',
  '**Ajustes** (con la edición activa) sirve para personalizar el logo, los colores, el fondo y los textos de la liga.']}
];
const tutDone=()=>{try{return JSON.parse(localStorage.getItem('lb_tut')||'{}')}catch(e){return{}}};
const tb=x=>esc(x).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
function pTuto(){
 if(window.__tutGo){UI.tt=window.__tutGo;window.__tutGo=null}
 const L=TUTO.filter(x=>!x.admin||CAN),k=UI.tt&&L.find(x=>x.k===UI.tt)?UI.tt:L[0].k,i=L.findIndex(x=>x.k===k),c=L[i],dn=tutDone(),nd=L.filter(x=>dn[x.k]).length;
 return `<section>${st(lbl('tutoriales'),'','Guía paso a paso, para que no te pierdas')}
 <div class="pn pad"><div class="eye">¿Qué querés hacer?</div><div class="tq">${QUICK.map(([e,t,kk])=>`<button class="tqb ${kk===k?'on':''}" data-a="tt" data-v="${kk}"><span>${e}</span>${esc(t)}</button>`).join('')}</div></div>
 <div class="tprog"><div class="mut"><b>${nd}</b> de ${L.length} partes leídas</div><div class="rel" style="max-width:none;height:10px"><i style="width:${Math.round(nd*100/L.length)}%"></i></div></div>
 ${TG.map(([gk,ge,gn])=>{const it=L.filter(x=>x.g===gk);return it.length?`<div class="tg"><div class="eye">${ge} ${gn}</div><div class="row">${it.map(x=>`<button class="btn sm ${x.k===k?'':'ghost'}" data-a="tt" data-v="${x.k}">${dn[x.k]?'✓ ':x.i+' '}${esc(x.t)}</button>`).join('')}</div></div>`:''}).join('')}
 <div class="pn pad tcard"><div class="eye">Parte ${i+1} de ${L.length}</div><h3 class="h3" style="margin:6px 0 4px">${c.i} ${esc(c.t)}</h3><p class="mut" style="margin:0 0 14px">${esc(c.d)}</p>
 <ol class="tsteps">${c.s.map(x=>`<li>${tb(x)}</li>`).join('')}</ol>
 ${c.tip?`<div class="ttip">💡 ${tb(c.tip)}</div>`:''}
 ${c.go?`<div class="row" style="margin-top:14px;gap:8px">${c.go.map(([l,h])=>`<a class="btn sm" href="${h}">${esc(l)} →</a>`).join('')}</div>`:''}
 <div class="row" style="justify-content:space-between;margin-top:20px;gap:8px">${i>0?`<button class="btn ghost sm" data-a="tt" data-v="${L[i-1].k}">← ${esc(L[i-1].t)}</button>`:'<span></span>'}<button class="btn sm ${dn[c.k]?'ghost':''}" data-a="ttdone" data-v="${c.k}">${dn[c.k]?'✓ Leído (tocá para desmarcar)':'Marcar como leído'}</button>${i<L.length-1?`<button class="btn sm" data-a="tt" data-v="${L[i+1].k}">${esc(L[i+1].t)} →</button>`:'<span></span>'}</div></div></section>`}
const HELPMAP={inicio:'inicio',jugadores:'jug',comunidad:'com',inscripcion:'insc',prode:'prode',calendario:'part',sorteo:'part',envivo:'nums',chat:'nums',goleadores:'nums',mercado:'nums',vitrina:'nums',premios:'nums',noticias:'nums',diario:'nums',apoyar:'apoyo',tutoriales:'menu'};
Object.assign(ACT,{
 ttdone:t=>{const d=tutDone();if(d[t.dataset.v])delete d[t.dataset.v];else d[t.dataset.v]=1;try{localStorage.setItem('lb_tut',JSON.stringify(d))}catch(e){}render()},
 help:()=>{const R=route(),k=R.pid?'jug':(HELPMAP[R.page]||'inicio'),c=TUTO.find(x=>x.k===k)||TUTO[0];
  openModal(`<button class="x" data-a="close" aria-label="Cerrar">×</button><div class="eye">Ayuda rápida</div><h2 class="h2">${c.i} ${esc(c.t)}</h2><p class="mut" style="margin:6px 0 14px">${esc(c.d)}</p><ol class="tsteps">${c.s.slice(0,4).map(x=>`<li>${tb(x)}</li>`).join('')}</ol>${c.s.length>4?`<p class="mut">…y ${c.s.length-4} paso${c.s.length-4>1?'s':''} más en el tutorial completo.</p>`:''}<div class="row" style="margin-top:14px;gap:8px"><button class="btn" data-a="helpgo" data-v="${k}">Ver tutorial completo</button><button class="btn ghost" data-a="helpgo" data-v="menu">🧭 Mapa de la página</button></div>`)},
 helpgo:t=>{UI.tt=t.dataset.v;closeModal();if(location.hash==='#tutoriales'){render();scrollTo(0,0)}else location.hash='#tutoriales'}
});
function welcome(){try{if(localStorage.getItem('lb_welcome'))return;localStorage.setItem('lb_welcome','1')}catch(e){return}
 if(CAN||!$('#modal')||!$('#modal').hidden||/^#ov-/.test(location.hash))return;
 openModal(`<button class="x" data-a="close" aria-label="Cerrar">×</button><div class="eye">Primera visita</div><h2 class="h2">¡Bienvenido a ${esc(S.set.name)}! 👋</h2><p class="mut" style="margin:6px 0 14px">Cuatro cosas para que no te pierdas:</p><ol class="tsteps"><li><b>☰ Menú</b> (arriba): todas las secciones, con su ícono.</li><li><b>Barra de abajo</b> (celular): lo más usado, a un toque.</li><li><b>Botón ?</b> (abajo a la derecha): te explica la pantalla donde estás.</li><li><b>Entrar con Google</b> (arriba a la derecha): para chatear, votar, pronosticar y escribirles en privado a tus amigos.</li></ol><div class="row" style="margin-top:14px;gap:8px"><button class="btn" data-a="helpgo" data-v="inicio">Hacer el recorrido</button><button class="btn ghost" data-a="close">Explorar yo solo</button></div>`)}
Object.assign(ACT,{
 tt:t=>{UI.tt=t.dataset.v;render();scrollTo(0,0)},
 lkgo:t=>{if(!CAN)return;const p=by('players',t.dataset.i),sel=$('[data-lksel="'+t.dataset.i+'"]'),v=sel&&sel.value;if(!p)return;if(!v){toast('Elegí una cuenta primero');return}if(linkUid(p.id,v)){render();toast('Vinculado: '+p.nick+'. Tocá Guardar y publicar para confirmarlo')}},
 ffedit:t=>{const p0=by('players',t.dataset.i);if(!p0||!ME||p0.uid!==ME.uid)return;const p=ovl(p0),fo=FOOT.map(([v,l])=>`<option value="${esc(v)}" ${(p.foot||'')===v?'selected':''}>${esc(l)}</option>`).join(''),em=[...new Set([p.emoji,...EMO].filter(Boolean))].map(e=>`<option ${e===p.emoji?'selected':''}>${esc(e)}</option>`).join('');
  openModal(`<button class="x" data-a="close" aria-label="Cerrar">×</button><h2 class="h2">Editar mi ficha</h2><p class="mut" style="margin:6px 0 0">Solo datos de tu personaje. Los números los maneja el administrador.</p>
  <form id="ffm" class="fm"><div class="fl"><label for="ff_r">Nombre del personaje</label><input id="ff_r" type="text" maxlength="24" value="${esc(p.real||'')}"></div>
  <div class="grid g2"><div class="fl"><label for="ff_a">Altura (cm)</label><input id="ff_a" type="number" min="140" max="215" value="${p.alt?esc(p.alt):''}"></div><div class="fl"><label for="ff_f">Pierna hábil</label><select id="ff_f">${fo}</select></div></div>
  <div class="grid g2"><div class="fl"><label for="ff_c">País del personaje</label><input id="ff_c" type="text" maxlength="20" value="${esc(p.country||'')}"></div><div class="fl"><label for="ff_e">Emoji de avatar</label><select id="ff_e"><option value=""></option>${em}</select></div></div>
  <div class="fl"><label for="ff_s">Estilo de juego</label><input id="ff_s" type="text" maxlength="40" value="${esc(p.style||'')}" placeholder="Pase filtrado y gambeta"></div>
  <div class="fl"><label for="ff_q">Frase del personaje</label><input id="ff_q" type="text" maxlength="60" value="${esc(p.quote||'')}"></div>
  <div class="fl"><label for="ff_b">Su historia</label><textarea id="ff_b" rows="6" maxlength="600" placeholder="De dónde viene, cómo juega, qué sueña...">${esc(p.bio||'')}</textarea></div>
  <button class="btn" type="submit">Guardar mi ficha</button></form>`)}
});
D.addEventListener('submit',async e=>{if(e.target.id!=='ffm')return;e.preventDefault();
 if(!ME||!window.__saveFicha){toast('Entrá con Google primero');return}
 const v=i=>($('#'+i).value||'').trim(),a=Math.round(+v('ff_a'));
 if(v('ff_a')&&(a<140||a>215)){toast('La altura tiene que estar entre 140 y 215 cm');return}
 const d={real:v('ff_r'),foot:$('#ff_f').value,country:v('ff_c'),emoji:$('#ff_e').value,style:v('ff_s'),quote:v('ff_q'),bio:v('ff_b')};if(v('ff_a'))d.alt=a;
 const b=e.target.querySelector('button[type=submit]');b.disabled=true;
 try{await window.__saveFicha(d);closeModal();toast('Ficha guardada ✅')}catch(x){console.error(x);b.disabled=false;toast(x&&x.code==='permission-denied'?'No tenés permiso: falta publicar las reglas nuevas (firebase deploy --only firestore)':'No se pudo guardar ('+((x&&x.code)||'error')+')')}});
D.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='ff_b'&&!e.shiftKey)e.stopPropagation()},true);

/* ---------- arranque ---------- */
D.getElementById('app').innerHTML=defs+'<div id="bg"><div id="bgv"></div><div id="pgbg"></div></div><canvas id="bg3d" aria-hidden="true"></canvas><div id="root"></div><div id="modal" hidden></div><div id="toast" class="toast" hidden></div>';
render();setTimeout(init3d,300);setTimeout(welcome,1500);
if(location.protocol==='file:')D.body.insertAdjacentHTML('afterbegin','<div class="ex" style="line-height:1.4">⚠ Abriste el archivo con doble clic: Google no deja iniciar sesión así. Abrí la página en <b>https://liga-el-bachero.web.app</b> (después de firebase deploy) o en <b>http://localhost:5000</b> (firebase serve).</div>');
(async()=>{
 let api=null;try{api=await window.FBP}catch(e){}
 if(!api)return;FB=api;
 DL={save:async({filename,data})=>{const a=D.createElement('a');a.href=URL.createObjectURL(data);a.download=filename;D.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},600)}};
 FB.onAuth(u=>{ME=u;CAN=!!(u&&FB.isAdmin(u));ASSETS=CAN?{}:null;ART=CAN?{}:null;editing=CAN&&ls.get('liga_edit')==='1';
  if(u&&!CAN)toast('Entraste como '+(u.displayName||u.email)+'. Solo el administrador puede editar');
  render();draftCheck();maybeSeed()});
 if(FB.watchFichas)FB.watchFichas(m=>{FIC=m;render()},e=>console.warn('fichas',e));
 if(FB.watchPhotos)FB.watchPhotos(m=>{PHO=m;PHR=true;render()},e=>console.warn('fotos',e));
 FB.watch(onRemote,e=>{console.error(e);toast('No se pudo leer la nube. Se muestra la copia incluida en la página')});
})();
})();
