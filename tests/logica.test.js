/* Pruebas de las reglas de puntos, sorteo y votaciones.  Uso: node --test tests/logica.test.js */
const {test}=require('node:test'),assert=require('node:assert');
const L=require('../public/js/logica.js');
const azarFijo=(s=1)=>()=>(s=(s*16807)%2147483647)/2147483647;

test('la planilla suma según el puesto',()=>{
 assert.strictEqual(L.puntosPartido('DEL',{g:2,a:1},'w').total,2+2+6+3);
 assert.strictEqual(L.puntosPartido('ARQ',{cs:1,mvp:1},'d').total,2+1+5+4);
 assert.strictEqual(L.puntosPartido('DEF',{ec:1},'l').total,0);
 assert.strictEqual(L.puntosPartido('DEL',{cs:1},'l').total,2);
 assert.strictEqual(L.puntosPartido('DT',{g:3},'w').total,0);
 assert.strictEqual(L.puntosPartido('MED',{g:1},'l',{MED:{g:10}}).total,12);
});
test('puntos de una temporada ya sumada y puestos sin gente',()=>{
 assert.strictEqual(L.puntosFila('DEL',{pj:2,w:1,d:1,g:3,a:1,mvp:1,cs:1,ec:1}),4+2+1+9+3+4-2);
 assert.deepStrictEqual(L.sortear([{id:'a',pos:'MED',peso:50}],['DEF','DEL']).filter(Boolean),['a']);
});
test('el ejemplo del plan: temporada de 20 partidos',()=>{
 const suma=(pos,tot)=>Array.from({length:20},(_,i)=>L.puntosPartido(pos,Object.fromEntries(Object.entries(tot).map(([k,n])=>[k,i<n?1:0])),i<10?'w':'l').total).reduce((a,b)=>a+b,0);
 assert.strictEqual(suma('DEL',{g:15,a:5,mvp:4}),136);
 assert.strictEqual(suma('MED',{g:5,a:15,mvp:4}),141);
 assert.strictEqual(suma('DEF',{cs:8,g:1,a:1,mvp:4}),116);
 assert.strictEqual(suma('ARQ',{cs:8,mvp:4}),116);
});
test('rendimiento: mínimo 3 partidos y promedio de los últimos 10',()=>{
 assert.strictEqual(L.rendimiento([9,9]),null);
 assert.strictEqual(L.rendimiento([3,4,5]),4);
 assert.strictEqual(L.rendimiento([100,...Array(10).fill(2)]),2);
});
test('el once respeta los puestos',()=>{
 const j=[{id:'a',pos:'DEL',rend:9},{id:'b',pos:'DEL',rend:8},{id:'c',pos:'ARQ',rend:2},{id:'d',pos:'ARQ',rend:null,desempate:99}];
 assert.deepStrictEqual(L.onceIdeal(j,['ARQ','DEL','DEF']),['c','a',null]);
});
test('sorteo: peso máximo 100 y desglose',()=>{
 assert.strictEqual(L.pesoSorteo({asistencias:8,prode:30,rend:12}).total,100);
 assert.strictEqual(L.pesoSorteo({asistencias:1}).total,25);
});
test('sorteo: siempre entran 2 nuevos y no se repite nadie',()=>{
 const gente=[...Array.from({length:18},(_,i)=>({id:'v'+i,pos:'MED',peso:100,nuevo:false})),...Array.from({length:7},(_,i)=>({id:'n'+i,pos:'MED',peso:25,nuevo:true}))];
 const azar=azarFijo(7);
 for(let r=0;r<300;r++){const s=L.sortear(gente,Array(11).fill('MED'),{azar});assert.strictEqual(new Set(s).size,11);assert.strictEqual(s.filter(x=>x[0]==='n').length,2)}
});
test('sorteo: sin nuevos o con pocos veteranos se completan los lugares',()=>{
 const v=Array.from({length:11},(_,i)=>({id:'v'+i,pos:'DEF',peso:50,nuevo:false}));
 assert.ok(L.sortear(v,Array(11).fill('DEF')).every(Boolean));
 const n=Array.from({length:5},(_,i)=>({id:'n'+i,pos:'DEF',peso:20,nuevo:true}));
 assert.strictEqual(L.sortear(n,Array(5).fill('DEF')).filter(Boolean).length,5);
});
test('nuevo: carta creada después del arranque y con menos de 5 partidos',()=>{
 assert.ok(L.esNuevo({since:'2026-12-10',pj:0},'2026-12-05'));
 assert.ok(!L.esNuevo({since:'2026-12-10',pj:5},'2026-12-05'));
 assert.ok(!L.esNuevo({since:'2026-12-01',pj:0},'2026-12-05'));
 assert.ok(!L.esNuevo({since:'2026-12-05',pj:0,veterano:true},'2026-12-05'));
 assert.ok(!L.esNuevo({since:'2026-12-10',pj:0},''));
});
test('votos: el voto doble vale 2 y los empates se informan',()=>{
 assert.deepStrictEqual(L.contarVotos(['a','b'],[{n:0,w:2},{n:1,w:1},{n:1,w:1}]),{totales:[2,2],ganadores:[0,1]});
 assert.deepStrictEqual(L.contarVotos(['a','b'],[{n:5},{n:1,w:99}]),{totales:[0,1],ganadores:[1]});
 assert.deepStrictEqual(L.contarVotos(['a'],[]),{totales:[0],ganadores:[]});
});
test('la semana arranca el lunes a la medianoche de Argentina',()=>{
 const lunes=Date.parse('2026-12-07T00:00:00-03:00');
 assert.strictEqual(L.semana(lunes),L.semana(lunes-1)+1);
 assert.strictEqual(L.semana(lunes),L.semana(lunes+7*864e5-1));
});
test('videos: solo YouTube y Twitch, nunca otra dirección',()=>{
 assert.deepStrictEqual(L.videoDeEnlace('https://youtu.be/dQw4w9WgXcQ'),{tipo:'youtube',id:'dQw4w9WgXcQ'});
 assert.deepStrictEqual(L.videoDeEnlace('https://www.twitch.tv/elbachero/clip/AbcDef-123'),{tipo:'twitch',id:'AbcDef-123'});
 for(const m of ['javascript:alert(1)','http://youtu.be/dQw4w9WgXcQ','https://youtube.com.malo.com/watch?v=dQw4w9WgXcQ','https://youtu.be/"><img>','hola'])assert.strictEqual(L.videoDeEnlace(m),null,m);
 assert.ok(L.archivoVideoOk('gol-semana_1.mp4'));assert.ok(!L.archivoVideoOk('../x.mp4'));assert.ok(!L.archivoVideoOk('x.mp4?y=1'));
});
