/* Fase 3: perfil ABF (identidad) y facciones. No toca estadísticas, valores, puntos ni cartas. */
import {L,F,C,D,E,state,draft,page,action,banner,paint,toast,input,area,select,btn,head,loginGate,faction,facChip,nameOf,season,myUser,safeColor,seedFactions,clearDraft,val} from './core.js';

export const MARCOS=[['','Clásico'],['oro','Dorado'],['neon','Neón'],['sombra','Sombra']];
export const INSIGNIAS=['⚽','🏆','🔥','🧤','🎯','👑','🦁','🐺','⚡','🛡️','🚀','🎙️'];

const photoOf=uid=>(state.fotos[uid]||{}).photo||(state.users[uid]||{}).photo||'⚽';
export const avatar=(uid,s=40)=>{const p=photoOf(uid);return /^(https:|data:image)/.test(p)?`<img class="av" src="${E(p)}" alt="" width="${s}" height="${s}" referrerpolicy="no-referrer">`:`<span class="av" style="width:${s}px;height:${s}px;font-size:${Math.round(s*.55)}px">${E(p)}</span>`};
export const userLink=uid=>`<a class="lk" href="#u-${E(uid)}">${E(nameOf(uid))}</a>`;
const teamName=id=>(state.teams.find(t=>t.id===id)||{}).name||'';
const cardOf=uid=>L.S().players.find(p=>p.uid===uid);

/* ¿puede cambiar de facción ahora? (la misma regla que controla la base) */
export const canChangeFaction=p=>!p||!p.faction||(!!season()&&p.factionSeason!==season());

function editor(uid){
 const p=state.perfiles[uid]||{},can=canChangeFaction(p),facs=state.facs.filter(f=>f.active!==false);
 const badges=draft.pf_badges!==undefined?draft.pf_badges:(p.badges||[]);
 return `<div class="pn pad"><div class="eye">Editar mi identidad</div><div class="fm">
 ${can?select('pf_faction','Mi facción'+(p.faction?' (podés cambiarla una vez por temporada)':''),[...(p.faction?[]:[['','Elegí tu facción']]),...facs.map(f=>[f.id,f.icon+' '+f.name])],p.faction||''):`<div class="fl"><label>Mi facción</label><div>${facChip(p.faction)} <span class="mut">Ya la elegiste esta temporada.</span></div></div>`}
 ${facs.length?'':'<p class="mut">Todavía no hay facciones creadas.</p>'}
 ${select('pf_team','Mi equipo',[['','Sin equipo'],...state.teams.filter(t=>t.st==='ok'||t.owner===uid).map(t=>[t.id,t.name+(t.st==='ok'?'':' (pendiente)')])],p.team||'')}
 <p class="mut" style="margin:0">¿No está tu equipo? <a class="lk" href="#equipos">Crealo acá</a> y aparece en esta lista.</p>
 ${area('pf_desc','Descripción corta',p.desc,200,2)}
 ${area('pf_historia','Mi historia',p.historia,1000,6)}
 ${area('pf_tray','Trayectoria (clubes, logros, momentos)',p.trayectoria,600,4)}
 <div class="grid g2">${input('pf_c1','Color principal',safeColor(p.c1,'#1d4ed8'),'type="color"')}${input('pf_c2','Color secundario',safeColor(p.c2,'#0b1230'),'type="color"')}</div>
 ${select('pf_frame','Marco del perfil',MARCOS,p.frame||'')}
 <div class="fl"><label>Insignias (hasta 3)</label><div class="chips">${INSIGNIAS.map(i=>`<button class="chip ${badges.includes(i)?'on':''}" data-abf="badge" data-id="${i}">${i}</button>`).join('')}</div></div>
 ${btn('saveProfile','Guardar mi perfil')}</div></div>`;
}

