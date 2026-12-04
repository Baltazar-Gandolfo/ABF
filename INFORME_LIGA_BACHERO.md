# Informe: Liga El Bachero / ABF

**Fecha:** 4 de diciembre de 2026
**Alcance:** `public/index.html`, `firestore.rules`, `firebase.json` y la página publicada (https://liga-el-bachero.web.app) vista sin iniciar sesión, en PC (1366×800) y celular (375×812).
**No se modificó ningún archivo del proyecto.** Lo único nuevo es este informe.

> El `index.html` local es **idéntico** al publicado (mismo hash SHA-256), así que todo lo que sigue aplica a lo que ve la comunidad hoy.

**Cómo leer las certezas**
- ✅ **Comprobado**: se vio en la página en vivo o en los datos.
- 🔎 **Por código**: sale de leer el código y las reglas. No se intentó explotar nada contra la página real.

---

## 0. Resumen en una página

La página tiene muchísimo contenido y una identidad fuerte. El problema no es que le falte algo: es que **tiene demasiado, sin jerarquía**, y por debajo **los números salen de varios sistemas que no se hablan entre sí**.

| # | Qué hay que atender | Gravedad |
|---|---|---|
| 1 | Un usuario registrado podría inyectar código que se ejecuta en el navegador de otros, incluido el admin | 🔴 Crítica |
| 2 | La "amistad" para mensajes privados se puede saltear (y hay menores en la comunidad) | 🔴 Alta |
| 3 | Estadísticas infladas: hay jugadores con más partidos jugados que partidos cargados | 🔴 Alta |
| 4 | Un trofeo sin equipo se le asigna a 11 jugadores | 🟠 Media |
| 5 | La inscripción se acepta y publica sola, sin límites ni validación | 🟠 Media |
| 6 | El consumo de Firebase crece al cuadrado con la gente conectada | 🟠 Media |
| 7 | 23 secciones + secciones propias, varias vacías o duplicadas: no se entiende qué hacer | 🟠 UX |
| 8 | Todo en un solo HTML de 453 KB, difícil de mantener | 🟡 Técnica |

**Orden recomendado:** seguridad → integridad de datos → claridad (UX) → reordenar el código.

---

## 1. Qué es y qué hace

Es la web de la **Asociación Bachera de Fútbol (ABF)**: la comunidad de Twitch del Bachero. Los viewers tienen una carta de jugador, entran al 11 cuando se juega en stream (PES 6) y acumulan historia.

### 1.1 Estructura de la carpeta

```
Página Bachero/
├── public/index.html     453 KB · 2.529 líneas · TODA la aplicación
├── firestore.rules       reglas de seguridad de la base
├── firebase.json         hosting (carpeta public) + reglas
├── firebaserc            (ver nota: le falta el punto inicial)
└── .firebase/            caché del último deploy
```

- No hay repositorio git, ni `package.json`, ni tests, ni copias de versiones.
- El archivo `firebaserc` debería llamarse **`.firebaserc`**. Así como está, Firebase CLI no toma el proyecto por defecto desde esta carpeta.

### 1.2 Qué hay dentro de `index.html`

| Bloque | Tamaño aprox. | Qué hace |
|---|---|---|
| CSS (varias capas: base, "piel iOS", colores, diario, fondos, universo) | 72 KB | Estilos, con capas que se pisan entre sí |
| Datos embebidos (JSON) | 20 KB | Copia vieja de la liga, usada hasta que responde la nube |
| App principal | 231 KB | Cartas, tablas, mercado, diario, sorteo del 11, partidos, ajustes, tutoriales, fondo 3D |
| Módulo Firebase | 2 KB | Login del admin y publicación de datos |
| Comunidad + Prode | 87 KB | Chat, hilos, votos, amigos, mensajes privados, inscripción, prode |
| "Universo" | 43 KB | Divisiones B1/B2/B3, equipos, facciones, copas, canales de Twitch |

### 1.3 Cómo viajan los datos

- Los datos de la liga se guardan en la colección `liga` como **bloques de texto JSON** (un documento por lista: jugadores, partidos, stats, etc.). Solo escribe el admin.
- Todo lo social (chat, prode, equipos, fotos, fichas) va en colecciones normales de Firestore.
- El admin edita en su navegador (queda un borrador local) y toca **Guardar y publicar**.
- Login con Google. Hay **una sola cuenta administradora**, escrita en el código y en las reglas.

### 1.4 Lo que está bien hecho

- Casi todo el texto de usuarios se escapa antes de mostrarse.
- Las reglas de Firestore existen y son detalladas: el prode se cierra por hora del servidor, los viewers no pueden tocar estadísticas.
- Los partidos entre viewers requieren confirmación del rival.
- Hay respaldo descargable, borradores locales y aviso de conflicto al publicar.
- Se respeta en varios lugares la preferencia de "menos movimiento".
- La identidad (estadio de noche, rojo/amarillo/azul, cartas, Abuelo Jorge) es muy reconocible.

---

## 2. Seguridad

### 2.1 🔴 CRÍTICA: inyección de código guardada (XSS) 🔎

Firestore permite que quien crea un documento **elija su identificador**, y las reglas no lo restringen. El código inserta algunos identificadores directamente en el HTML **sin escaparlos**:

| Dónde | Función | Qué se inserta sin escapar | Quién lo puede crear | Quién lo ve |
|---|---|---|---|---|
| Chat de todos | `msgH` | `m.id` | cualquier registrado | todos los registrados |
| Comentarios de hilos | `cmH` | `c.id` | cualquier registrado | admin y autor |
| Partidos entre viewers | `vVm` → `row` | `m.id` | cualquier registrado | rival elegido y admin |
| Prode, partidos propuestos | `form` (y panel admin) | `e.id` y `xq[].id` (las reglas no validan el contenido de `xq`) | cualquier registrado | todos los registrados |

**Impacto:** un atacante puede ejecutar código en la sesión de otra persona. Si es la del admin, puede **reescribir toda la liga**, además de borrar o bloquear. Las personas afectadas podrían ver sus mensajes privados leídos o enviados en su nombre.

**Solución:**
1. Pasar **todo** valor dinámico por `esc()`/`E()`, incluidos IDs y atributos `data-*`.
2. En las reglas, exigir formato de ID automático al crear:
   ```
   allow create: if ... && m.matches('^[A-Za-z0-9]{20}$');
   ```
3. Validar cada elemento de `xq` (tipo, claves permitidas, largos).
4. Revisar en la consola de Firebase si ya existe algún documento con ID raro en `chat`, `posts/*/c`, `vm` y `prode`.

### 2.2 🔴 ALTA: la amistad se puede saltear 🔎

Para mandar un mensaje privado las reglas miran solamente **la lista de amigos de quien escribe** (`areFriends`). Y la regla de `fr/{u}/l/{o}` deja que cada uno escriba su propia lista **y también su entrada en la lista del otro**, con cualquier estado.

**Impacto:** cualquier cuenta puede marcarse como "amiga" de otra sin que la acepten y escribirle en privado. En una comunidad con menores, esto es lo segundo más urgente.

**Solución:** un único documento por pareja (`friendships/{uidA_uidB}` con `from` y `status`), donde **solo quien recibe** puede pasar a `ok`, y que los mensajes exijan ese `ok`.

### 2.3 🟠 Inscripción automática sin control 🔎

- La regla de `signups` no valida **ningún campo** (tipos, largos, claves).
- Un usuario ya aceptado puede volver a dejar su inscripción en `pend`.
- Si el admin tiene la página abierta, `autoAcc` **crea la carta y publica sola**.

**Impacto:** una persona puede generar cartas ilimitadas cambiando el nick, o mandar un texto enorme que llene el documento de jugadores y **bloquee toda publicación** (límite de 950 KB).

**Solución:** validar campos en reglas, una carta por cuenta, y que la aceptación sea un clic del admin (o una Cloud Function con límites).

### 2.4 🟠 Otros puntos 🔎

| Problema | Efecto | Solución |
|---|---|---|
| `users.pts` lo escribe el propio usuario | Se puede falsear rango e insignias | Que lo calcule el servidor, o aceptar solo incrementos de a 1 o 2 |
| `chat` y comentarios no validan `name`, `photo` ni claves extra | Suplantación de otro usuario o del admin | Exigir que `name` coincida con `users/{uid}.name`, como ya hacen en `vm` |
| `notifs`: cualquiera crea avisos a cualquiera, con nombre libre | Spam y avisos falsos de "Admin" | Validar nombre, largo y claves; limitar frecuencia |
| Valores de reacciones (`rx`) y `combis.legs` sin validar tipo | Un dato mal formado puede romper el chat o el cálculo del prode para todos | Validar tipos en reglas y tolerar errores en el cliente |
| `users.photo` acepta cualquier URL o hasta ~1 MB | Rastreo de IP de quienes miran, y descargas pesadas | Solo `data:image` chica o dominio de Google |
| Sin App Check ni límites de frecuencia | Scripts pueden gastar la cuota | Activar **App Check** |
| Un solo admin | Punto único de falla | Roles con *custom claims*, un segundo admin y **verificación en dos pasos** |
| Faltan cabeceras `Content-Security-Policy`, `X-Frame-Options`, `X-Content-Type-Options` ✅ | Menos defensa si algo falla | Agregarlas en `firebase.json` (la CSP estricta, después de separar el código) |
| El correo del admin está en el código público y en el campo `by` de `liga`, de lectura pública | Objetivo claro para phishing | Guardar el UID en vez del correo |
| `three.js` se carga desde un CDN externo | Dependencia de un tercero | Incluirlo en el proyecto |

> La `apiKey` de Firebase visible en el código **es normal**, no es una filtración. La seguridad depende de las reglas.

### 2.5 🔴 Privacidad y menores ✅

- El reglamento publicado dice (Art. 6): *"No se piden ni se publican datos personales"*.
- Pero las cartas muestran **edad**, país y **fotos de caras**, visibles sin iniciar sesión. Se ve al menos una carta de 16 años.
- La copia vieja de datos que viaja dentro del HTML incluye edades de **12 a 17 años** y cualquiera puede leerla desde el código fuente.
- La foto de perfil (incluida la de Google) se puede publicar en las cartas de forma automática (`syncPh`, `pubPhotos`).

**Recomendación:** quitar la edad pública (o usar categorías), pedir permiso explícito antes de publicar una foto, sacar los datos embebidos, tener un botón de "borrar mi carta y mis datos" y revisar el criterio con menores.

---

## 3. Integridad de los datos

### 3.1 Problemas encontrados

| # | Problema | Evidencia |
|---|---|---|
| 1 | **Partidos jugados inflados.** Se suman filas cargadas a mano (botones +1) y filas generadas desde partidos | ✅ Hay **4 partidos** cargados, pero hay jugadores con **7 y 8 PJ**. 5 jugadores tienen los dos tipos de fila |
| 2 | **Goles sin partido.** El único gol de la tabla está cargado a mano y no pertenece a ningún partido | ✅ |
| 3 | **Posible partido duplicado**: dos del 02/12, mismo equipo, torneo, resultado 0-0 y 11 jugadores; uno con rival "CRUZEIRO" y otro "el rival" | ✅ confirmar con quien los cargó |
| 4 | **Trofeo repartido de más.** No hay equipos creados; un trofeo sin equipo coincide con cualquier fila sin equipo | ✅ **11 de 23** jugadores figuran como campeones. El trofeo además tiene fecha 30/11/2025, anterior a la temporada |
| 5 | **Los eventos se guardan por nick** (`"Nico g 23"`). Si se cambia el nombre, el jugador pierde esos goles; además se acepta coincidencia por comienzo del nombre y puede ir a otro | 🔎 |
| 6 | **Países escritos de varias formas**: "ARGENTINA", "Argentina", "argentina", "Argentino" | ✅ |
| 7 | **Alturas fuera de rango** en 6 fichas (por ejemplo, cargadas en metros) | ✅ |
| 8 | **Valores fijos desproporcionados**: se ve `$9.000.000 M` junto a `$2,5 M` | ✅ |
| 9 | La temporada no tiene juego asignado | ✅ |
| 10 | Al cargar partidos se usa la **última** temporada, no la marcada como actual | 🔎 |
| 11 | Borrar un jugador no limpia sus partidos, eventos ni la pizarra del 11 | 🔎 |
| 12 | Dos sesiones pueden pisarse: la comprobación al publicar no es una transacción | 🔎 |
| 13 | El cálculo de pantalla **modifica los datos** (asistencia, última fecha, filas automáticas) y esos derivados se guardan | 🔎 |
| 14 | Si la nube tarda o falla, se muestra la copia vieja embebida (otra cantidad de jugadores, imágenes rotas) | ✅ errores 404 en `/_blob/...` al cargar |

### 3.2 Sistemas paralelos (la causa de la confusión)

| Concepto | Versiones que conviven |
|---|---|
| Puntos | Puntos del chat (carta) · puntos de comunidad · puntos de prode |
| Racha | Asistencia al stream · días entrando a la Tribuna · racha de aciertos del prode |
| Media de la carta | Fórmula de la liga · fórmula del Universo |
| Skins | Canje del admin (Llamas 500, Neón 300…) · prode y reglas (Llamas 100, Neón 200…) |
| Partidos | Partidos del stream · partidos entre viewers · partidos del Universo |
| Premios | Premios de la liga · Galardones de la Red |
| Inscripción | Perfil de comunidad (se llama "Inscripción") · inscripción a la liga · equipos del Universo |
| Identidad | `player.id` · `uid` de la cuenta · nick de texto |

### 3.3 Modelo de datos propuesto

**Principio:** cada dato se carga **una sola vez** y todo lo demás se calcula.

```
players/{playerId}      nick, pos, uid (opcional), país (código), atributos base
seasons/{seasonId}      nombre, gameId, estado (una sola "actual")
matches/{matchId}       fecha, seasonId, compId, rivalId, gf, gc,
                        lineup: [playerId],
                        events: [{playerId, tipo, minuto}]
adjustments/{id}        correcciones o historial previo: playerId, motivo, valores
trophies/{id}           compId, seasonId, matchId, playerIds: [...]   ← plantel explícito
news/{id}               matchId, playerIds
points/{id}             uid, origen (chat|comunidad|prode), cantidad, referencia
cache/standings         tablas ya calculadas (solo lectura para el público)
```

Relaciones:

```
Temporada ─┬─ Partido ─┬─ Alineación ── Jugador ── Cuenta
           │           ├─ Eventos (gol, asist., MVP…) ── Jugador
           │           ├─ Noticia / crónica
           │           ├─ Prode (opcional)
           │           └─ Fecha del calendario
           └─ Trofeo ── Plantel campeón
```

Reglas de integridad:
1. Los eventos apuntan a `playerId`, nunca al nombre.
2. Goles, asistencias y PJ **solo** salen de partidos. Lo manual va en `adjustments`, visible y con motivo.
3. Los goles de los jugadores no pueden superar el marcador (el Universo ya lo valida; falta en la liga principal).
4. Aviso si se carga un partido muy parecido a uno existente.
5. Listas cerradas para país, posición y pierna; rangos para altura.
6. Baja lógica (`activo: false`) en vez de borrar.

### 3.4 Migración sin perder nada
1. Descargar la copia desde **Ajustes → Respaldo** y exportar Firestore.
2. Escribir un script que convierta el JSON actual al modelo nuevo.
3. Resolver a mano los casos dudosos (partido duplicado, PJ manuales, trofeo).
4. Comparar tablas antes y después en un proyecto Firebase **de prueba**.
5. Recién entonces cambiar la página.

---

## 4. UX / UI

### 4.1 Por qué cuesta entenderla ✅

- El inicio no responde claro: **qué es esto, cómo participo, cuándo es el próximo stream**. Y no hay un botón visible a Twitch en la portada.
- El menú tiene 23 secciones más las propias, y **arranca por "Universo"** (Haxball, divisiones, facciones), no por la liga del Bachero.
- En PC el menú queda **escondido tras ☰** aunque sobra espacio.
- La barra del celular incluye **Ligas**, que abre en Haxball con casi nada cargado (0, 0 y 1 equipo).
- El tutorial dice que la barra tiene "Inicio, Jugadores, **Diario**, Comunidad y **Vitrina**", pero muestra "Inicio, Jugadores, **Ligas**, Comunidad y **En vivo**".
- Nombres que se confunden: *En vivo* / *Torneo en vivo*; *Ligas* / *Divisiones* / *Copas y torneos*; *Noticias* / *Diario*; *Premios* / *Galardones*; "Estadísticas" que en realidad es demografía del chat.
- Marca doble: la pestaña y la URL dicen *Liga El Bachero*, la página dice *ABF*.
- Debajo de la portada hay tres banners seguidos (Universo, Comunidad, Prode) compitiendo.
- "Sorteo del 11" y "Torneo en vivo" son herramientas del streamer mezcladas con lo del público.
- Hay secciones vacías (fichajes, equipos) que dan sensación de abandono.

### 4.2 Nuevo orden: 5 lugares

| Sección | Agrupa |
|---|---|
| 🏠 **Inicio** | Qué es, estado del stream, próximo partido, cómo sumarte |
| 👥 **Jugadores** | Cartas, mi carta, comparar |
| 📊 **Liga** | Partidos, goleadores, calendario, vitrina, premios, mercado |
| 📰 **Diario** | Diario de Jorge + noticias en un solo lugar |
| 💬 **Tribuna** | Chat, mensajes, votaciones, hilos, prode, partidos entre viewers |

- **Más / Ayuda:** reglas, tutoriales, apoyar.
- **Universo:** una sola entrada, "Otros juegos", oculta hasta que tenga actividad.
- **Panel del streamer:** sorteo, carga en vivo y ajustes, visible solo para el admin.

### 4.3 Inicio propuesto (celular)

```
┌──────────────────────────────┐
│ [escudo] ABF        [Entrar] │
├──────────────────────────────┤
│ La comunidad del Bachero     │
│ que juega PES 6 en vivo      │
│ [ 🔴 Ver en Twitch ]         │
│ [ Quiero mi carta ]          │
├──────────────────────────────┤
│ CÓMO ENTRO AL EQUIPO         │
│ ① Entrá  ② Creá tu carta     │
│ ③ Jugá en stream             │
├──────────────────────────────┤
│ PRÓXIMO: Copa Argentina      │
│ Último: BOCA 0-1 A. Cristal  │
├──────────────────────────────┤
│ Mi carta / tu racha          │
│ Top 3 goleadores             │
│ Tapa del diario              │
└──────────────────────────────┘
 Inicio  Jugadores  Liga  Diario  Tribuna
```

Quien ya tiene carta ve primero **su** carta, su puesto (titular, suplente, reserva) y qué le falta para subir. En lugar de los "tres pasos".

### 4.4 Celular

- **Jugadores:** hoy es una carta por pantalla y la página mide **más de 10.000 px** ✅. Poner dos columnas compactas o vista de lista, con la carta grande al tocar.
- **Goleadores:** la tabla mide 674 px en una pantalla de 375 ✅. Mostrar Jugador, G y A; el resto al tocar. Columna del nombre fija.
- **Menú:** reemplazar la lista larga por una hoja inferior con grilla de íconos.
- La barra flotante y el botón **?** tapan contenido ✅. Reservar espacio y llevar la ayuda al encabezado.
- Botones de al menos 44 px: en el inicio se detectaron 24 enlaces o botones de menos de 36 px de alto ✅.
- Texto mínimo de 12 px; en las cartas hay etiquetas de menos de 11 px ✅.
- Respetar ahorro de datos y batería: **apagar la copa 3D en celular** y usar una imagen.

### 4.5 PC

- Barra de navegación visible arriba con las 5 secciones.
- Portada más baja: hoy el nombre gigante empuja los números fuera de la primera pantalla ✅.
- Dos columnas: contenido principal y lateral con "próximo stream", "mi carta" y chat.
- En las cartas, las etiquetas TITULAR / LEYENDA se **enciman** con la posición y la edad ✅.

### 4.6 Claridad

- Glosario visible donde se usa (un "ⓘ" en Media, Valor, Racha, Rendimiento).
- **Una sola moneda de participación** o nombres muy distintos para cada una.
- Explicar el puesto: "Sos suplente. Con 2 goles más pasás a titular".
- Corregir plurales ("1 goles", "1trofeos").
- Formato de valor coherente (nunca "9.000.000 M").
- Cada partido con su propia pantalla: marcador, quién jugó, goles, crónica y MVP. Desde ahí se llega a todo.
- Estados vacíos que inviten ("Todavía no hay fichajes: el mercado abre el 15/12") u ocultar la sección.

### 4.7 Mantener la esencia

**No tocar:** estadio de noche, rojo-amarillo-azul, tipografía condensada itálica, cartas, Abuelo Jorge y su diario, el humor.
**Bajar volumen:** fondo animado, marquesinas repetidas y banners. Que brille una cosa por pantalla.

### 4.8 Accesibilidad
Contraste de los grises, foco visible con teclado, que las ventanas atrapen el foco, y pausar animaciones y marquesinas con "reducir movimiento".

---

## 5. Rendimiento y código

### 5.1 Medición ✅

| Recurso | Transferido | Descomprimido |
|---|---|---|
| `index.html` | ~118 KB | 443 KB |
| `three.js` (solo para el fondo 3D) | ~196 KB | **1,2 MB** |

El HTML pesa, pero **el fondo 3D pesa bastante más que toda la página**. Además dibuja sin parar (batería en celular).

### 5.2 Problemas

- Cada cambio en la base **redibuja la pantalla entera** (`render()` reemplaza todo el HTML).
- Errores repetidos en consola ✅: `Cannot read properties of undefined (reading '0')` en el fondo 3D. Causa probable: el primer cuadro da un tiempo negativo y el índice de la pose queda en -1.
- Firebase se inicializa en tres módulos separados, con la configuración y el correo del admin repetidos.
- Código muerto: `pDiarioOld`, dos definiciones de `pDiario` y de `viewNews`, la rama de fondo animado/video (`const key=''`), `buildDoc` y las rutas `/_blob/` heredadas de la plataforma anterior.
- Las acciones se agregan y se pisan con `Object.assign(ACT, …)`.
- Líneas larguísimas, nombres de una letra y estilos en línea: cualquier cambio es riesgoso.
- Fotos, logo y fondo guardados como texto dentro de los documentos (jugadores ~86 KB, ajustes ~85 KB de un máximo de 950 KB). **Va a topar al crecer.**

### 5.3 💸 Consumo de Firebase 🔎

Cada usuario conectado escribe su presencia cada 40 s, y todos escuchan la de todos.

Con **50 personas conectadas**: unas 4.500 escrituras y **225.000 lecturas por hora**, solo de presencia. El plan gratuito permite 50.000 lecturas y 20.000 escrituras **por día**. Un stream con éxito puede dejar la página sin datos.

**Soluciones:** presencia con Realtime Database, cargar cada colección solo al entrar a su sección, paginar, servir un resumen público en un solo documento y configurar alertas de consumo.

### 5.4 Estructura propuesta

Sin reescribir en un framework pesado: **Vite + módulos de JavaScript**. Recomiendo **lit-html** para las plantillas: escapa por defecto (resuelve la raíz del problema 2.1) y actualiza solo lo que cambió.

```
liga-bachero/
├── index.html
├── src/
│   ├── main.js · router.js
│   ├── firebase/    config.js, auth.js, repos/
│   ├── dominio/     stats.js, cartas.js, plantilla.js, mercado.js, prode.js
│   ├── paginas/     inicio/, jugadores/, liga/, diario/, tribuna/, admin/, universo/
│   ├── ui/          carta.js, tabla.js, modal.js, nav.js
│   └── estilos/     tokens.css, base.css, componentes/
├── public/          imágenes, fuentes
├── tests/           reglas.test.js, stats.test.js
├── firestore.rules
├── firebase.json
└── .firebaserc
```

Beneficios: carga por sección (Prode, Universo y 3D solo cuando se usan), un solo lugar para cada cálculo y pruebas automáticas de estadísticas y reglas.

**Fotos** → Firebase Storage con límite de tamaño (puede requerir plan con facturación; revisar antes), o en su defecto un documento por foto.

---

## 6. Plan de trabajo

### Fase 0 · Red de seguridad (antes de tocar nada)
- [ ] Crear repositorio git con la versión actual
- [ ] Descargar respaldo desde Ajustes y exportar Firestore
- [ ] Crear un proyecto Firebase de prueba
- [ ] Renombrar `firebaserc` a `.firebaserc`

### Fase 1 · Urgente: seguridad (sobre el código actual)
- [ ] Escapar todos los IDs y valores (2.1)
- [ ] Endurecer reglas: IDs, `xq`, `signups`, `chat`, `notifs`, `users`
- [ ] Rehacer amistades (2.2)
- [ ] Desactivar la aceptación automática
- [ ] Privacidad: edades, fotos y datos embebidos
- [ ] App Check, alertas de consumo, dos pasos para el admin

### Fase 2 · Arreglos rápidos
- [ ] PJ inflados, partido duplicado y trofeo
- [ ] Error del fondo 3D; apagarlo en celular
- [ ] Barra inferior y tutorial coincidentes; reordenar menú
- [ ] Botón a Twitch y "cómo participo" en la portada
- [ ] Formato de valores, plurales, países

### Fase 3 · Reordenar el código
- [ ] Pasar a módulos sin cambiar lo que se ve
- [ ] Pruebas de cálculos y de reglas
- [ ] Eliminar código muerto

### Fase 4 · Modelo de datos
- [ ] Migrar según 3.3 y 3.4
- [ ] Unificar puntos, skins, rachas y medias

### Fase 5 · Rediseño
- [ ] Navegación de 5 secciones
- [ ] Inicio nuevo, cartas y tablas en celular
- [ ] Pantalla de partido y "mi carta"
- [ ] Probar con 3 a 5 personas de la comunidad: "¿qué harías para entrar al equipo?"

---

## 7. Decisiones para charlar con el equipo

1. **¿El Universo** (Haxball, FC, facciones) es parte central o un experimento? De eso depende casi todo el menú.
2. **¿Nombre definitivo:** ABF o Liga El Bachero?
3. **¿Qué puntos importan de verdad?** ¿Se pueden fusionar?
4. **¿Hay menores?** ¿Qué datos y fotos se publican y con qué permiso?
5. **¿Quién más va a administrar** durante el stream?
6. Los PJ cargados a mano, **¿eran partidos distintos o duplicados** de los registrados?

---

## 8. Límites de esta revisión

- No se inició sesión: chat, mensajes, prode logueado y panel de admin se analizaron solo por código.
- Las vulnerabilidades **no se explotaron** contra la página real; hay que confirmarlas y verificar la corrección en un proyecto de prueba (emulador de Firebase).
- No se revisó la consola de Firebase: plan contratado, consumo real, usuarios, ni si las reglas publicadas son iguales a las de la carpeta.
- Los datos en vivo son los del 04/12/2026 y cambian.
