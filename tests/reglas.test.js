const P='demo-abf',ROOT=`projects/${P}/databases/(default)/documents`,API=`http://127.0.0.1:8085/v1/${ROOT}`;
const b64=o=>Buffer.from(JSON.stringify(o)).toString('base64url');
const U={alice:{n:'Alice'},bob:{n:'Bob'},eve:{n:'Eve'},carl:{n:'Carl'},due:{n:'Dueño',e:'veraluca24@gmail.com'},mod:{n:'Mods',e:'elbacherocontacto@gmail.com'},fake:{n:'Fake',e:'elbacherocontacto@gmail.com',v:false},rando:{n:'Rando',e:'otro@gmail.com'}};
const uid=k=>'uid'+k+'0000000000';
const tok=k=>{if(k==='owner')return'owner';const u=U[k],t=Math.floor(Date.now()/1000);return b64({alg:'none',typ:'JWT'})+'.'+b64({iss:`https://securetoken.google.com/${P}`,aud:P,iat:t,exp:t+3600,auth_time:t,sub:uid(k),user_id:uid(k),email:u.e||k+'@x.com',email_verified:u.v!==false,firebase:{sign_in_provider:'google.com'}})+'.'};
const val=v=>v===null?{nullValue:null}:Array.isArray(v)?{arrayValue:{values:v.map(val)}}:typeof v==='boolean'?{booleanValue:v}:typeof v==='number'?(Number.isInteger(v)?{integerValue:String(v)}:{doubleValue:v}):typeof v==='string'?{stringValue:v}:{mapValue:{fields:fields(v)}};
const fields=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,val(v)]));
const AC='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const id=()=>Array.from({length:20},()=>AC[Math.random()*AC.length|0]).join('');
async function commit(as,w){const r=await fetch(API+':commit',{method:'POST',headers:{Authorization:'Bearer '+tok(as),'Content-Type':'application/json'},body:JSON.stringify({writes:[w]})});const j=await r.json();return{ok:r.ok,code:r.status,msg:(j.error||{}).message||''}}
const st=l=>l.map(f=>({fieldPath:f,setToServerValue:'REQUEST_TIME'}));
const create=(as,path,d,ts=[])=>commit(as,{update:{name:ROOT+'/'+path,fields:fields(d)},updateTransforms:st(ts)});
const upd=(as,path,d,mask)=>commit(as,{update:{name:ROOT+'/'+path,fields:fields(d)},updateMask:{fieldPaths:mask||Object.keys(d)},currentDocument:{exists:true}});
const rx=(as,path,emoji,who)=>commit(as,{transform:{document:ROOT+'/'+path,fieldTransforms:[{fieldPath:'rx.'+who,appendMissingElements:{values:[val(emoji)]}}]}});
const del=(as,path)=>commit(as,{delete:ROOT+'/'+path});
const read=async(as,path)=>{const r=await fetch(API+'/'+path,{headers:{Authorization:'Bearer '+tok(as)}});return{ok:r.ok||r.status===404,code:r.status}};
let pass=0,fail=0;const out=[];
async function T(kind,label,fn){const r=await fn();const good=kind==='SI'?r.ok:!r.ok&&r.code===403;good?pass++:(fail++,out.push(`FALLA [debía ${kind==='SI'?'permitir':'bloquear'}] ${label} -> ${r.code} ${r.msg||''}`.slice(0,260)))}
const SI=(l,f)=>T('SI',l,f),NO=(l,f)=>T('NO',l,f);
const A=uid('alice'),B=uid('bob'),E=uid('eve'),C=uid('carl'),BAD='"><img src=x onerror=alert(1)>',XID=encodeURIComponent('x"y');
(async()=>{
await fetch(`http://127.0.0.1:8085/emulator/v1/${ROOT}`,{method:'DELETE'});
const prof=k=>({name:U[k].n,team:'',country:'',photo:'⚽',pts:{m:0,c:0,r:0,v:0}});
for(const k of ['alice','bob','eve','carl'])await SI('crear perfil '+k,()=>create(k,'users/'+uid(k),prof(k)));
/* administradores */
await SI('dueño escribe la liga',()=>create('due','liga/players',{json:'[]'}));
await SI('moderadores escriben la liga',()=>create('mod','liga/matches',{json:'[]'}));
await NO('correo de moderadores sin verificar',()=>create('fake','liga/x1',{json:'[]'}));
await NO('otro correo escribe la liga',()=>create('rando','liga/x2',{json:'[]'}));
await NO('usuario común escribe la liga',()=>create('alice','liga/x3',{json:'[]'}));
await SI('visitante lee la liga',()=>fetch(API+'/liga/players').then(r=>({ok:r.ok,code:r.status})));
/* chat */
const msg=(u,k,x={})=>({uid:u,name:U[k].n,photo:'⚽',text:'hola',rx:{},...x});
const m1=id();
await SI('enviar mensaje',()=>create('alice','chat/'+m1,msg(A,'alice'),['at']));
await SI('reaccionar',()=>rx('bob','chat/'+m1,'🔥',B));
await NO('reacción inventada',()=>rx('bob','chat/'+m1,'<b>',B));
await NO('reaccionar en nombre de otro',()=>rx('bob','chat/'+m1,'🔥',E));
await NO('rx que no es lista',()=>upd('bob','chat/'+m1,{rx:{[B]:5}},['rx.'+B]));
await NO('mensaje con campo id',()=>create('eve','chat/'+id(),msg(E,'eve',{id:BAD}),['at']));
await NO('mensaje con id elegido a mano',()=>create('eve','chat/'+XID,msg(E,'eve'),['at']));
await NO('mensaje con nombre de otro',()=>create('eve','chat/'+id(),msg(E,'eve',{name:'Dueño'}),['at']));
await NO('mensaje con foto ajena',()=>create('eve','chat/'+id(),msg(E,'eve',{photo:'https://malo.example/x.png'}),['at']));
await SI('borrar mensaje propio',()=>del('alice','chat/'+m1));
/* hilos */
await SI('admin publica entrada',()=>create('mod','posts/p1',{kind:'entrada',title:'t',body:'b'},['at']));
const cm=(u,k,x={})=>({uid:u,name:U[k].n,photo:'⚽',text:'ok',pin:false,...x});
await SI('comentar',()=>create('alice','posts/p1/c/'+id(),cm(A,'alice'),['at']));
await SI('responder',()=>create('bob','posts/p1/c/'+id(),cm(B,'bob',{to:A,toN:'Alice'}),['at']));
await NO('comentario con id raro',()=>create('eve','posts/p1/c/'+XID,cm(E,'eve'),['at']));
await NO('comentario con campo extra',()=>create('eve','posts/p1/c/'+id(),cm(E,'eve',{id:BAD}),['at']));
/* presencia */
await SI('presencia',()=>create('alice','presence/'+A,{name:'Alice',photo:'⚽',ts:Date.now()}));
await SI('presencia repetida',()=>create('alice','presence/'+A,{name:'Alice',photo:'⚽',ts:Date.now()+1}));
await NO('presencia con nombre falso',()=>create('eve','presence/'+E,{name:'Alice',photo:'⚽',ts:1}));
/* amistad: mismo orden que la página */
const fr=(s,n)=>({st:s,name:n,photo:'⚽'});
await SI('pedir amistad (mi lista)',()=>create('alice',`fr/${A}/l/${B}`,fr('sent','Bob'),['at']));
await SI('pedir amistad (su lista)',()=>create('alice',`fr/${B}/l/${A}`,fr('in','Alice'),['at']));
await NO('quien pide se acepta solo (mi lista)',()=>upd('alice',`fr/${A}/l/${B}`,{st:'ok'}));
await NO('quien pide se acepta solo (su lista)',()=>upd('alice',`fr/${B}/l/${A}`,{st:'ok'}));
const pair=[A,B].sort().join('_'),dm=(u,k)=>({uid:u,name:U[k].n,text:'psst'});
await NO('privado antes de aceptar',()=>create('alice',`dm/${pair}/m/${id()}`,dm(A,'alice'),['at']));
await SI('aceptar (mi lista)',()=>upd('bob',`fr/${B}/l/${A}`,{st:'ok'}));
await SI('aceptar (su lista)',()=>upd('bob',`fr/${A}/l/${B}`,{st:'ok'}));
await SI('privado entre amigos',()=>create('alice',`dm/${pair}/m/${id()}`,dm(A,'alice'),['at']));
await SI('leer privados siendo amigo',()=>read('bob',`dm/${pair}/m/zzz`));
await NO('tercero lee privados',()=>read('eve',`dm/${pair}/m/zzz`));
await NO('forzar ok en mi lista',()=>create('eve',`fr/${E}/l/${C}`,fr('ok','Carl'),['at']));
await NO('forzar ok en la del otro',()=>create('eve',`fr/${C}/l/${E}`,fr('ok','Eve'),['at']));
await NO('"sent" en lista ajena',()=>create('eve',`fr/${C}/l/${E}`,fr('sent','Eve'),['at']));
await SI('quitar amigo (mi lista)',()=>del('alice',`fr/${A}/l/${B}`));
await SI('quitar amigo (su lista)',()=>del('alice',`fr/${B}/l/${A}`));
await NO('privado después de quitar',()=>create('bob',`dm/${pair}/m/${id()}`,dm(B,'bob'),['at']));
/* inscripciones: forma exacta que manda la página */
const sg=(x={})=>({nick:'Pepe',pos:'DEL',real:'Pepito',alt:178,foot:'Derecha',country:'Argentina',style:'rápido',quote:'vamos',emoji:'⚽',role:'',tac:'',st:'pend',uname:'Alice',...x});
await SI('inscribirse',()=>create('alice','signups/'+A,sg(),['at']));
await SI('inscribirse sin altura, DT',()=>create('bob','signups/'+B,sg({alt:null,pos:'DT',tac:'4-2-3-1',foot:'',role:'Capitán',uname:'Bob'}),['at']));
await NO('texto enorme',()=>create('eve','signups/'+E,sg({quote:'x'.repeat(5000),uname:'Eve'}),['at']));
await NO('campo extra',()=>create('eve','signups/'+E,sg({extra:'1',uname:'Eve'}),['at']));
await NO('inscribirse ya aceptado',()=>create('eve','signups/'+E,sg({st:'ok',uname:'Eve'}),['at']));
await SI('moderador rechaza',()=>upd('mod','signups/'+A,{st:'no',why:'nick'}));
await SI('reenviar tras rechazo',()=>create('alice','signups/'+A,sg({nick:'Pepe2'}),['at']));
await SI('dueño acepta',()=>upd('due','signups/'+A,{st:'ok',pid:'abc1234'}));
await NO('reabrir una aceptada',()=>create('alice','signups/'+A,sg(),['at']));
await NO('borrar una aceptada',()=>del('alice','signups/'+A));
await SI('borrar una pendiente',()=>del('bob','signups/'+B));
/* prode */
const STDX=[{id:'o25',k:'o25',q:'¿Más de 2,5 goles?',o:['Sí','No']},{id:'btts',k:'btts',q:'¿Marcan los dos equipos?',o:['Sí','No']}];
const ev=(x={})=>({home:'Boca',away:'River',comp:'',kick:Date.now()+86400000,st:'open',res:null,xq:[...STDX,{id:'c0',q:'¿Roja?',o:['Sí','No'],a:null},{id:'c1',q:'¿Penal?',o:['Sí','No'],a:null},{id:'c2',q:'¿Quién?',o:['A','B','C','D'],a:null}],by:A,byName:'Alice',...x});
const e1=id(),e2=id();
await SI('proponer partido con 5 extras',()=>create('alice','prode/'+e1,ev(),['at']));
await SI('proponer partido sin extras',()=>create('alice','prode/'+e2,ev({xq:[]}),['at']));
await NO('extra con id malicioso',()=>create('eve','prode/'+id(),ev({by:E,byName:'Eve',xq:[{id:BAD,q:'q',o:['a','b'],a:null}]}),['at']));
await NO('extra que no es objeto',()=>create('eve','prode/'+id(),ev({by:E,byName:'Eve',xq:[5]}),['at']));
await NO('partido con id raro',()=>create('eve','prode/'+XID,ev({by:E,byName:'Eve'}),['at']));
await SI('pronosticar',()=>create('bob',`prode/${e1}/picks/${B}`,{w:'L',h:1,a:0,x:{c0:1},jk:false},['at']));
await SI('combinada',()=>create('bob','combis/'+id(),{uid:B,legs:[{e:e1,w:'L'},{e:e2,w:'V'}]},['at']));
await NO('combinada mal formada',()=>create('eve','combis/'+id(),{uid:E,legs:[1,2]},['at']));
/* avisos */
const nt=(u,n,x={})=>({from:u,name:n,text:'te mencionó en el chat 💬',read:false,...x});
await SI('aviso',()=>create('alice',`notifs/${B}/i/${id()}`,nt(A,'Alice'),['at']));
await SI('aviso del moderador sin perfil',()=>create('mod',`notifs/${A}/i/${id()}`,nt(uid('mod'),'Admin'),['at']));
await NO('aviso falso de Admin',()=>create('eve',`notifs/${B}/i/${id()}`,nt(E,'Admin'),['at']));
await NO('aviso con campo id',()=>create('eve',`notifs/${B}/i/${id()}`,nt(E,'Eve',{id:BAD}),['at']));
/* partidos entre viewers */
const vm={ua:A,na:'Alice',ub:B,nb:'Bob',game:'PES',comp:'',ga:1,gb:0,sa:'',sb:'',evt:'',mvp:'',txt:'',st:'pend'},v1=id();
await SI('cargar partido entre viewers',()=>create('alice','vm/'+v1,vm,['at']));
await SI('rival confirma',()=>upd('bob','vm/'+v1,{st:'ok'}));
await NO('partido con id raro',()=>create('alice','vm/'+XID,vm,['at']));
/* perfiles y facciones */
const pf=(k,x={})=>({name:U[k].n,faction:'',factionSeason:'',team:'',desc:'',historia:'',trayectoria:'',c1:'#1d4ed8',c2:'#0b1230',frame:'',badges:[],...x});
await SI('moderador configura temporada',()=>create('mod','abf/config',{season:'s1'}));
await NO('usuario cambia la configuración',()=>create('alice','abf/config',{season:'s9'}));
await SI('crear facciones',()=>create('mod','facciones/f1',{name:'Fuego',icon:'🔥',c:'#ff453a',lema:'',active:true,order:1}));
await SI('crear facción 2',()=>create('mod','facciones/f2',{name:'Hielo',icon:'❄️',c:'#4da3ff',lema:'',active:true,order:2}));
await SI('crear facción oculta',()=>create('mod','facciones/f3',{name:'X',icon:'x',c:'#000000',lema:'',active:false,order:3}));
await NO('usuario crea facción',()=>create('alice','facciones/f9',{name:'Y'}));
await NO('elegir facción oculta',()=>create('alice','perfiles/'+A,pf('alice',{faction:'f3',factionSeason:'s1'}),['at','since']));
await NO('elegir facción inexistente',()=>create('alice','perfiles/'+A,pf('alice',{faction:'zz',factionSeason:'s1'}),['at','since']));
await SI('crear perfil con facción',()=>create('alice','perfiles/'+A,pf('alice',{faction:'f1',factionSeason:'s1',badges:['⚽','🏆']}),['at','since']));
await SI('crear perfil sin facción',()=>create('bob','perfiles/'+B,pf('bob'),['at','since']));
await NO('perfil ajeno',()=>create('eve','perfiles/'+C,pf('carl'),['at','since']));
await NO('perfil con nombre de otro',()=>create('carl','perfiles/'+C,pf('alice'),['at','since']));
await NO('perfil con puntos inventados',()=>create('carl','perfiles/'+C,pf('carl',{pts:9999}),['at','since']));
await NO('insignia con código',()=>create('carl','perfiles/'+C,pf('carl',{badges:[BAD]}),['at','since']));
const cur=async k=>(await (await fetch(API+'/perfiles/'+uid(k),{headers:{Authorization:'Bearer owner'}})).json()).fields.since;
const edit=async(k,x)=>{const since=await cur(k);return commit(k,{update:{name:ROOT+'/perfiles/'+uid(k),fields:{...fields(pf(k,x)),since}},updateTransforms:st(['at'])})};
await SI('editar historia',()=>edit('alice',{faction:'f1',factionSeason:'s1',historia:'nací en la cancha'}));
await SI('elegir facción por primera vez',()=>edit('bob',{faction:'f2',factionSeason:'s1',desc:'hola'}));
await NO('cambiar facción dos veces en la temporada',()=>edit('alice',{faction:'f2',factionSeason:'s1'}));
await NO('quitar la facción para volver a elegir',()=>edit('alice',{faction:'',factionSeason:''}));
await NO('falsear la temporada',()=>edit('alice',{faction:'f2',factionSeason:'s0'}));
await SI('nueva temporada',()=>upd('mod','abf/config',{season:'s2'}));
await SI('cambiar facción en la temporada nueva',()=>edit('alice',{faction:'f2',factionSeason:'s2'}));
await NO('borrar mi perfil para reiniciar',()=>del('alice','perfiles/'+A));
await NO('usuario se da un trofeo',()=>create('alice','trofeos/'+id(),{uid:A,title:'x'}));
/* presente */
const hoy='2026-12-05',pr=(f,u)=>'presentes/'+f+'/u/'+u;
await NO('presente con el día cerrado',()=>create('alice',pr(hoy,A),{},['at']));
await SI('abrir presente',()=>upd('mod','abf/config',{presente:hoy,presenteAbierto:true}));
await SI('dar presente',()=>create('alice',pr(hoy,A),{},['at']));
await NO('presente por otro',()=>create('eve',pr(hoy,C),{},['at']));
await NO('presente de otro día',()=>create('bob',pr('2026-01-01',B),{},['at']));
await NO('presente con datos de más',()=>create('bob',pr(hoy,B),{pts:99},['at']));
await NO('ver el presente ajeno',()=>read('eve',pr(hoy,A)));
await SI('moderador cierra presente',()=>upd('mod','abf/config',{presenteAbierto:false}));
await NO('presente fuera de horario',()=>create('bob',pr(hoy,B),{},['at']));
/* reinicio de puntos y skins */
await NO('usuario toca puntos ajenos',()=>upd('eve','users/'+A,{pts:{}}));
await SI('moderador reinicia puntos',()=>upd('mod','users/'+A,{pts:{}}));
await NO('moderador cambia el nombre de otro',()=>upd('mod','users/'+A,{name:'Otro'}));
await SI('dar puntos de prode',()=>create('mod','pscore/'+A,{pts:150}));
await SI('elegir skin desbloqueada',()=>create('alice','fichas/'+A,{skin:'fuego'},['at']));
await SI('reiniciar prode',()=>del('mod','pscore/'+A));
await SI('conservar la skin sin puntos',()=>upd('alice','fichas/'+A,{skin:'fuego',bio:'sigo igual'}));
await NO('elegir otra skin sin puntos',()=>upd('alice','fichas/'+A,{skin:'neon'}));
/* bloqueo */
await SI('moderador bloquea',()=>create('mod','mod/'+E,{at:1}));
await NO('bloqueado escribe',()=>create('eve','chat/'+id(),msg(E,'eve'),['at']));
console.log(`${pass} correctas, ${fail} fallas de ${pass+fail}`);console.log(out.join('\n'));
})();
