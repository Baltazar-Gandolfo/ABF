/* Carga en el EMULADOR una copia de los datos públicos para probar. Uso: node tests/sembrar.js <carpeta-del-resguardo> */
const fs=require('fs'),path=require('path');
const dir=process.argv[2],P='liga-el-bachero',BASE='http://127.0.0.1:8085/v1/projects/'+P+'/databases/(default)/documents';
(async()=>{let n=0;for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.json'))){for(const d of JSON.parse(fs.readFileSync(path.join(dir,f),'utf8')).documents||[]){
 const ruta=d.name.split('/documents/')[1];const r=await fetch(BASE+'/'+ruta,{method:'PATCH',headers:{Authorization:'Bearer owner','Content-Type':'application/json'},body:JSON.stringify({fields:d.fields})});if(!r.ok)throw new Error(ruta+' '+r.status);n++}}
 console.log(n+' documentos cargados en el emulador')})();
