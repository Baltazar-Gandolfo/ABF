# Publicar la ABF (fases 1 a 6)

Preparado el 04/12/2026. **Todavía no se publicó nada ni se subió `main` a GitHub.**

## Qué entra

| Fase | Contenido |
|---|---|
| 1 | Arreglos de seguridad, puntos del chat para todos los convocados, cuenta de moderadores |
| 2 | Código separado en archivos, configuración única, cabeceras |
| 3 | Perfil ABF, facciones, navegación nueva |
| 4 | Planilla de puntos, partido en vivo con resumen, presente, sorteo nuevo, temporada desde cero |
| 5 | Noticias de la comunidad, mejores goles, videos MP4 |
| 6 | Premios semanales, Balón de Oro, voto doble de Leyenda |

## Estado verificado

| Control | Resultado |
|---|---|
| Reglas de la base, en el emulador | 161 de 161 pruebas |
| Puntos, sorteo, semanas, votos y enlaces | 12 de 12 pruebas |
| Recorrido en navegador con emulador | Presente, partido en vivo, reinicio, envío y aprobación de un gol, voto doble, anuncio y trofeo |
| Tamaño celular (375 px) | Sin desplazamiento horizontal en las secciones recorridas |
| Reglas publicadas hoy en Firebase | **Sin verificar**: mirarlas en la consola (paso 2) |
| Página real con las cuentas reales | **Sin probar** |
| Celular físico | **Sin probar** (solo emulado) |
| Videos MP4 desde un depósito real | **Sin probar**: falta crear el depósito |
| Cabeceras de seguridad | No aparecieron en el emulador: comprobarlas después de publicar |

## Antes (fuera del horario de stream)

1. Pasar el repositorio de GitHub a **privado** antes de subir `main`: los documentos describen fallas que siguen abiertas en la página publicada y tienen correos.
2. En [la consola de Firebase](https://console.firebase.google.com/project/liga-el-bachero/firestore/rules), comparar las reglas publicadas con las del commit `c56e245`. Si alguien las editó ahí, **no publicar** y revisar la diferencia.
3. Tener a mano la cuenta de Google dueña del proyecto.

## Publicar (PowerShell)

```powershell
cd "D:\Git Bachero\ABF"
```

```powershell
git branch --show-current
```

Tiene que decir `main`.

```powershell
npx.cmd firebase-tools@15.38.1 login
```

Ensayo, sin publicar:

```powershell
npx.cmd firebase-tools@15.38.1 deploy --only "firestore:rules,hosting" --project liga-el-bachero --dry-run
```

Publicar la página y las reglas **juntas** (una sin la otra rompe secciones):

```powershell
npx.cmd firebase-tools@15.38.1 deploy --only "firestore:rules,hosting" --project liga-el-bachero
```

## Preparar la ABF (con la cuenta de administración)

1. [ ] Entrar con `elbacherocontacto@gmail.com` o `veraluca24@gmail.com`.
2. [ ] **Facciones** → crear las 4 iniciales y ajustar nombres y colores.
3. [ ] **Prensa → Revisar** → cargar la carpeta de videos (cuando exista).
4. [ ] **Premios → Administrar** → voto doble de Leyenda y, si quieren, antigüedad mínima para votar.
5. [ ] **Ajustes → Arrancar desde cero**, solo cuando el dueño dé el visto bueno. Descarga un respaldo antes de borrar. Hasta entonces el cupo para gente nueva en el sorteo no actúa.

## Cada stream

1. Inicio o Torneo en vivo → **Abrir presente**.
2. Sorteo del 11.
3. Torneo en vivo → cargar goles, asistencias, goles en contra y MVP → **Terminar partido** → revisar el resumen → guardar.
4. **Cargar asistencias** y cerrar el presente.
5. Publicar los cambios con el botón de guardar.

## Cada semana

- Prensa → Revisar: aprobar, corregir o rechazar envíos.
- Videos: subir los MP4 a la carpeta (se recomienda Cloudflare R2) y escribir el nombre del archivo en cada gol.
- Domingo: Premios → Administrar → **Crear los premios de esta semana** → nominar → abrir la votación → cerrarla → anunciar.
- Renovar el voto doble de quienes sigan con Sub T3 (vence a los 35 días).

## Probar después de publicar (Ctrl+F5)

- [ ] La página abre y muestra los jugadores; la copa 3D se ve en PC y celular.
- [ ] Cuenta común: chat, comentario, amistad y mensaje privado.
- [ ] Cuenta común: perfil ABF, facción, un envío a prensa, presente.
- [ ] Administración: aprobar el envío, aceptar una inscripción con el botón.
- [ ] Votación de prueba con dos nominados y borrarla al terminar (borrar también el trofeo si se anunció).
- No cargar partidos de prueba en la web real.

## Volver atrás

- **Página:** [consola → Hosting](https://console.firebase.google.com/project/liga-el-bachero/hosting/sites), historial de versiones, "Revertir".
- **Reglas:** en la pantalla de reglas, elegir la versión anterior del historial.

Revertir las dos juntas. Si ya se arrancó desde cero, volver la página no recupera los datos: están en el archivo de respaldo (la parte de la liga se restaura importándolo desde Ajustes; los puntos de la comunidad y el prode no tienen importador).

## Datos nuevos en la base

| Colección | Contenido | Quién escribe |
|---|---|---|
| `abf/config` | temporada, presente, carpeta de videos, antigüedad para votar | administración |
| `facciones` | facciones | administración |
| `perfiles/{cuenta}` | identidad (nunca estadísticas) | cada cuenta el suyo |
| `presentes/{fecha}/u/{cuenta}` | asistencia anotada | cada cuenta, con el presente abierto |
| `publicaciones` | noticias y goles, 3 por semana | la cuenta propone, administración publica |
| `elecciones` y sus `votos` y `propuestas` | premios | administración; un voto por cuenta |
| `aportes/{cuenta}` | voto doble vigente | administración |
| `trofeos` | premios entregados | administración |

## Pendiente

- Cada usuario todavía puede editar sus propios puntos de Tribuna y poner cualquier dirección como foto.
- Falta App Check y una política de contenido (CSP).
- Las skins tienen dos listas de precios distintas (canje del admin y puntos de prode): falta que el dueño decida.
- Las imágenes de prensa se guardan en la base; si la sección crece mucho conviene pasarlas a un depósito de archivos.
- Los datos privados no están en el respaldo del 04/12/2026 (solo liga, fotos y fichas).
