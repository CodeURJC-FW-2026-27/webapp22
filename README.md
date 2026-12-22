# webapp22
## Práctica 1

**MUSIX**

| Name  | Adress | Github |
| :-------------:|:-------------:| :-------------: |
|David Esteban Bernardo|d.estebanb.2022@alumnos.urjc.es|Daviid24x| 
|Cristobal Justo Rustarazo|c.justo.2019@alumnos.urjc.es|cristobalJR|


## **Funcionalidad**

### Entidades

**Entidad principal: `Album`**

Atributos:
* `album_title`
* `artist`
* `record_price`
* `cover_image`
* `description` 
* `release_date`
* `format` <!-- lp,vinilo,digital,cd -->

**Entidad secundaria: `Album Review`**

Atributos:
* `nickname`
* `review_date`
* `opinion`
* `rating` <!-- 1 a 5 estrellas -->

### Imágenes

Cada disco (`Album`) tendrá asociada una única imagen de portada (`cover_image`).

### Buscador, filtrado o categorización

Se podrán filtrar los albumes por título (`album_title`). Además, los discos estarán asociados a un formato (`format`), que permitirá organizarlos o consultarlos por artista.

## Documentación práctica 1

### Capturas de pantalla de las páginas

#### Página principal

![Página principal - captura 1](images_readme/P1/index1.png)

![Página principal - captura 2](images_readme/P1/index2.png)

#### Página de detalle

![Página de detalle - captura 1](images_readme/P1/detail1.png)

![Página de detalle - captura 2](images_readme/P1/detail2.png)

#### Página de nuevo elemento

![Página de nuevo elemento](images_readme/P1/new-element.png)

### Participación de los miembros

#### David Esteban Bernardo

**Tareas realizadas:** Participé en la maquetación del catálogo de álbumes con el sistema de Bootstrap, en la página de detalle y sus reseñas, y en el formulario para añadir álbumes. También trabajé en los estilos responsive, cambién la interfaz a español, la actualización de las imágenes.