function view(uid){
 const own=state.me&&state.me.uid===uid,p=state.perfiles[uid]||{},u=state.users[uid]||{};
 if(!own&&!p.name&&!u.name&&!cardOf(uid)&&!state.trofeos.some(t=>t.uid===uid))return head('Perfil ABF','Perfil','')+(state.me?'<div class="empty">Este perfil no existe.</div>':loginGate('Perfil ABF'));
 const card=cardOf(uid),tr=state.trofeos.filter(t=>t.uid===uid||(!t.uid&&card&&t.playerId===card.id)).sort((a,b)=>String(b.date).localeCompare(String(a.date))),ficha=L.ficha(uid)||{};
 const extra=(window.ABFX||[]).map(f=>f(uid,own)).join('');
 return `<div class="pn pad pfh pf-${E(p.frame||'clasico')}" style="--p1:${safeColor(p.c1,'#1d4ed8')};--p2:${safeColor(p.c2,'#0b1230')}">
 <div class="row" style="gap:16px">${avatar(uid,84)}<div><h2 class="h2" style="margin:0">${E(p.name||u.name||(card&&card.nick)||'?')} ${(p.badges||[]).slice(0,3).map(E).join(' ')}</h2>
 <div class="row" style="gap:8px;margin-top:6px">${facChip(p.faction)||'<span class="mut">Sin facción</span>'}${p.team&&teamName(p.team)?`<span class="tag">🛡️ ${E(teamName(p.team))}</span>`:''}${card?`<a class="tag acc" href="#jugador-${E(card.id)}">⚽ Ver carta: ${E(card.nick)}</a>`:''}</div>
 ${p.desc?`<p style="margin:10px 0 0">${E(p.desc)}</p>`:''}</div></div></div>
 ${p.historia||ficha.bio?`<div class="pn pad"><div class="eye">Historia</div><p>${L.ml(p.historia||ficha.bio)}</p></div>`:''}
 ${p.trayectoria?`<div class="pn pad"><div class="eye">Trayectoria</div><p>${L.ml(p.trayectoria)}</p></div>`:''}
 <div class="pn pad"><div class="eye">Vitrina de trofeos</div>${tr.length?`<div class="grid g3">${tr.map(t=>`<div class="trof"><b>🏆 ${E(t.title)}</b><span class="mut">${E(L.fmtD(t.date))}</span></div>`).join('')}</div>`:'<p class="mut">Todavía sin trofeos. Los premios semanales y el Balón de Oro aparecen acá.</p>'}</div>
 ${extra}
 ${own?(myUser()?editor(uid):'<div class="pn pad"><b>Primero creá tu perfil de la comunidad (nombre y foto).</b><div style="margin-top:8px"><a class="btn sm" href="#comunidad">Crearlo ahora</a></div></div>'):''}
 ${own&&card?`<div class="pn pad"><div class="eye">Datos del personaje</div><p class="mut">Altura, pie, país, estilo, frase y skin se editan desde tu carta.</p><a class="btn sm ghost" href="#jugador-${E(card.id)}">Ir a mi carta</a></div>`:''}`;
}

page('perfil',arg=>{
 if(arg)return view(arg);
 if(!state.me)return head('Mi ABF','Tu identidad en la asociación','Creá tu perfil, elegí tu facción y juntá trofeos.')+loginGate('Mi ABF');
 const p=state.perfiles[state.me.uid]||{};
 const step=!myUser()?1:!p.faction?2:3;
 return head('Mi ABF','Mi perfil')+(step<3?`<div class="pn pad pasos"><div class="eye">Tu ingreso en 3 pasos</div><ol><li class="ok">Entrar con Google ✅</li><li class="${step>1?'ok':''}">${step>1?'Perfil creado ✅':'<a class="lk" href="#comunidad">Crear tu perfil (nombre y foto)</a>'}</li><li>Elegir tu facción (abajo)</li></ol></div>`:'')+view(state.me.uid);
});

action('badge',id=>{const p=state.perfiles[state.me.uid]||{},cur=[...(draft.pf_badges!==undefined?draft.pf_badges:(p.badges||[]))],i=cur.indexOf(id);if(i>=0)cur.splice(i,1);else if(cur.length<3)cur.push(id);else return toast('Podés elegir hasta 3 insignias');draft.pf_badges=cur;paint()});

action('saveProfile',async()=>{
 const uid=state.me.uid,p=state.perfiles[uid],u=myUser();if(!u)return toast('Primero creá tu perfil de la comunidad');
 const get=(k,v)=>draft[k]!==undefined?draft[k]:(v??'');
 let fac=p&&p.faction||'',facS=p&&p.factionSeason||'';
 const chosen=get('pf_faction',fac);
 if(chosen&&chosen!==fac){if(!canChangeFaction(p))return toast('Ya cambiaste de facción esta temporada');
  if(fac&&!confirm('Vas a cambiar de facción. No vas a poder volver a cambiar hasta la próxima temporada.'))return;fac=chosen;facS=season()}
 const data={name:u.name,faction:fac,factionSeason:facS,team:get('pf_team',p&&p.team),desc:String(get('pf_desc',p&&p.desc)).trim().slice(0,200),historia:String(get('pf_historia',p&&p.historia)).trim().slice(0,1000),trayectoria:String(get('pf_tray',p&&p.trayectoria)).trim().slice(0,600),c1:safeColor(get('pf_c1',p&&p.c1),'#1d4ed8'),c2:safeColor(get('pf_c2',p&&p.c2),'#0b1230'),frame:get('pf_frame',p&&p.frame),badges:draft.pf_badges!==undefined?draft.pf_badges:(p&&p.badges||[]),at:F.serverTimestamp(),since:p?p.since:F.serverTimestamp()};
 await F.setDoc(D('perfiles',uid),data);clearDraft('pf_');toast('Perfil guardado');
});

