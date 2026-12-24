# XONETR — Web corporativa

Web corporativa de XONETR INC y portal de empleados, construidos con Vite, React, TypeScript y Tailwind CSS. La portada usa three.js para mostrar el logo en 3D. El backend es FastAPI con SQLite.

## Ejecutar

Se usa Node 24, la misma versión que la imagen de Docker.

```bash
npm install
npm run dev
```

Así, sin más configuración, el contenido sale de `src/content.ts` y el formulario simula el envío.

Para trabajar con el backend real (contenido, portal y formulario), crear los archivos de entorno y arrancar la API en otra terminal:

```bash
cp .env.example .env.local
cp backend/.env.example backend/.env   # cambiar credenciales y secretos
python -m venv .venv && .venv/bin/pip install -r backend/requirements.txt
cd backend && ../.venv/bin/python -m uvicorn app:app --env-file .env --reload --port 8000
```

Los pasos para Windows y el detalle de la API están en `backend/README.md`.

Para producción con Docker y puerto 8010:

```bash
cp backend/.env.example backend/.env
./scripts/deploy.sh up
```

El script actualiza el repo, reconstruye las imágenes y publica el build estático en `/var/www/xonetr` (el `root` que usa nginx para el host). Podés cambiar esa ruta con la variable `PUBLISH_ROOT`.

La app queda accesible por:

- http://xonetr.sytes.net:8010
- http://localhost:8010

La API backend queda en:

- http://localhost:8011/api/health

## Estructura

- `src/content.ts`: valores de respaldo del sitio. El contenido publicado desde el portal tiene prioridad.
- `src/content/schema.ts`: esquema central `SiteContent`, validado con Zod.
- `src/content/ContentProvider.tsx`: fuente de contenido para los componentes públicos.
- `src/data`: repositorios de contenido desacoplados.
- `src/sections`: secciones de la página pública.
- `src/components`: cabecera, pie, WhatsApp, escena 3D e iconos.
- `src/components/ui`: primitivas (`Reveal`, `SectionHeader`).
- `src/site.css`: diseño de la web pública; sus clases llevan el prefijo `x-` para no afectar al portal.
- `src/styles.css`: base compartida con el portal (Tailwind, variables y barras de desplazamiento).
- `public/assets`: logo en PNG y SVG.

## Diseño de la web pública

Estética holográfica sobre fondo oscuro. Incluye navegación responsive, portada, ¿Qué hacemos?, servicios, proceso, landings de ejemplo filtrables, precios (desactivados por defecto, se activan desde el portal), equipo, propósito, FAQ, contacto y pie.

### Logo 3D

- `src/components/Scene3D.tsx` dibuja un lienzo fijo detrás de la portada, ¿Qué hacemos? y los servicios. Cada bloque declara su encuadre con `data-shot` (`hero`, `about`, `top`, `bottom`, `star`).
- Las tres piezas salen de `src/components/xonetrMark.ts`, copiado de los trazos del logo SVG. Si cambia el logo, hay que actualizar ese archivo y `public/assets/xonetr-mark.svg`; el logo subido en el portal no modifica el 3D.
- Se gira arrastrando y se desarma al mantener pulsado.
- Con "reducir movimiento" no hay animación continua. Sin WebGL se muestra el SVG.
- three.js se descarga en un archivo aparte para no retrasar el texto.

Los campos de video e imagen de fondo de la portada siguen en el portal, pero este diseño no los usa.

## Formulario

El destino se elige así:

1. `VITE_FORM_ENDPOINT`, si está definido.
2. `/api/forms/contact`, si `VITE_CONTENT_BACKEND=api`. Los mensajes se ven en `/portal/formularios`; no se envía ningún aviso por correo.
3. En cualquier otro caso, el envío se simula.

## Portal de empleados

El portal vive en `/portal` (los enlaces antiguos de `/admin` redirigen automáticamente) y se carga de forma diferida, separado del código de la página pública. Incluye la gestión de contenido, formularios recibidos, cuentas de empleados y autorizaciones. Para probar el acceso local:

Con el backend arrancado (ver "Ejecutar"), abrir `/portal/login` y entrar con `ADMIN_EMAIL` y `ADMIN_PASSWORD` de `backend/.env`.

> **Advertencia:** sin `VITE_ADMIN_AUTH_BACKEND=api` se usa `MockAuthProvider`, que solo simula la autenticación en el navegador. No protege rutas, datos ni operaciones y nunca debe usarse en producción.

Arquitectura preparada:

- `ContentProvider`: entrega a la web pública únicamente contenido publicado.
- `ContentRepository`: contrato asíncrono para borradores, publicación, versiones e imágenes.
- `ApiContentRepository`: implementación contra el backend FastAPI (`VITE_CONTENT_BACKEND=api`).
- `LocalContentRepository`: demostración con `localStorage` y data URL, usada si no se configura otra.
- `CloudflareContentRepository`: esqueleto sin conexiones externas.
- `AuthProvider`: contrato de autenticación, con `ApiAuthProvider` y `MockAuthProvider`.

Los editores de `/portal/editar/:seccion` mantienen un borrador de trabajo separado del contenido guardado. La vista previa usa `/portal/preview` dentro de un `iframe`, recibe el borrador mediante `postMessage` validando el origen y renderiza los mismos componentes de la página pública. El selector de dispositivo usa anchos reales de 768 px y 390 px. La acción “Abrir vista previa completa” conserva una copia temporal del borrador en este navegador y muestra una cinta de contenido no publicado.

Herramientas disponibles:

- `/portal/formularios`: mensajes recibidos desde el formulario público, con estado leído/no leído y eliminación confirmada.
- `/portal/empleados`: creación y listado de cuentas de empleados. Por ahora todas las cuentas tienen el mismo acceso.
- `/portal/medios`: biblioteca con subida validada (PNG, JPG, WebP o SVG; máximo 2 MB), búsqueda, indicación de uso y eliminación confirmada.
- `/portal/historial`: últimas diez publicaciones locales, vista previa de una versión y restauración segura como borrador.
- `/portal/ajustes`: título y descripción SEO, imagen Open Graph, logo, favicon, acción del menú y enlaces de navegación. Incluye vistas simuladas de Google y de una tarjeta compartida.

Los campos de imagen del panel cargan de forma diferida un editor basado en `react-easy-crop`. Se eligió esta dependencia porque resuelve de forma accesible y probada el arrastre, zoom, gestos táctiles, rotación y cálculo del área de recorte sin incorporar un editor gráfico pesado. El procesamiento y la compresión final siguen ejecutándose en un canvas local; nada se envía al repositorio hasta pulsar “Aplicar”.

En modo local, las imágenes se guardan como data URL y pueden agotar la cuota de `localStorage`; esto es deliberadamente una simulación. En producción, `uploadImage`, `listMedia` y `deleteImage` deben trabajar contra almacenamiento de objetos. Restaurar una versión nunca publica automáticamente: primero crea un borrador revisable.

<!-- TODO: Enfocar automáticamente el campo correspondiente al hacer clic sobre un texto dentro del iframe. -->

### Guía para producción

Antes de publicar el panel debe implementarse:

- autenticación real en servidor y cookies seguras;
- API protegida para contenido y publicación;
- almacenamiento persistente del contenido;
- almacenamiento y procesamiento de imágenes;
- historial de versiones durable;
- roles y permisos por usuario;
- registros de auditoría;
- metadatos de archivos, referencias de uso y eliminación segura en el almacenamiento de objetos;
- validación del esquema también en el servidor;
- protección CSRF, límites de solicitudes y control de concurrencia.
