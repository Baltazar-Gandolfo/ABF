/* Configuración compartida de la ABF. Única lista de administración en el cliente;
   si cambia, actualizar también la función admin() de firestore.rules (la seguridad real está ahí). */
export const cfg={apiKey:"AIzaSyCSYzIkwcCzli3NoxLLqB0IETbztyKxeVI",authDomain:"liga-el-bachero.firebaseapp.com",projectId:"liga-el-bachero",storageBucket:"liga-el-bachero.firebasestorage.app",messagingSenderId:"780682575452",appId:"1:780682575452:web:d2504ccdd21708e52f7099"};
export const SDK='https://www.gstatic.com/firebasejs/10.12.2/';
export const ADMINS=['veraluca24@gmail.com','elbacherocontacto@gmail.com'];
export const isAdminUser=u=>!!(u&&u.email&&u.emailVerified&&ADMINS.includes(u.email.toLowerCase()));

/* Modo de prueba: solo en localhost y con ?emu en la dirección. Usa los emuladores, nunca la base real.
   Permite entrar con cuentas de prueba desde la consola: __entrar('alguien@prueba.test') */
export const EMULADOR=['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('emu');
export function usarEmulador(Au,F,auth,db){
 if(!EMULADOR||window.__emu)return;window.__emu=true;
 Au.connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});
 F.connectFirestoreEmulator(db,'127.0.0.1',8085);
 window.__entrar=(email,nombre)=>Au.signInWithCredential(auth,Au.GoogleAuthProvider.credential(JSON.stringify({sub:email,email,email_verified:true,name:nombre||email.split('@')[0]})));
}
