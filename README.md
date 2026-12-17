# Ritmo 🌿

[**Abrir Ritmo en Vercel**](https://ritmo-habitos-zeta.vercel.app/) · [Guía de uso](#guía-de-uso) · [Desarrollo](#desarrollo) · [Firebase](#configurar-firebase)

Un registro personal de hábitos para escritorio y celular. Podés marcar una tarea o anotar cuánto hiciste, desde páginas leídas hasta kilómetros recorridos.

> Las capturas muestran datos de ejemplo. Para ilustrar el inicio de sesión usamos los emuladores de Firebase. Si no aparece **Iniciar sesión**, esa versión funciona en modo local. En ese caso los datos solo están en el navegador donde los registraste.

![Semana de ejemplo con casillas, cantidades, barras de avance y rachas](docs/hoy.png)

## Guía de uso

### 1. Guardar tus datos y abrirlos en otro dispositivo

- **Como invitado**, los registros quedan en el navegador actual. Cualquier persona con acceso al mismo perfil de navegador puede verlos. Antes de cambiar de dispositivo, elegí **Ajustes → Guardar copia de seguridad**. Para trasladarlos, abrí el mismo enlace en el otro equipo y usá **Ajustes → Restaurar desde archivo**. Restaurar reemplaza los registros del destino.
- **Con Firebase configurado**, elegí **Iniciar sesión → Crear cuenta**. Usá un correo al que tengas acceso y una contraseña de al menos ocho caracteres. Si ya tenés cuenta, iniciá sesión directamente. **Olvidé mi contraseña** permite solicitar un enlace por correo.
- Para la primera conexión, empezá en el navegador donde ya tenés tus hábitos. Hacé una copia y elegí **Pasar mis hábitos a la cuenta** solo si son tuyos. Después de confirmar la escritura, Ritmo retira los datos importados del modo invitado. También podés empezar con sugerencias o de cero. Una cuenta existente abre sus propios registros sin mezclar los del invitado.
- En otro dispositivo abrí la web, ingresá con el mismo correo y contraseña y comprobá el estado desde tu inicial. Si dice **Cambios pendientes**, esperá a que vuelva la conexión. Si editás la misma casilla en dos dispositivos, prevalece la última escritura que reciba el servidor.
- La sesión persiste al cerrar y volver a abrir el navegador, salvo que se borre el almacenamiento, se revoque el acceso o se use una sesión privada. En equipos compartidos, evitá guardar datos locales. Tocá **tu inicial → Cerrar sesión** antes de salir. Cerrar una sesión no desconecta los demás dispositivos.

![Inicio de sesión con correo y contraseña](docs/sesion.png)

### 2. Crear y marcar hábitos

En **Nuevo hábito** escribí el nombre, elegí el tipo, el ícono, el color y los días. También podés tocar el nombre de una sugerencia para convertirla en tu propia meta.

| Tipo | Ejemplo | Cómo registrarlo |
| --- | --- | --- |
| Sí o no | Meditar | Tocá la casilla para marcarla o desmarcarla. |
| Cantidad | Leer 20 páginas | Tocá el número del día, escribí 12 y guardá. Si después leés otras 8, ingresá 20 como total o usá **Completar meta**. |
| Cantidad | Caminar 8000 pasos | Escribí el total sin separador de miles. Un valor de 8340 cuenta como un día cumplido. |
| Cantidad | Correr 2,5 km | Podés registrar hasta tres decimales y elegir tu propia unidad. |

El registro de pasos es manual. Una barra parcial cuenta como avance. La marca de cumplimiento y la racha se activan al alcanzar o superar la meta. Para corregir un valor, volvé a tocarlo y guardá el nuevo total. Para quitarlo, elegí **Borrar registro del día**.

| Crear una meta | Anotar el progreso |
| --- | --- |
| ![Formulario de cantidad](docs/meta.png) | ![Registro de 12 páginas](docs/registro.png) |

### 3. Cambiar, archivar o eliminar

Tocá el nombre del hábito o los tres puntos de su fila. Desplazate al final del formulario si hace falta.

- **Guardar cambios** conserva el historial. Cambiar el objetivo o los días rige desde hoy. Para cambiar de unidad o tipo, quitá primero el registro de hoy.
- **Archivar** retira el hábito de la rutina. Recuperalo en **Ajustes → Hábitos archivados → Restaurar**.
- **Eliminar → Eliminar** borra el hábito y todo su historial. En una cuenta sincronizada el cambio llega a los otros dispositivos. Para borrar un hábito archivado podés restaurarlo primero.
- **Ajustes → Quitar sugerencias sin registros** limpia las sugerencias intactas.

| Opciones del hábito | Confirmación de borrado |
| --- | --- |
| ![Editar y archivar](docs/editar.png) | ![Confirmar eliminación](docs/eliminar.png) |

### 4. Revisar tu progreso

**Calendario** permite filtrar por hábito y corregir días anteriores. Las fechas futuras están bloqueadas. Si registrás algo anterior a la creación del hábito, solo se agregan las fechas que marques.

**Estadísticas** muestra porcentajes, días perfectos, cantidades acumuladas por unidad, rachas y récords. Elegí semana, mes o año. Tocá una barra para ver su detalle. Las rachas ignoran los descansos y dan tiempo hasta medianoche para completar el día actual según el reloj del dispositivo.

| Calendario | Estadísticas |
| --- | --- |
| ![Mes y hábitos del día](docs/calendario.png) | ![Avance y detalle por hábito](docs/estadisticas.png) |

#### Celebrar tu racha diaria

Cuando marcás el último hábito de hoy en **Hoy** o **Calendario**, un brote celebra tu racha y te muestra los últimos siete días. Si tu última meta es de cantidad, la escena aparece al alcanzar o superar el objetivo. Después podés tocar **Hoy → Ver racha** para repetirla.

La racha diaria suma los días en que cumpliste todas las metas programadas. Los días de descanso mantienen la racha sin sumar. Cada siete días completos, al brote le salen flores. Las llamas de cada fila siguen mostrando la racha individual de ese hábito.

Corregir fechas anteriores actualiza el cálculo sin abrir la celebración. Si activás la opción de reducir movimiento del dispositivo, vas a ver la ilustración y el resultado sin animaciones.

<details>
<summary>Ver la animación de una racha de siete días</summary>

<img src="docs/racha.webp" width="330" alt="Un brote salta, florece y saluda al completar siete días de racha" />

</details>

### 5. Explorar el panel de análisis

[Abrir Análisis](https://ritmo-habitos-zeta.vercel.app/#analisis) muestra el mismo registro en una vista más detallada. Elegí **Explorar ejemplo** para probarlo con datos ficticios de solo lectura. **Volver a mis datos** recupera tu vista sin cambiar ningún registro.

![Panel de análisis con comparativas, días de la semana y mapa de horarios de ejemplo](docs/analisis.png)

- Filtrá por hábito y elegí 7, 30, 90 días o un año. Las flechas desplazan el período. La variación en puntos porcentuales compara la tasa de cumplimiento con el período anterior de igual duración. El botón de descarga exporta las fechas, cantidades, estados y horas de la selección a CSV.
- **Por hora → Registro** agrupa los cumplimientos según la hora local en que marcaste la casilla o llegaste a la meta. Si leíste 20 páginas a las 18 y sumaste 5 a las 21, figura la primera hora. Para corregirla, tocá la hora en **Historial**. Las marcas antiguas y las cargadas en fechas anteriores quedan sin hora hasta que la indiques.
- **Por hora → Prevista** compara las tasas de cumplimiento y fallo según el horario opcional que elegiste en cada hábito. Cumplir después de esa hora dentro del día también cuenta. Los descansos y el día de hoy se excluyen de este cálculo.
- Los patrones describen tu historial. Para destacar un día de la semana se requieren al menos dos fechas cerradas de ese día y otro día comparable. La recuperación cuenta cuántas veces volviste a cumplir en la siguiente fecha programada del mismo hábito después de fallar.
- Tocá un punto del gráfico, un día de la semana, una franja del mapa o una celda de la matriz para abrir sus registros. La × del filtro vuelve al historial completo del período.

![Matriz diaria con metas cumplidas, parciales, pendientes y sin marca](docs/matriz.png)

### 6. Elegir el tema

Tocá el engranaje de arriba a la derecha y abrí **Ajustes → Apariencia**. Elegí **Oscuro** o **Claro** para mantener ese tema en toda la app, incluido el panel de Análisis. **Sistema** es la opción inicial y sigue los cambios del dispositivo, incluso si tenés programado el modo oscuro al anochecer.

El cambio es inmediato. Cada navegador o instalación guarda su preferencia por separado, también sin conexión. Si cambiás de dispositivo, podés elegir otro tema sin modificar tus hábitos.

| Ajustes de apariencia | Hábitos en modo oscuro |
| --- | --- |
| <img src="docs/apariencia.png" width="300" alt="Selector Claro, Oscuro y Sistema en Ajustes" /> | <img src="docs/modo-oscuro.png" width="300" alt="Progreso diario y hábitos en modo oscuro en el celular" /> |

### 7. Instalar y hacer copias

En Safari elegí **Compartir → Agregar a inicio**. En Chrome para Android, **⋮ → Instalar aplicación**. Después de la primera carga la aplicación puede abrirse sin conexión. Para iniciar sesión por primera vez o sincronizar necesitás internet.

<img src="docs/movil.png" width="320" alt="Ritmo en un teléfono con el viernes seleccionado" />

En **Ajustes** descargá el JSON para restaurar todos tus datos o un CSV para analizarlos en una hoja de cálculo. Guardá las copias fuera del repositorio. La navegación privada y la limpieza del navegador pueden eliminar datos locales.

## Desarrollo

Node.js 24 y npm. React, TypeScript, Vite y Workbox. El modo local funciona sin credenciales.

```sh
npm ci
npm run hooks
npm run dev
```

El equipo trabaja con una rama por funcionalidad. Usá nombres como `feat/metas-medibles`, `fix/registro-diario` o `docs/guia-de-uso`. El hook de Git valida cada mensaje con [Conventional Commits](https://www.conventionalcommits.org/es/v1.0.0/). Ejemplo válido — `feat(habits): agrega una meta diaria de lectura`. No reescribas el historial publicado. El control abarca los commits posteriores a la versión original `14a646e`.

```sh
npm run check:commits
npm test
npm run build
npm run preview
```

Para verificar la PWA, abrí el preview en localhost o el despliegue HTTPS, esperá la primera carga y recargá sin conexión. El servidor de desarrollo no instala el service worker.

### Arquitectura

| Capa | Responsabilidad |
| --- | --- |
| [Dominio](src/domain/model.ts) | Fechas locales, reglas de frecuencia y cantidad, rachas y validación de copias. Independiente de React y Firebase. |
| [Aplicación](src/application/useJournal.ts) | Ciclo de sesión, suscripciones, migración inicial y estado de sincronización. |
| [Infraestructura](src/infrastructure) | Adaptadores de almacenamiento local y Firebase Auth/Firestore. Un documento por hábito, con actualizaciones por fecha. |
| [Análisis](src/analysis) | Panel, historial y gráficos calculados en el dispositivo con [reglas del dominio](src/domain/analysis.ts). |
| [Celebración](src/celebration) | Ilustración SVG y animaciones en CSS. El [cálculo de la racha diaria](src/domain/celebration.ts) usa los registros existentes. La captura animada solo se usa en esta guía. |
| [Interfaz](src/main.tsx) | Vistas de React para la rutina, el calendario, estadísticas, cuenta y ajustes. |

### Probar cuentas sin tocar producción

Con Node 24 y Java 21 o superior, iniciá los emuladores en una terminal. El prefijo `demo-` evita usar un proyecto real.

```sh
npx -y firebase-tools@latest emulators:start --only auth,firestore --project demo-ritmo
```

En otra terminal ejecutá `npm run dev:emulators`. Con dos perfiles de navegador probá crear una cuenta, importar hábitos, recargar, marcar desde el segundo perfil y cerrar sesión. Verificá con otra cuenta que no aparezca el primer historial. Para probar las reglas en un emulador aislado, detené los emuladores y ejecutá `npm run test:rules`.

## Configurar Firebase

Usá únicamente un proyecto propio de **Firebase Spark**, sin cuenta de facturación vinculada. Para este proyecto se eligieron Authentication con correo y contraseña y Firestore **Standard**, base `(default)` en `us-central1`. Si la consola requiere vincular facturación, detené la configuración. No hacen falta Cloud Functions, App Hosting, SMS ni almacenamiento de archivos.

1. Registrá una aplicación web en un proyecto nuevo y exclusivo para Ritmo. Habilitá correo y contraseña en Authentication y creá la base de datos en modo producción.
2. Revisá [las reglas](firestore.rules) y publicalas desde la raíz del repositorio con una cuenta autorizada. El comando reemplaza la configuración de reglas e índices del proyecto elegido. Usalo solo con el proyecto exclusivo.
3. Obtené los valores públicos de la app web en **Configuración del proyecto → Tus apps**. Copiá `.env.example` como `.env.local` para desarrollo. En Vercel, cargá los mismos nombres en **Settings → Environment Variables** y volvé a desplegar.

```sh
npx -y firebase-tools@latest login
npx -y firebase-tools@latest deploy --only firestore:rules,firestore:indexes --project ID_DEL_PROYECTO
```

| Variable | Campo público en la configuración web |
| --- | --- |
| `VITE_FIREBASE_PROJECT_ID` | `projectId` |
| `VITE_FIREBASE_APP_ID` | `appId` |
| `VITE_FIREBASE_API_KEY` | `apiKey` |

Todo valor con prefijo `VITE_` queda visible en el cliente. Nunca uses claves administrativas ni tokens de acceso en estos campos. Firebase identifica al usuario con un UID. Las reglas limitan lectura y escritura a `users/{uid}/habits` del titular. El documento `journal` distingue una cuenta vacía de una cuenta sin inicializar. Revisá las reglas antes de ampliar el acceso a la aplicación.

## Publicar en Vercel

Usá el proyecto existente `ritmo-habitos` del equipo `dpachper-3508` en **Hobby**, sin prestaciones de pago. El dominio estable conserva el acceso de los invitados a sus registros locales. El preset es Vite, la rama es `main` y la salida es `dist/`.

```sh
npm ci
npm test
npm run build
npx vercel login
npx vercel link --scope dpachper-3508 --project ritmo-habitos
npx vercel --prod
```

La publicación inicial fue directa. Para automatizarla, vinculá GitHub a tu cuenta de Vercel y conectá `Dpachecop/habits_page` en **Settings → Git** del proyecto existente. Mientras esa integración no esté conectada, subir a GitHub no actualiza la web.
