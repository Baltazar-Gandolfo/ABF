/* Configuración compartida de la ABF. Única lista de administración en el cliente;
   si cambia, actualizar también la función admin() de firestore.rules (la seguridad real está ahí). */
export const cfg={apiKey:"AIzaSyCSYzIkwcCzli3NoxLLqB0IETbztyKxeVI",authDomain:"liga-el-bachero.firebaseapp.com",projectId:"liga-el-bachero",storageBucket:"liga-el-bachero.firebasestorage.app",messagingSenderId:"780682575452",appId:"1:780682575452:web:d2504ccdd21708e52f7099"};
export const SDK='https://www.gstatic.com/firebasejs/10.12.2/';
export const ADMINS=['veraluca24@gmail.com','elbacherocontacto@gmail.com'];
export const isAdminUser=u=>!!(u&&u.email&&u.emailVerified&&ADMINS.includes(u.email.toLowerCase()));
