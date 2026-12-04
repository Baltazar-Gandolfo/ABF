# ABF — Asociación Bachera de Fútbol
## Plan unificado: pedidos del dueño + auditoría + sistema de puntos

Fecha: 04/12/2026, **actualizado con las respuestas del dueño** (resumen en la sección 8). **No se modificó nada del código ni de los datos publicados.**

Este documento integra el pedido del dueño con [INFORME_LIGA_BACHERO.md](INFORME_LIGA_BACHERO.md). El informe queda como referencia técnica (detalle de fallas, líneas de código, medidas). Donde no coincidan, **vale este plan**.

---

## 1. Qué cambia respecto del informe

| Tema | Antes | Ahora |
|---|---|---|
| Menores de edad | Alerta de privacidad | No hay menores: edades y datos son del personaje. Se retira la alerta |
| Datos | Migrar y limpiar todo | **Se conservan los perfiles**; el resto puede arrancar de cero |
| Universo | Parte del menú principal | Es una ampliación para otras comunidades, todavía sin definir. Queda "en construcción" |
| Nombre | Liga El Bachero | **ABF**, asociación con liga, premios, noticias y facciones |
| Puntos | Revisar coherencia | Todos importan: se conservan, se arreglan y se explican |
| Fondo 3D | Apagarlo en celular | **Se mantiene en PC y celular**; solo se optimiza (sección 6) |
| Seguridad | Urgente | Sigue urgente, y más: los pedidos nuevos suman mucho contenido escrito por usuarios |

Sobre privacidad, al ser una plataforma abierta conviene igual: aclarar "edad del personaje" en los formularios, pedir permiso para mostrar la foto y fijar una edad mínima para registrarse.

---

## 2. Alcance de la ABF

**La idea en una frase:** *"Creá tu jugador, elegí tu facción, jugá en la liga del Bachero y competí por los premios de la ABF."*

| Área | Qué incluye | Estado hoy |
|---|---|---|
| Identidad | Perfil, jugador, facción, equipo, historia | Parcial y repartido |
| Competencia | Partidos, tabla, temporadas, torneos | Existe |
| Prensa | Diario automático + noticias de usuarios con aprobación | Falta lo de usuarios |
| Premios | Semanales, goles de la semana, Balón de Oro | Hay piezas sueltas |
| Comunidad | Tribuna, chat, prode, sorteos | Existe |
| Administración | Dueño y moderadores, con los mismos privilegios | Parcial, un solo admin |
| Universo | Otras comunidades compitiendo | **Fuera de esta etapa** |

**Perfil y jugador no son lo mismo.** Toda persona registrada tiene un **perfil ABF** (identidad, facción, trofeos, publicaciones, votos). La **carta de jugador** es algo que se suma cuando entra a la cancha. Así la plataforma es abierta sin obligar a nadie a jugar.

---

## 3. Pedidos del dueño: cómo ejecutarlos

| Tarea | Pedido | Qué hay hoy | Cómo se hace | Fase |
|---|---|---|---|---|
| T1 | Noticias de usuarios con aprobación | Diario generado por el sistema | Bandeja de publicaciones | 5 |
| T2 | Facciones independientes del equipo | La facción depende del equipo | La facción pasa al perfil | 3 |
| T3 | Personalización completa del perfil | Ficha limitada | Perfil unificado | 3 |
| T4 | Premios semanales los domingos | Premios sueltos | Motor de votaciones | 6 |
| T5 | Balón de Oro ABF | Premio y galardones separados | Mismo motor, categoría anual | 6 |
| T6 | Mejores goles de la semana | No existe | Bandeja + videos MP4 + votaciones | 5 y 6 |

### T2 — Facciones
- Hoy la facción es un dato del **equipo del Universo** (Fuego, Hielo, Trueno, Sombra) y además hay otra noción de "facción" en los clubes. Hay que dejar **una sola**.
- Pasa a ser un campo del perfil. Se elige al registrarse; a quienes ya tienen cuenta se les pide en el próximo ingreso.
- El admin crea y edita facciones: nombre, colores, escudo, lema, activa/inactiva.
- Se ve en el perfil, la carta, el chat y las publicaciones.
- Si hay ranking entre facciones, calcularlo por **promedio de miembros activos**, para que no gane siempre la más numerosa.
- **La facción se puede cambiar una vez por temporada**, y la base de datos lo controla.

