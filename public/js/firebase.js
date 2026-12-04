import {cfg,SDK,isAdminUser,usarEmulador} from './config.js';
try{
 const B=SDK;
 const [A,Au,F]=await Promise.all([import(B+'firebase-app.js'),import(B+'firebase-auth.js'),import(B+'firebase-firestore.js')]);
 const app=A.initializeApp(cfg),auth=Au.getAuth(app),db=F.getFirestore(app);usarEmulador(Au,F,auth,db);
 const isAdmin=isAdminUser;
 window.__fbres({
  isAdmin,
  onAuth:cb=>Au.onAuthStateChanged(auth,cb),
  async login(){const p=new Au.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});
   try{await Au.signInWithPopup(auth,p)}catch(e){if(e.code==='auth/popup-blocked'||e.code==='auth/operation-not-supported-in-this-environment')await Au.signInWithRedirect(auth,p);else if(e.code!=='auth/popup-closed-by-user'&&e.code!=='auth/cancelled-popup-request')throw e}},
  logout:()=>Au.signOut(auth),
  watchFichas:(ok,err)=>F.onSnapshot(F.collection(db,'fichas'),s=>{const m={};s.forEach(d=>{m[d.id]=d.data()});ok(m)},err),
  watchPhotos:(ok,err)=>F.onSnapshot(F.collection(db,'fotos'),s=>{const m={};s.forEach(d=>{const p=d.data().photo;if(typeof p==='string')m[d.id]=p});ok(m)},err),
  watch:(ok,err)=>F.onSnapshot(F.collection(db,'liga'),s=>{const m={};s.forEach(d=>{const j=d.data().json;if(typeof j==='string')m[d.id]=j});ok(m)},err),
  async publish(parts,o={}){
   const u=auth.currentUser;if(!isAdmin(u))throw{code:'not_admin'};
   const enc=new TextEncoder();for(const k in parts)if(enc.encode(parts[k]).length>950000)throw{code:'toobig',key:k};
   const cur=await F.getDoc(F.doc(db,'liga','meta'));
   if(o.seed){if(cur.exists())return false}
   else if(cur.exists()&&o.expect!=null){let up=null;try{up=JSON.parse(cur.data().json).updated}catch(e){}if(up!==o.expect)throw{code:'conflict'}}
   const b=F.writeBatch(db);for(const k in parts)b.set(F.doc(db,'liga',k),{json:parts[k],by:u.email,at:F.serverTimestamp()});
   await b.commit();return true}
 });
}catch(e){console.error('Firebase no cargó',e);window.__fbres(null)}
