# Ritmo 🌿

[**Abrir Ritmo en Vercel**](https://ritmo-habitos-zeta.vercel.app/)

Agenda personal de hábitos, en español y sin registro. Funciona en escritorio y móvil, incluso sin conexión después de la primera carga.

## Uso

- **Hoy** muestra tu semana de lunes a domingo. Marcá una casilla para completar o desmarcar un hábito. En el celular, elegí el día arriba de la lista.
- Con **Nuevo hábito** elegís nombre, ícono, color y días. Tocá un nombre para editar, archivar o eliminar. En Ajustes podés quitar las sugerencias sin registros y restaurar hábitos archivados.
- En **Calendario** podés ver el mes, filtrar por hábito y corregir fechas. Las fechas futuras se bloquean. Podés cargar cumplimientos previos a la creación sin generar faltas retroactivas.
- **Estadísticas** compara las marcas con las metas de la semana, mes o año hasta hoy. Un día perfecto requiere al menos una meta y todas completadas. Las rachas ignoran descansos y dan tiempo hasta medianoche para cumplir la meta de hoy.
- La fecha se toma del reloj local del dispositivo. Las modificaciones de frecuencia cuentan desde el día del cambio. Se conservan las marcas ya realizadas.

## Datos personales

Los hábitos quedan en el almacenamiento local de **ese navegador y dominio** bajo la clave `ritmo.journal.v1`. No se transmiten al servidor. No hay cuenta ni sincronización automática. Usá el mismo enlace de producción y evitá la navegación privada.

En **Ajustes → Guardar copia de seguridad** descargá un JSON periódicamente y antes de cambiar de equipo, instalar la app o limpiar el navegador. **Restaurar desde archivo** valida la estructura y pide confirmación antes de reemplazar los datos. El CSV es para análisis en hojas de cálculo. Las copias contienen información personal y deben guardarse fuera del repositorio.

Para tener un acceso directo, en Safari usá Compartir → Agregar a inicio. En Chrome para Android elegí Instalar aplicación desde el menú. Si el sistema abre una sesión separada, restaurá la copia allí.

## Desarrollo

React, TypeScript, Vite y Workbox mediante vite-plugin-pwa. Fuentes locales e íconos de Lucide. Recomendado Node.js 24 con npm. No hace falta configurar secretos para usar la app.

```sh
npm ci
npm run dev
```

```sh
npm test
npm run build
npm run preview
```

El modo de desarrollo no instala el service worker. Para probarlo, abrí el preview en localhost o la versión publicada por HTTPS. Esperá la primera carga, desconectá la red y recargá.

- `src/model.ts` contiene fechas, reglas, rachas, resúmenes y validación de copias. Antes de cambiar el formato, agregá una migración y probá la restauración de datos anteriores.
- `src/main.tsx` maneja navegación y almacenamiento. Las vistas están separadas en `Today`, `Calendar`, `Stats` y `Settings`.
- `tests/ritmo.test.ts` cubre las reglas del registro. Usá `npx prettier --check src tests` para revisar el formato.

## Despliegue

La primera publicación se realizó directamente en el proyecto `ritmo-habitos` del equipo `dpachper-3508`. Para volver a publicar desde el repositorio, con una cuenta que tenga acceso al proyecto, ejecutá estos comandos desde la raíz después de probar los cambios de `main`.

```sh
npm ci
npm test
npm run build
npx vercel login
npx vercel link --scope dpachper-3508 --project ritmo-habitos
npx vercel --prod
```

Para automatizar la publicación, vinculá tu cuenta de GitHub en la configuración de autenticación de Vercel. En el proyecto existente, abrí **Settings → Git**, conectá `Dpachecop/habits_page` y verificá que la rama de producción sea `main`. Hasta que se conecte, los cambios en GitHub no se publican solos.

En Vercel, usá el preset Vite, la raíz del repositorio y la rama `main`. El build `npm run build` genera `dist/`. El archivo `vercel.json` configura las cabeceras. Conservá el dominio estable entre versiones para que el navegador encuentre los datos.