### T3 — Perfil
- La ficha actual tiene nombre, altura, pie, país, estilo, frase, emoji, biografía y skin. La edición aparece solo con la carta vinculada y no ofrece equipo ni facción.
- Los equipos que se crean en el Universo no quedan conectados con la carta. Es la causa probable de lo que describe el dueño.
- Se suman: equipo, facción, historia, descripción personal, elementos visuales (portada, colores, marco, insignias elegidas) y trayectoria.
- Una sola página pública por persona: identidad → facción y equipo → historia → vitrina de trofeos → publicaciones y goles.
- Respetando su indicación: **esta tarea no toca estadísticas, posiciones, valores, puntos del chat ni tipos de carta.** Los arreglos de puntos de la sección 4 van como trabajo separado.

### T1 y T6 — Una sola bandeja de publicaciones
Noticias y goles son el mismo circuito: **el usuario envía → queda pendiente → el admin aprueba, edita o rechaza → se publica.**

- Noticia: título, descripción, imagen, video, equipo, partido relacionado.
- Gol: lo mismo, más **goleador** (obligatorio), equipo (opcional) y semana.
- Imágenes: comprimidas, como las fotos actuales, con límite de tamaño.
- Límites: por ejemplo 3 envíos por semana por persona. El rechazo lleva motivo visible para el autor.

### Videos: archivos MP4 que se actualizan cada semana
El usuario propone la jugada (partido, goleador, descripción y, si tiene, un enlace para ubicarla) y **la administración sube el MP4**. La página nunca recibe archivos de cualquiera.

| Dónde guardarlos | Plan gratuito | Conclusión |
|---|---|---|
| Firebase Hosting (donde está la página) | 10 GB guardados y 360 MB de descarga **por día** | No: con videos de 15 MB son unas 24 reproducciones diarias, compartidas con toda la página |
| Firebase Storage | Exige el plan Blaze (de pago por uso, con una franja sin costo) | Posible, hay que cargar medio de pago y vigilar el consumo |
| **Cloudflare R2 (recomendado)** | 10 GB guardados y descarga sin costo | Mejor para video. Es una cuenta aparte; ver si pide medio de pago al activarlo |

