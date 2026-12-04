# Publicar la fase 1

Preparado el 04/12/2026. **Todavía no se publicó nada.**

## Estado verificado

| Control | Resultado |
|---|---|
| La web publicada es igual a la versión base del repositorio (`c56e245`) | Sí: publicar no pisa cambios hechos por otro lado en la página |
| Reglas nuevas en el emulador | 72 de 72 pruebas |
| Qué se sube | `public/index.html` y `firestore.rules` (commit `ad8cc22`) |
| Reglas publicadas hoy en Firebase | **Sin verificar**: hay que mirarlas en la consola (paso 2) |
| Página con sesión iniciada | **Sin probar**: se prueba apenas se publica |

## Antes (fuera del horario de stream)

1. Pasar el repositorio de GitHub a **privado**.
2. En [la consola de Firebase](https://console.firebase.google.com/project/liga-el-bachero/firestore/rules), copiar las reglas publicadas y compararlas con las del commit anterior. Si alguien las editó ahí, **no publicar** y revisar la diferencia.
3. Tener a mano la cuenta de Google dueña del proyecto de Firebase.

## Publicar (PowerShell)

Entrar a la carpeta:

```powershell
cd "D:\Git Bachero\ABF"
```

Confirmar que dice `fase-1-urgente`:

```powershell
git branch --show-current
```

Iniciar sesión (abre el navegador; la primera vez descarga la herramienta):

```powershell
npx.cmd firebase-tools@15.38.1 login
```

Ensayo, sin publicar:

```powershell
npx.cmd firebase-tools@15.38.1 deploy --only "firestore:rules,hosting" --project liga-el-bachero --dry-run
```

Publicar la página y las reglas juntas:

```powershell
npx.cmd firebase-tools@15.38.1 deploy --only "firestore:rules,hosting" --project liga-el-bachero
```

Si aparece un error, no repetir a ciegas: copiar el mensaje.

## Probar después (recargar con Ctrl+F5)

- [ ] La página abre y muestra los jugadores y partidos.
- [ ] Cuenta común: mandar un mensaje en el chat y reaccionar.
- [ ] Cuenta común: comentar una entrada.
- [ ] Dos cuentas: pedir amistad, aceptarla y mandar un privado.
- [ ] Cuenta común: proponer un partido del prode y pronosticar.
- [ ] `elbacherocontacto@gmail.com`: entrar y ver los controles de administración.
- [ ] Administración: aceptar una inscripción **con el botón** (ya no se aceptan solas).
- [ ] Al cargar el próximo partido: **todos** los convocados reciben puntos del chat. No cargar partidos de prueba en la web real.

Quien tenga la página abierta desde antes debe recargarla.

## Si algo falla: volver atrás

- **Página:** [consola → Hosting](https://console.firebase.google.com/project/liga-el-bachero/hosting/sites), historial de versiones, elegir la anterior y "Revertir".
- **Reglas:** en la pantalla de reglas, elegir en el historial la versión anterior y publicarla.

Revertir las dos juntas. Volver atrás reabre las fallas de seguridad, así que conviene corregir y publicar de nuevo pronto.

## Lo que esta fase no resuelve

Puntos de Tribuna editables por cada usuario, validación de fotos de perfil, App Check, cabeceras de seguridad y la fecha de "Torneo en vivo" pasada la medianoche. La copia de resguardo incluye solo datos públicos (liga, fotos y fichas).