/* ---------- facciones ---------- */
const members=id=>Object.values(state.perfiles).filter(p=>p.faction===id);
/* ranking por promedio de miembros activos, para que no gane siempre la facción más numerosa */
export function ranking(){return state.facs.filter(f=>f.active!==false).map(f=>{const m=members(f.id),act=m.map(p=>cardOf(p.id)).filter(Boolean).map(c=>L.rendimiento(c.id)).filter(r=>r!=null);return{f,m,activos:act.length,prom:act.length?act.reduce((a,b)=>a+b,0)/act.length:0}}).sort((a,b)=>b.prom-a.prom||b.m.length-a.m.length)}

page('facciones',()=>{
 const mine=state.me&&(state.perfiles[state.me.uid]||{}).faction;
 return head('Facciones ABF','¿De qué lado estás?','Cada persona elige su facción, juegue o no en un equipo. Se puede cambiar una vez por temporada.')
 +`<div class="grid g2">${ranking().map((r,i)=>`<div class="pn pad fcard" style="--fc:${safeColor(r.f.c,'#7ea6ff')}"><div class="row" style="justify-content:space-between"><b class="h3">${E(r.f.icon)} ${E(r.f.name)}</b>${r.prom?`<span class="tag acc">${i+1}º · ${r.prom.toFixed(1)} pts</span>`:''}</div><div class="mut">${E(r.f.lema||'')}</div><div style="margin:10px 0"><b>${r.m.length}</b> miembro${r.m.length===1?'':'s'}${r.activos?` · ${r.activos} jugando`:''}</div><div class="chips">${r.m.slice(0,30).map(p=>`<a class="chip" href="#u-${E(p.id)}">${avatar(p.id,20)} ${E(p.name||'?')}</a>`).join('')}</div>${mine===r.f.id?'<div class="up" style="margin-top:8px">★ Tu facción</div>':''}</div>`).join('')||'<div class="empty">Las facciones todavía no están creadas.</div>'}</div>
 <p class="mut">El ranking es el promedio de rendimiento de los miembros que juegan.</p>
 ${state.me?(mine?'':'<a class="btn" href="#perfil">Elegir mi facción</a>'):loginGate('Facciones')}
 ${state.admin?adminFacs():''}`;
});

function adminFacs(){return `<div class="pn pad"><div class="eye">🛡 Facciones · administración</div>${state.facs.map(f=>`<details><summary>${E(f.icon)} ${E(f.name)}${f.active===false?' (oculta)':''}</summary><div class="fm">${input(`fa_${f.id}_icon`,'Ícono',f.icon,'maxlength="8"')}${input(`fa_${f.id}_name`,'Nombre',f.name,'maxlength="20"')}${input(`fa_${f.id}_c`,'Color',safeColor(f.c,'#7ea6ff'),'type="color"')}${input(`fa_${f.id}_lema`,'Lema',f.lema,'maxlength="60"')}${select(`fa_${f.id}_active`,'Estado',[['1','Activa'],['0','Oculta']],f.active===false?'0':'1')}${btn('saveFac','Guardar',f.id,'sm')}</div></details>`).join('')}
 <details><summary>➕ Nueva facción</summary><div class="fm">${input('fa_new_icon','Ícono','⚽','maxlength="8"')}${input('fa_new_name','Nombre','','maxlength="20"')}${input('fa_new_c','Color','#30d158','type="color"')}${input('fa_new_lema','Lema','','maxlength="60"')}${btn('newFac','Crear','','sm')}</div></details>
 ${state.facs.length?'':btn('seedFacs','Crear las 4 facciones iniciales','','sm')}</div>`}

action('seedFacs',async()=>{await seedFactions();toast('Facciones creadas')});
action('saveFac',async id=>{const f=faction(id),g=(k,v)=>draft[`fa_${id}_${k}`]!==undefined?draft[`fa_${id}_${k}`]:v;await F.setDoc(D('facciones',id),{icon:g('icon',f.icon),name:String(g('name',f.name)).trim()||f.name,c:g('c',f.c),lema:g('lema',f.lema||''),active:String(g('active',f.active===false?'0':'1'))==='1',order:f.order||9});clearDraft(`fa_${id}_`);toast('Facción guardada')});
action('newFac',async()=>{const name=String(val('fa_new_name')).trim();if(name.length<2)return toast('Poné el nombre');await F.addDoc(C('facciones'),{name,icon:val('fa_new_icon')||'⚽',c:val('fa_new_c')||'#30d158',lema:val('fa_new_lema'),active:true,order:state.facs.length+1});clearDraft('fa_new_');toast('Facción creada')});

banner(()=>{if(!state.me||!myUser())return'';const p=state.perfiles[state.me.uid];if(p&&p.faction)return'';return `<div class="pn pad avisof"><b>⚔️ Elegí tu facción</b> <span class="mut">Es parte de tu identidad en la ABF.</span> <a class="btn sm" href="#perfil">Elegir ahora</a></div>`});