Los límites se consultaron el 04/12/2026 ([Firebase](https://firebase.google.com/pricing), [Cloudflare R2](https://developers.cloudflare.com/r2/pricing/)); conviene confirmarlos al contratar.

- **Rutina semanal:** exportar en MP4 (H.264, 720p, hasta 30 s, unos 15 MB), subirlo desde el panel de Cloudflare y pegar el nombre del archivo en el panel de la ABF. Así la página no guarda ninguna clave de acceso.
- Con 10 videos por semana son unos 150 MB: cerca de 8 GB al año. Conservar ganadores y destacados, y borrar el resto después de un mes.
- Cada video muestra primero una imagen de portada y se descarga solo al tocar reproducir.
- No guardar los MP4 dentro de la carpeta de la página ni en la base de datos.

### T4, T5 y T6 — Un solo motor de votaciones
Cada elección tiene: categoría, período (semana o temporada), nominados, fecha de cierre y estado (**nominaciones → votación → cerrada → anunciada**).

- Un voto por cuenta y por categoría, controlado por las reglas de la base, no solo por la pantalla.
- Resultados ocultos hasta el anuncio en el stream.
- El ganador recibe un trofeo en su perfil, con fecha y categoría. El historial no se borra aunque después cambien los datos.
- Para frenar cuentas truchas: solo votan cuentas con cierta antigüedad (ej. 7 días). Nadie puede votarse a sí mismo.
- Las categorías las crea el admin: foto de perfil, jugador, gol, jugada, noticia, miembro destacado, especiales.
- El Balón de Oro es la misma herramienta con período "temporada". Reemplaza al premio y a los galardones separados, para que haya **un solo Balón de Oro**.

**Semana sugerida**

| Días | Qué pasa |
|---|---|
| Lunes a viernes | La gente envía goles, noticias y nominaciones |
| Viernes a la noche | El admin elige los destacados y abre la votación |
| Sábado y domingo | Vota la comunidad |
| Domingo en el stream | Se cierra, se anuncia y se entregan trofeos |

### Voto doble de "Leyenda": se mantiene
- La suscripción Leyenda (Sub Tier 3) vale **2 votos en el Balón de Oro**, como dice hoy el beneficio. En las votaciones semanales cada cuenta vale 1.
- El nivel de suscripción lo carga solo la administración, con **fecha de vencimiento**. El peso del voto lo verifica la base de datos; el usuario no puede asignárselo.
- La regla se muestra en la pantalla de votación y en los resultados, para que nadie se sienta engañado.

---

## 4. Puntos: cómo funcionan y si son justos

### 4.1 Los sistemas actuales

| Sistema (nombre sugerido) | De dónde sale | Para qué sirve | ¿Justo? |
|---|---|---|---|
| **Puntos del chat** | Asistencia: 10 + 5 por racha (tope de racha 10) | Skins y canjes | La idea sí; **tiene una falla** |
| **Rendimiento** | Goles, asistencias, vallas, MVP según puesto, acumulado | Arma el once | A medias |
| **Valor de mercado** | Goles, asistencias, MVP, partidos, trofeos, edad | Ranking de valor | No para arqueros y defensas |
| **Media de carta** | Atributos que pone el admin + bonus chico por rendimiento | La carta | Casi no depende de jugar bien |
| **Puntos de Tribuna** | Mensajes, reacciones, comentarios, votos | Rangos | No: se pueden inflar |
| **Puntos de Prode** | Aciertos, rachas, comodín, combinadas | Competencia de pronósticos | Bastante, con detalles |
| **Chances de sorteo** | Porcentaje base + bonus de prode, menos penalización | Sorteo del once | La asistencia no pesa |

### 4.2 Falla comprobada: al cargar un partido, solo un jugador cobra
Al guardar un partido (carga manual o "Torneo en vivo"), **solo el primer jugador de la lista recibe los puntos del chat**. Al calcular los puntos de ese primero, el sistema marca como presentes a todos los demás, y cuando llega su turno cree que ya habían cobrado.

Lo reproduje ejecutando las funciones del proyecto con 4 jugadores de prueba:

```
puntos tras 1 partido: A=15  B=0  C=0  D=0
```

Coincide con lo publicado: hay jugadores con 2 o más asistencias y 0 puntos. **Es lo primero que hay que arreglar.** Como los datos arrancan de cero, no hace falta reconstruir lo perdido.

Detalle relacionado: se usa la fecha de la carga y no la del partido. Si el stream pasa la medianoche, la asistencia queda duplicada o corrida.

### 4.3 Comparación con las fórmulas actuales
Temporadas de ejemplo de 20 partidos, 4 MVP y atributos base 50:

| Jugador | Aportes | Media | Rendimiento | Valor |
|---|---|---|---|---|
| Delantero | 15 goles, 5 asist. | 53 | 68,5 | 17,3 |
| Mediocampista | 5 goles, 15 asist. | 53 | 71 | 15,0 |
| Defensor | 8 vallas, 1 gol, 1 asist. | 52 | 43,5 | 8,9 |
| Arquero | 8 vallas | 51 | 48 | 8,1 |

Otros casos:

| Caso | Resultado |
|---|---|
| Atributos base 80 sin ningún aporte | Media **80**, muy por encima del goleador (53) |
| 40 partidos sin aportar nada | Rendimiento **8** |
| 5 partidos con 2 goles | Rendimiento **7** |

**Lectura:**
1. **Defensores y arqueros quedan atrás** con una temporada igual de destacada. El valor directamente no cuenta las vallas invictas.
2. **Pesa más cuánto jugaste que cómo jugaste**, porque el rendimiento es acumulado.
3. **La carta la decide el admin.** Una temporada excelente suma entre 1 y 3 puntos de media.
4. El once automático toma los 11 mejores **sin respetar puestos**.
5. No restan goles en contra ni tarjetas.

### 4.4 Planilla de puntos por partido (aprobada)
Cada partido le da a cada jugador un puntaje visible y fácil de explicar en el stream:

| Acción | ARQ | DEF | MED | DEL |
|---|---|---|---|---|
| Jugar | 2 | 2 | 2 | 2 |
| Ganar / empatar | 2 / 1 | 2 / 1 | 2 / 1 | 2 / 1 |
| Gol | 6 | 5 | 4 | 3 |
| Asistencia | 3 | 3 | 3 | 3 |
| Valla invicta | 5 | 4 | 1 | 0 |
| MVP | 4 | 4 | 4 | 4 |
| Gol en contra | -2 | -2 | -2 | -2 |

Con los mismos ejemplos y 10 victorias cada uno: delantero **136**, mediocampista **141**, defensor **116**, arquero **116**. La distancia entre puestos baja mucho (sin contar victorias ni vallas distintas entre ellos).

- **Rendimiento** = promedio de los últimos 10 partidos jugados, con mínimo 3 para entrar.
- **Once ideal** = por puesto (el mejor arquero, los mejores defensores, etc.).
- **Valor de mercado** = sale de la misma planilla, con peso de temporadas anteriores.
- **Media de carta** = base igual para todos + progreso por planilla. Si se mantienen los atributos manuales, mostrar aparte cuánto es base y cuánto ganado.
- En cada perfil, un "¿de dónde salen mis puntos?" con el detalle partido por partido.

La planilla fue aceptada. Conviene revisarla después de una o dos semanas de uso; los valores deben poder cambiarse desde el panel sin tocar el código.

### 4.5 Los otros sistemas
- **Skins:** el canje del admin y los umbrales de desbloqueo usan precios distintos (ej. oro 1500 contra 1000), y uno descuenta puntos y el otro no. Elegir una sola regla y una sola lista de precios.
- **Tribuna:** sacar y volver a poner una reacción vuelve a sumar, los mensajes no tienen tope y cada usuario puede escribir su propio puntaje. Contar una vez por contenido, poner tope diario y que el puntaje no sea editable por su dueño (calcularlo desde las acciones, o con una función en el servidor, que requiere plan pago).
- **Prode:** el esquema (ganador 3, exacto +7, extras, rachas, comodín) es entretenido y entendible. Falta que la base valide que el resultado exacto sea coherente, y que **el admin apruebe los partidos propuestos por usuarios**, porque hoy declaran ellos la hora de inicio. En las combinadas, cuanto más largas, menos rinden en promedio jugando al azar (la de 4 menos que la de 2); revisar si es lo buscado.
- **Sorteos:** ver la sección 4.7.
- **Suscripciones:** se mantiene el voto doble en el Balón de Oro. No sumar nuevas ventajas pagas sobre puntos deportivos.

### 4.6 Carga en el stream
Los datos se cargan apenas termina el partido, así que tiene que ser **una sola pantalla y menos de un minuto**:

1. Un único camino: **"Torneo en vivo"**. Los botones de "+1 gol" sueltos crean estadísticas sin partido y permiten contar dos veces; pasan a ser una corrección con motivo.
2. Convocados precargados del partido anterior.
3. Toques grandes: gol, asistencia, MVP, gol en contra, gol del rival.
4. **Resumen antes de guardar**, con los puntos que recibe cada uno.
5. Guardar todo junto (o nada) y permitir **deshacer o editar** con recálculo completo.
6. Borrador automático por si se corta la conexión.
7. Aviso si parece un partido repetido.
8. Desde la misma pantalla, marcar un gol como candidato a "gol de la semana".

La regla de fondo: **se guardan los partidos y todo lo demás se calcula a partir de ellos.**

### 4.7 Sorteo del once: asistencia y prode primero, con cupo para nuevos

**Peso de cada anotado (máximo 100)**

| Componente | Puntos | Cómo se gana |
|---|---|---|
| Base | 20 | Estar anotado |
| **Asistencia** | 0 a 40 | 5 por cada uno de los últimos 8 streams en que dio el presente |
| **Prode** | 0 a 30 | Nivel (hasta 15) + pase de sorteo vigente (15; hoy vale 30) |
| Rendimiento | 0 a 10 | Según el promedio de la planilla |

**Cupo para nuevos:** 2 de los 11 lugares se sortean solo entre jugadores nuevos, y los otros 9 entre el resto.

- **Nuevo** = carta creada después del arranque desde cero y con menos de 5 partidos jugados. Los perfiles que ya existen **no** cuentan como nuevos, aunque sus partidos vuelvan a cero.
- Si no hay suficientes nuevos, los lugares libres pasan al sorteo general.
- El sorteo sigue respetando los puestos.

**Presente separado de jugar.** El admin abre "dar el presente" durante el stream y cada uno lo marca desde la página, haya salido sorteado o no. Si la asistencia solo se contara al jugar, volverían a ganar siempre los mismos. Ese presente es también el que paga los puntos del chat.

**Simulación** (25 anotados inventados para 11 lugares, sin separar puestos):

| Perfil | Hoy | Propuesta |
|---|---|---|
| 10 fijos: van siempre y tienen pase de prode | 56% | **60%** |
| 8 regulares: van la mitad, algo de prode | 38% | **37%** |
| 7 nuevos: primer stream, sin prode | 35% | **29%** |

En este ejemplo se mantiene el orden buscado, y los nuevos tienen **2 lugares asegurados** en cada sorteo. La chance de cada nuevo depende de cuántos sean: con 3 anotados sería de 2 sobre 3. El tamaño del cupo, los pesos y la cantidad de partidos deben ser editables desde el panel.

La penalización actual por no aportar se elimina (hoy está en 0). El ajuste manual del admin se mantiene, visible como tal. La página muestra a cada uno **su chance y de dónde sale**.

---

## 5. Datos: qué se guarda y qué arranca de cero

| Se conserva | Puede arrancar de cero |
|---|---|
| Cuentas y perfiles de usuario | Partidos y eventos |
| Jugadores: nombre, apodo, puesto, datos del personaje | Estadísticas, rachas y asistencias |
| Vínculo entre cuenta y jugador | Trofeos y transferencias de prueba |
| Fichas (biografía, estilo, frase, skin elegida) | Valores fijos cargados a mano |
| Fotos | Chat, encuestas y notificaciones (si quieren) |

**Decidido:**
- **Se reinician** los puntos del chat, de Tribuna y de Prode (incluidos pases, rachas y niveles).
- **Se respetan las skins ya elegidas**, aunque con los puntos en cero no se alcance su umbral.
- **Los atributos de todas las cartas pasan a una base común** (propuesta: 50) y suben con la planilla.

**Cómo hacerlo sin perder nada**
1. Copia completa de la base y de la carpeta antes de tocar.
2. Probar la migración en un proyecto de Firebase de prueba.
3. Comparar antes y después: misma cantidad de perfiles, fichas, fotos y vínculos.
4. Recién entonces aplicar en el real, fuera del horario de stream.

**Modelo de datos objetivo**

| Colección | Contenido | Quién escribe |
|---|---|---|
| `perfiles/{uid}` | Identidad, facción, equipo, historia, estética | Su dueño (solo esos campos) |
| `jugadores/{id}` | Carta; `uid` opcional | Admin |
| `facciones/{id}` | Nombre, colores, escudo | Admin |
| `equipos/{id}` y miembros | Equipo y plantel | Capitán y admin |
| `temporadas/{id}`, `partidos/{id}` | Competencia y eventos por **id** de jugador, no por apodo | Admin |
| `publicaciones/{id}` | Noticias y goles, con estado | Usuario crea pendiente; admin aprueba |
| `elecciones/{id}`, `votos/{uid}` | Votaciones | Admin / un voto por usuario |
| `trofeos/{id}` | Premios con fecha y origen | Admin |
| `puntos/{uid}` | Totales calculados | Nunca el propio usuario |
| `admins/{uid}` | Cuentas con permisos | Administración |
| `aportes/{uid}` | Suscripción y vencimiento (voto doble) | Administración |
| `presentes/{fecha}` | Quién dio el presente | Cada usuario el suyo, con la ventana abierta |

**Roles:** *Administración* · *Usuario* · *Visitante* (solo lee).

| Cuenta de administración | Uso | Privilegios |
|---|---|---|
| veraluca24@gmail.com | Dueño (es la admin actual) | Totales |
| elbacherocontacto@gmail.com | Moderadores (dos personas) | Los mismos |

- Hoy solo la primera está habilitada, en las reglas de la base y en el código. Se suma la segunda en la fase 1, en los dos lugares, exigiendo correo verificado.
- Después conviene pasar los permisos a `admins/{uid}`, para no publicar los correos dentro de la página.
- La cuenta de moderadores la manejan dos personas: quien lleva este proyecto y un amigo. Los cambios hechos con esa cuenta quedan registrados como de la cuenta, no de cada persona.

Todo esto lleva un identificador de comunidad con un único valor (la del Bachero). No cuesta casi nada y deja la puerta abierta al Universo.

---

## 6. Navegación

| PC | Celular | Adentro |
|---|---|---|
| Inicio | Inicio | Qué es la ABF, botón de Twitch, próximo domingo, últimas noticias |
| Liga | Liga | Partidos, tabla, goleadores, jugadores, equipos |
| Diario | Diario | Diario automático, noticias de la comunidad, goles |
| Premios | Premios | Votaciones abiertas, ganadores, Balón de Oro, historial |
| Mi ABF | Mi ABF | Perfil, facción, equipo, mis envíos, Tribuna, prode |
| Más | (dentro de Mi ABF) | Facciones, reglamento y puntos, sorteos, Universo (en construcción) |
| Admin | Admin | Cargar partido, bandeja de aprobación, votaciones, facciones |

**Primer ingreso en 3 pasos:** entrar con Google → crear el perfil → elegir facción. Después, opcional: pedir carta de jugador o unirse a un equipo.

**El diseño 3D se mantiene, en PC y en celular.** Esto reemplaza la sugerencia del informe de apagarlo en celular. Las mejoras no cambian cómo se ve: cargarlo después del contenido, alojar la librería en el propio proyecto, pausarlo cuando la pestaña no está a la vista, bajar la resolución de dibujo en teléfonos flojos y corregir el error que aparece en consola. Imagen fija solo si el equipo no puede mostrar 3D.

Se mantiene la estética actual (cartas, diario, colores, fondo). En celular: tablas resumidas que se expanden, listas paginadas y botones de al menos 44 px.

Hay que sumar una página **"Cómo se ganan los puntos"**, en una sola pantalla. Ataca directo el problema de que la comunidad no termina de entender la página.

---

## 7. Plan por fases

Cada fase se publica y se prueba antes de pasar a la siguiente.

| Fase | Contenido | Está lista cuando |
|---|---|---|
| **0. Resguardo** | Copia de la base, Git, proyecto de prueba | Se puede volver atrás |
| **1. Urgente** | Falla de inyección de código, amistades, inscripción automática, falla de puntos del chat, alta de la cuenta de moderadores | No se puede inyectar nada, todos los presentes cobran y las dos cuentas administran igual |
| **2. Cimientos** | Código separado en módulos, modelo de datos, roles, migración de perfiles | Los perfiles están completos y la página hace lo mismo que antes |
| **3. Identidad** (T2, T3) | Perfil unificado, facciones, registro en 3 pasos | Cualquiera arma su perfil sin ayuda |
| **4. Partidos y puntos** | Carga única, planilla, presente, nuevo sorteo, arranque desde cero | Un partido se carga en menos de un minuto y cada punto se puede explicar |
| **5. Prensa** (T1, T6) | Bandeja de publicaciones y goles, videos MP4 | Nada se publica sin aprobación |
| **6. Premios** (T4, T5) | Votaciones, voto doble, ceremonia, vitrina, historial | Una semana completa funciona de punta a punta |
| **Después** | Universo y otras comunidades | Cuando el dueño lo defina |

- El rediseño de navegación acompaña a las fases 3 a 6.
- Si hay apuro por mostrar algo, las facciones (T2) se pueden adelantar apenas termine la fase 2.
- **La fase 1 va antes que cualquier función nueva.** Permitir que usuarios publiquen noticias con la falla actual agranda el riesgo.
- La base gratuita tiene tope diario de lecturas y escrituras; con registro abierto hay que bajar la frecuencia del indicador de presencia y cargar listas por partes (ver el informe).

---

## 8. Decisiones tomadas

| Tema | Decisión |
|---|---|
| Arranque desde cero | Se reinician los puntos; se respetan las skins elegidas; atributos a una base común |
| Voto doble pago | Se mantiene |
| Administración | veraluca24@gmail.com y elbacherocontacto@gmail.com con los mismos privilegios |
| Cambio de facción | Una vez por temporada |
| Videos | Archivos MP4 que se actualizan cada semana |
| Planilla de puntos | Aprobada |
| Sorteos | Pesan más la asistencia y el prode, con cupo para gente nueva |
| Diseño 3D | Se mantiene |

**A confirmar** (el plan ya asume una respuesta):
1. Los MP4 los sube solo la administración, no los usuarios.
2. El voto doble vale para el Balón de Oro, no para las votaciones semanales.
3. El sorteo: 2 lugares para nuevos y los pesos de la sección 4.7.
4. La base común de atributos es 50.

---

## Límites de esta revisión

- Las comparaciones de puntos salen de ejecutar las fórmulas del proyecto con jugadores inventados. La planilla está calculada a mano y el sorteo propuesto se simuló aparte; nada de eso está programado en la página.
- La configuración publicada se leyó sin iniciar sesión.
- No probé el panel de admin en la página real ni revisé la consola de Firebase.

## Estado del desarrollo (04/12/2026)

Fases 1 a 6 desarrolladas en `main` y probadas en el emulador; nada publicado. Ver `PUBLICAR.md`.
Supuestos tomados al desarrollar, para confirmar con el dueño: los premios semanales valen 1 voto por cuenta (el doble de Leyenda aplica al Balón de Oro); 3 envíos de prensa por semana; el cupo de nuevos son 2 lugares para cartas creadas después del reinicio con menos de 5 partidos.