**Cinco commits más significativos:**
1. [Refactor branding from VINYL DEVS to MUSIX, update navigation links and create new album addition page](https://github.com/CodeURJC-FW-2026-27/webapp22/commit/6ff2a4b586468ea60d427d9c26cdd888eb3852e0)
2. [Web in spanish](https://github.com/CodeURJC-FW-2026-27/webapp22/commit/0cb42e45dd3a6943fbfef4b35a38daa22b39f943)
3. [Add album detail page layout and review section styling](https://github.com/CodeURJC-FW-2026-27/webapp22/commit/19c232760ec635f44f4f4b1578d9c9e29d83908e)
4. [Add album images and enhance index.html and style.css for album display](https://github.com/CodeURJC-FW-2026-27/webapp22/commit/3da13a26758c8d70db35cc1572616d5cd2277807)
5. [Enhance styling for album forms and details, update layout for responsiveness](https://github.com/CodeURJC-FW-2026-27/webapp22/commit/ef75ba0fd167d741ffeef1669ae8d1f39375bc1c)

**Cinco ficheros con mayor participación:**
1. [index.html](https://github.com/CodeURJC-FW-2026-27/webapp22/blob/main/index.html)
2. [detail.html](https://github.com/CodeURJC-FW-2026-27/webapp22/blob/main/detail.html)
3. [style.css](https://github.com/CodeURJC-FW-2026-27/webapp22/blob/main/style/style.css)
4. [new-element.html](https://github.com/CodeURJC-FW-2026-27/webapp22/blob/main/new-element.html)
5. [README.md](https://github.com/CodeURJC-FW-2026-27/webapp22/blob/main/README.md)

#### Cristóbal Justo Rustarazo

**Tareas realizadas:** Me encargué de crear la estructura inicial del proyecto, con los tres archivos HTML, sus metadatos y dependencias, la hoja de estilos y el README inicial. Añadí el pie de página común con el horario, el enlace para volver arriba y sus estilos. También desarrollé la página de detalle del álbum, incluyendo portada, información y botones de acción, y el formulario de creación de álbumes con sus siete campos, selector de formato y botones de guardar y cancelar.

**Cinco commits más significativos:**
1. [album creation form](https://github.com/CodeURJC-FW-2026-27/webapp22/commit/26c7b632e3f1a018fe2be8ac9ddcd02cadf82d78)
2. [add shared footer](https://github.com/CodeURJC-FW-2026-27/webapp22/commit/6bf4e4c350c8fcdc5a33a5a85a20baae2591e16f)
3. [add search bar](https://github.com/CodeURJC-FW-2026-27/webapp22/commit/2f07ebb468fea95cb8217e2da5f2120798ff6213)
4. [add album detail layout](https://github.com/CodeURJC-FW-2026-27/webapp22/commit/472a1daf49c59b6ff8cd4154734e03fdc98d1e9e)
5. [initial project structure](https://github.com/CodeURJC-FW-2026-27/webapp22/commit/f821e0815611637a67e728b1fb41abc5730c33ca)

**Cinco ficheros con mayor participación:**
1. [index.html](https://github.com/CodeURJC-FW-2026-27/webapp22/blob/main/index.html)
2. [detail.html](https://github.com/CodeURJC-FW-2026-27/webapp22/blob/main/detail.html)
3. [style.css](https://github.com/CodeURJC-FW-2026-27/webapp22/blob/main/style/style.css)
4. [new-element.html](https://github.com/CodeURJC-FW-2026-27/webapp22/blob/main/new-element.html)
5. [README.md](https://github.com/CodeURJC-FW-2026-27/webapp22/blob/main/README.md)

## Práctica 2

### Instrucciones de ejecución

#### Requisitos previos

- Node.js 22.x y npm.
- MongoDB Server 6.0 o posterior..
- Git para clonar el repositorio.

#### Descargar el código

```bash
git clone https://github.com/CodeURJC-FW-2026-27/webapp22.git
cd webapp22
```

#### Instalar dependencias y configurar

Desde la carpeta del proyecto, instala las dependencias:

```bash
npm install
```


#### Iniciar MongoDB

Antes de arrancar la aplicación, asegúrate de que el servidor de MongoDB está en ejecución en `mongodb://127.0.0.1:27017`. Puedes iniciarlo y abrir la conexión de esta forma:

* **Como servicio en Windows (terminal como Administrador):**
  ```powershell
  net start MongoDB
  ```

#### Ejecutar la aplicación

Inicia el servidor con:

```bash
npm start
```

Abre [http://localhost:3000](http://localhost:3000) en el navegador. Para desarrollo con reinicio automático:

```bash
npm run watch
```

### Descripción de ficheros

| Fichero | Responsabilidad |
|---|---|
| `package.json` | Define los scripts de ejecución y las dependencias de la aplicación. |
| `package-lock.json` | Fija las versiones concretas de las dependencias para instalaciones reproducibles. |
| `src/app.js` | Configura e inicia Express, registra el middleware y conecta la aplicación con MongoDB. |
| `src/albums.js` | Gestiona la conexión con MongoDB y las operaciones de consulta, alta, edición y borrado de álbumes y reseñas. |
| `src/router.js` | Define las rutas de la aplicación y coordina las operaciones, validaciones y vistas. |
| `src/defaultModel.js` | Prepara datos comunes para las vistas, como el nombre del sitio, los filtros y la búsqueda. |
| `src/errors.js` | Gestiona errores no controlados y muestra una respuesta de error común. |
| `src/formats.js` | Define los formatos de álbum disponibles y sus etiquetas. |
| `src/seed.js` | Carga los álbumes de demostración en MongoDB y restaura sus portadas cuando es necesario. |
| `src/uploads.js` | Valida y guarda las portadas subidas, gestiona los archivos de imagen y los límites de carga. |
| `src/validation.js` | Define las reglas y valida los datos recibidos para álbumes y reseñas. |
| `views/index.html` | Muestra el catálogo de álbumes y la paginación. |
| `views/detail.html` | Muestra los datos de un álbum y sus reseñas, con acciones para gestionarlos. |
| `views/new-element.html` | Formulario compartido para crear y editar álbumes. |
| `views/review-form.html` | Formulario compartido para crear y editar reseñas. |
| `views/edit-review.html` | Página que presenta el formulario compartido para editar una reseña. |
| `views/header.html` | Cabecera compartida con navegación, búsqueda y filtros por formato. |
| `views/footer.html` | Pie compartido con horario y enlace para volver al inicio de la página. |
| `views/confirmation.html` | Presenta el resultado de una operación realizada correctamente. |
| `views/error.html` | Presenta los errores usando la plantilla de resultado compartida. |
| `views/result-page.html` | Plantilla parcial común para mostrar mensajes y un enlace de retorno. |
| `public/styles/style.css` | Contiene los estilos de las páginas y componentes de la aplicación. |
| `data/albums.json` | Contiene los álbumes y las reseñas iniciales para cargar datos de demostración. |
| `data/images/*.png` | Portadas originales usadas para inicializar o restaurar las imágenes de demostración. |
| `uploads/` | Almacena las portadas disponibles para la aplicación, incluidas las cargadas por los usuarios. |

### Vídeo demostrativo

[Vídeo demostrativo en YouTube](https://youtu.be/CnWHOmE6ZDE)

### Participación de miembros

#### David Esteban Bernardo

**Tareas realizadas:** Me encargué  de mostrar el catálogo y los detalles de los álbumes, crear y editar álbumes y gestionar sus reseñas. He implementado formularios y validaciones para estas operaciones, además manejo de errores para álbumes y páginas no encontradas.

**Cinco commits más significativos:**
1. [Add album creation functionalities done](https://github.com/CodeURJC-FW-2026-27/webapp22/commit/9434d57e089492d9ad220cc3763ff7e163857d39)
2. [update album from detail page](https://github.com/CodeURJC-FW-2026-27/webapp22/commit/01ad96bb8cc00d78fcba626e14016b468afb5368)
3. [server validation on album reviews](https://github.com/CodeURJC-FW-2026-27/webapp22/commit/1f11087ea3a95b5b89e9a41e8c85020852f0542c)
4. [edit reviews form with validations](https://github.com/CodeURJC-FW-2026-27/webapp22/commit/4147b5984f033bf8aeaf1a41d6d6b723793901f7)
5. [date validation](https://github.com/CodeURJC-FW-2026-27/webapp22/commit/4f770bcf7ee1fb53192e8e2f97ba6b0dff815174)

**Cinco ficheros con mayor participación:**
1. [src/albums.js](https://github.com/CodeURJC-FW-2026-27/webapp22/blob/main/src/albums.js)
2. [src/router.js](https://github.com/CodeURJC-FW-2026-27/webapp22/blob/main/src/router.js)
3. [views/detail.html](https://github.com/CodeURJC-FW-2026-27/webapp22/blob/main/views/detail.html)
4. [views/new-element.html](https://github.com/CodeURJC-FW-2026-27/webapp22/blob/main/views/new-element.html)
5. [src/validation.js](https://github.com/CodeURJC-FW-2026-27/webapp22/blob/main/src/validation.js)

#### Cristóbal Justo Rustarazo

**Tareas realizadas:** Desarrollé la conexión con MongoDB, las consultas y la paginación del catálogo, el buscador y los filtros por formato. Implementé la eliminación de álbumes y reseñas y la persistencia del catálogo entre reinicios. También colaboré en la normalización de los datos y la mejora de los mensajes de error.

**Cinco commits más significativos:**
1. [mongoDB catalogue and pagination](https://github.com/CodeURJC-FW-2026-27/webapp22/commit/6c42db43100db9a52609cee569e2f549cad03236)
2. [add searchbar and filter functions](https://github.com/CodeURJC-FW-2026-27/webapp22/commit/ab5e075846f6b5df5b7a183b67ecf7a13157c2ee)
3. [add delete album function](https://github.com/CodeURJC-FW-2026-27/webapp22/commit/a3451d994436819dd0ea02f7f514605b1a7c3800)
4. [add delete review function](https://github.com/CodeURJC-FW-2026-27/webapp22/commit/f81766889017839e2390437a21318a308b354599)
5. [addpreserve catalog between restarts](https://github.com/CodeURJC-FW-2026-27/webapp22/commit/567f0924823b75cb2375fa9785e386a607968eb0)

**Cinco ficheros con mayor participación:**
1. [src/albums.js](https://github.com/CodeURJC-FW-2026-27/webapp22/blob/main/src/albums.js)
2. [src/router.js](https://github.com/CodeURJC-FW-2026-27/webapp22/blob/main/src/router.js)
3. [views/index.html](https://github.com/CodeURJC-FW-2026-27/webapp22/blob/main/views/index.html)
4. [src/seed.js](https://github.com/CodeURJC-FW-2026-27/webapp22/blob/main/src/seed.js)
5. [views/detail.html](https://github.com/CodeURJC-FW-2026-27/webapp22/blob/main/views/detail.html)

## Práctica 3

### Instrucciones de ejecución

#### Requisitos previos

- Node.js 22.x y npm.
- MongoDB Server 6.0 o posterior.
- Git para clonar el repositorio.

#### Descargar el código

```bash
git clone https://github.com/CodeURJC-FW-2026-27/webapp22.git
cd webapp22
```

#### Instalar dependencias y configurar

Desde la carpeta del proyecto, instala las dependencias:

```bash
npm install
```

#### Iniciar MongoDB

Antes de arrancar la aplicación, asegúrate de que el servidor de MongoDB está en ejecución en `mongodb://127.0.0.1:27017`. Puedes iniciarlo y abrir la conexión de esta forma:

- **Como servicio en Windows (terminal como Administrador):**
  ```powershell
  net start MongoDB
  ```

#### Ejecutar la aplicación

Inicia el servidor con:

```bash
npm start
```

Abre [http://localhost:3000](http://localhost:3000) en el navegador. Para desarrollo con reinicio automático:

```bash
npm run watch
```

### Descripción de ficheros

| Fichero | Responsabilidad |
|---|---|
| `package.json` | Define los scripts de ejecución y las dependencias de la aplicación. |
| `src/app.js` | Configura e inicia Express, registra el middleware, sirve los recursos públicos y las portadas, conecta las rutas y carga los datos iniciales. |
| `src/albums.js` | Gestiona MongoDB y las operaciones de consulta, paginación, creación, edición y borrado de álbumes y reseñas. |
| `src/albumStorage.js` | Coordina la creación o edición de un álbum con el guardado de su portada y conserva la consistencia si una operación falla. |
| `src/router.js` | Define las rutas y gestiona la carga de páginas, el catálogo, las búsquedas, las validaciones y las operaciones AJAX de álbumes y reseñas. |
| `src/defaultModel.js` | Prepara datos comunes para las vistas, como el nombre del sitio, los filtros y la búsqueda. |
| `src/formats.js` | Define los formatos de álbum disponibles y sus etiquetas. |
| `src/seed.js` | Carga los álbumes de demostración en MongoDB y restaura sus portadas cuando es necesario. |
| `src/uploads.js` | Valida y guarda las portadas subidas, gestiona los archivos de imagen y los límites de carga. |
| `src/validation.js` | Valida los datos recibidos para álbumes y reseñas y evita títulos duplicados. |
| `src/viewModels.js` | Convierte los datos de álbumes y reseñas en modelos preparados para las plantillas Mustache. |
| `public/js/common.js` | Centraliza las peticiones AJAX, el estado de carga y los diálogos modales compartidos. |
| `public/js/catalogue.js` | Implementa el scroll infinito del catálogo y la carga progresiva de nuevas tarjetas. |
| `public/js/album.js` | Gestiona la vista previa, la eliminación y el envío AJAX del formulario de álbumes. |
| `public/js/detail.js` | Gestiona el borrado de álbumes y reseñas y la creación o edición AJAX de reseñas. |
| `public/js/forms.js` | Comprueba los campos, solicita títulos disponibles y envía los formularios mediante AJAX. |
| `public/js/rules.js` | Define las reglas compartidas de validación usadas por el navegador y el servidor. |
| `public/styles/style.css` | Contiene los estilos de las páginas y componentes de la aplicación, incluido el diseño responsive. |
| `public/favicon.png` | Icono utilizado por el navegador en la pestaña de la aplicación. |
| `views/index.html` | Muestra el catálogo de álbumes y carga más resultados al desplazar la página. |
| `views/detail.html` | Muestra los datos de un álbum y sus reseñas, con acciones dinámicas para gestionarlos. |
| `views/new-element.html` | Formulario compartido para crear y editar álbumes, con previsualización y validación de la portada. |
| `views/review-form.html` | Formulario compartido para crear o editar reseñas sin recargar la página. |
| `views/review.html` | Presenta una reseña existente y permite cambiarla a su modo de edición. |
| `views/album-cards.html` | Renderiza las tarjetas parciales añadidas al catálogo durante el scroll infinito. |
| `views/header.html` | Cabecera compartida con navegación, búsqueda y filtros por formato. |
| `views/footer.html` | Pie compartido con horario, enlace para volver arriba y el diálogo modal común. |
| `views/head.html` | Contiene los metadatos, el título y las hojas de estilos compartidas de todas las páginas. |
| `views/cover.html` | Muestra la portada de un álbum o el contenido alternativo cuando no existe. |
| `views/record-logo.html` | Representa el logotipo gráfico de vinilo reutilizado en la cabecera y el pie. |
| `views/spinner.html` | Proporciona el indicador de carga compartido por botones y operaciones AJAX. |
| `data/albums.json` | Contiene los álbumes y las reseñas iniciales para cargar datos de demostración. |
| `data/images/*.png` | Portadas originales usadas para inicializar o restaurar las imágenes de demostración. |
| `uploads/` | Almacena las portadas disponibles para la aplicación, incluidas las cargadas por los usuarios. |

### Vídeo demostrativo

[Vídeo demostrativo en YouTube](https://youtu.be/eDaRXTmSat8)

### Participación de miembros

#### David Esteban Bernardo

**Tareas realizadas:** Me encargué del scroll infinito y la paginación dinámica del catálogo, la integración modular de los scripts AJAX y los controles compartidos. Implementé el almacenamiento y actualización de portadas, la confirmación de borrado con Bootstrap, y la creación y edición de reseñas sin recargar la página.

**Cinco commits más significativos:**
1. [infinite scroll for album catalogue and refactor album card rendering](https://github.com/CodeURJC-FW-2026-27/webapp22/commit/4697c9168a01bc27abb5d13bbc32e2802e9fa34f)
2. [ES modules for catalogue scrolling and shared controls](https://github.com/CodeURJC-FW-2026-27/webapp22/commit/0df2322afdd686e06e9e5c74829042d02e75d738)
3. [cover storage and review updates](https://github.com/CodeURJC-FW-2026-27/webapp22/commit/a19d4afb3b1163c8a110f5542ea6a783f282dcc5)
4. [Confirm album deletion in a Bootstrap modal](https://github.com/CodeURJC-FW-2026-27/webapp22/commit/bdbb6144a92e79bb792dcc5b31e7f08157784ed3)
5. [create and edit reviews without reloading the album](https://github.com/CodeURJC-FW-2026-27/webapp22/commit/716cf74d6d03affa5d9344a064ba226d8ecaafa6)

**Cinco ficheros con mayor participación:**
1. [src/router.js](https://github.com/CodeURJC-FW-2026-27/webapp22/blob/main/src/router.js)
2. [public/js/detail.js](https://github.com/CodeURJC-FW-2026-27/webapp22/blob/main/public/js/detail.js)
3. [public/js/catalogue.js](https://github.com/CodeURJC-FW-2026-27/webapp22/blob/main/public/js/catalogue.js)
4. [views/detail.html](https://github.com/CodeURJC-FW-2026-27/webapp22/blob/main/views/detail.html)
5. [views/index.html](https://github.com/CodeURJC-FW-2026-27/webapp22/blob/main/views/index.html)

#### Cristóbal Justo Rustarazo
*Tareas realizadas:* Desarrollé las reglas y modelos compartidos de validación, la separación de vistas y la paginación de álbumes filtrados. Implementé el guardado AJAX de álbumes y portadas, el borrado AJAX de reseñas y la mejora responsive de los formularios, detalles y feedback visual.

*Cinco commits más significativos:*
1. [Share field validation and format in all the application](https://github.com/CodeURJC-FW-2026-27/webapp22/commit/90d4f454447a27942951b0f5560295990bad896b)
2. [Separate view paginate filtered albums](https://github.com/CodeURJC-FW-2026-27/webapp22/commit/f65d04e25db6a687c022afd65e610176063549d0)
3. [Validate and save albums with ajax and cover previews](https://github.com/CodeURJC-FW-2026-27/webapp22/commit/5253eaa74267492035338c7c9a9b83b98cfe6fa3)
4. [Delete reviews with ajax and drop old result pages](https://github.com/CodeURJC-FW-2026-27/webapp22/commit/5a6f0115eedeff3c357142be5431d05e82592b4c)
5. [Upgrade responsive layouts details,cover panels and form feedback](https://github.com/CodeURJC-FW-2026-27/webapp22/commit/59f123b281ec14d36e25694a4e412e9dbd426c97)

*Cinco ficheros con mayor participación:*
1. [src/router.js](https://github.com/CodeURJC-FW-2026-27/webapp22/blob/main/src/router.js)
2. [src/validation.js](https://github.com/CodeURJC-FW-2026-27/webapp22/blob/main/src/validation.js)
3. [public/js/forms.js](https://github.com/CodeURJC-FW-2026-27/webapp22/blob/main/public/js/forms.js)
4. [public/js/rules.js](https://github.com/CodeURJC-FW-2026-27/webapp22/blob/main/public/js/rules.js)
5. [public/styles/style.css](https://github.com/CodeURJC-FW-2026-27/webapp22/blob/main/public/styles/style.css)

