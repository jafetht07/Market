# Cuadro de Escalamiento

> Formulario web de una sola página para registrar solicitudes de aumento de línea de crédito y exportarlas como documento PDF.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![Estado](https://img.shields.io/badge/estado-prototipo-informational)

## Español

### ¿Qué es?

Es un formulario de una sola página que sirve como plantilla para registrar una solicitud de aumento de línea de crédito: se completan los datos del cliente y de la solicitud, el formulario calcula los porcentajes y montos principales, arma una vista previa con formato de documento y permite descargarla en PDF.

Es un ejemplo genérico de flujo comercial: los nombres de sistemas y de campos que aparecen en las etiquetas son ilustrativos y no corresponden a integraciones reales.

### Características

- Encabezado con un identificador de caso.
- Datos del cliente: identificación, nombre, sector laboral (público, privado, independiente), tipo de cliente (nuevo o recurrente), plan financiero, si el plan solicita prima, línea de crédito total y colaborador que realiza la solicitud.
- Sección de solicitud: artículo deseado, monto total de compra, disponible de compra, prima, cuota requerida, ingreso documentado, ingreso actual y justificación del ingreso.
- Cálculo automático de tres campos mientras se escribe:
  - `% de prima` = prima / monto de compra × 100.
  - `aumento solicitado` = monto de compra − disponible de compra.
  - `% de aumento` = aumento solicitado / línea de crédito × 100.
- Los tres campos calculados siguen siendo editables: si el usuario los escribe a mano, el cálculo automático deja de sobrescribirlos durante esa sesión.
- Sección para cliente recurrente: cuentas canceladas, atrasos mayores a 30 días, cuentas próximas a cancelar (4 meses o menos) y comentarios adicionales.
- Autoguardado en `localStorage` en cada cambio del formulario y restauración del borrador al abrir la página (clave `escalamiento_borrador_v1`).
- Botón **Limpiar** con confirmación: reinicia el formulario y elimina el borrador guardado.
- Botón **Vista previa** que abre un modal con el documento armado: encabezado por caso, secciones, filas etiqueta/valor y el texto "Sin dato" en los campos vacíos.
- Exportación a **PDF** con html2canvas + jsPDF en hoja A4, con salto de página automático cuando el contenido excede la altura y nombre de archivo `Escalamiento_<caso>_<identificación>.pdf`.
- Formato de moneda en colones costarricenses (`₡`, locale `es-CR`) y porcentajes con dos decimales.
- Mensajes de estado con `aria-live` para avisar cuándo se genera el PDF o se limpia el formulario.
- Interfaz responsive, con ancho máximo de 680 px y ajustes desde 560 px.

### Stack técnico

- HTML5 semántico (formulario, secciones y modal).
- CSS3 con variables (`:root`), gradientes y un breakpoint.
- JavaScript vanilla (manipulación del DOM, `localStorage`, `async/await`).
- Librerías por CDN: html2canvas 1.4.1 y jsPDF 2.5.1 (UMD), servidas desde cdnjs.

### Estructura del proyecto

```
Market/
├── Index.html    # formulario, modal de vista previa y carga de scripts
├── index.html    # duplicado con otra capitalización (ver notas)
├── script.js     # cálculos, autoguardado, vista previa y exportación
└── style.css     # estilos de la interfaz y del documento imprimible
```

### Cómo ejecutarlo

1. Descarga o clona el repositorio.
2. Abre `Index.html` en un navegador moderno; con doble clic es suficiente.
3. Para exportar el PDF se necesita conexión a internet, porque html2canvas y jsPDF se cargan desde CDN.

No hay instalación, build ni dependencias locales. Si prefieres servirlo por HTTP, cualquier servidor estático funciona (por ejemplo `python -m http.server` en la carpeta del proyecto).

### Notas y limitaciones

- **Los datos viven solo en el navegador.** No hay backend, base de datos ni sincronización entre dispositivos: el autoguardado usa `localStorage`.
- **Un único borrador por navegador.** El siguiente caso sobrescribe al anterior; no hay historial de solicitudes.
- El borrador incluye identificación, ingresos y otros datos personales y financieros **sin cifrar**. En equipos compartidos conviene usar "Limpiar" al terminar.
- El PDF es una **captura de imagen** del documento (html2canvas), así que el texto no es seleccionable ni buscable y la nitidez depende de la escala del navegador.
- Si el CDN no carga, el formulario sigue funcionando, pero la exportación a PDF falla y muestra un mensaje de error.
- El formulario usa `novalidate` y todos los botones son `type="button"`: los atributos `required` no bloquean nada, la validación real es manual.
- El repositorio incluye dos archivos de entrada con distinta capitalización (`Index.html` e `index.html`). En sistemas de archivos insensibles a mayúsculas (Windows, macOS) solo se conserva una copia al clonar. Para publicarlo en un hosting estático conviene dejar un único `index.html` en minúsculas.
- El proyecto no se integra con ningún sistema externo: los nombres que aparecen en las etiquetas son referencias de ejemplo.

## English

### What is it?

A single-page form that serves as a template for registering a credit-line increase request: the user fills in the customer's data and the request details, the form computes the main amounts and percentages, builds a document-style preview and lets the user download it as a PDF.

It is a generic example of a sales workflow: the system names and field labels it shows are illustrative and do not correspond to real integrations.

### Features

- Header with a case identifier.
- Customer data: ID number, name, employment sector (public, private, self-employed), customer type (new or returning), financial plan, whether the plan requires a down payment, total credit line and the employee submitting the request.
- Request section: desired item, total purchase amount, available purchase balance, down payment, required installment, documented income, current income and income justification.
- Three fields calculated as you type:
  - `down payment %` = down payment / purchase amount × 100.
  - `requested increase` = purchase amount − available balance.
  - `increase %` = requested increase / credit line × 100.
- The three calculated fields remain editable: if the user types in them, the automatic calculation stops overwriting them for that session.
- Returning-customer section: canceled accounts, arrears over 30 days, accounts close to cancellation (4 months or less) and additional comments.
- Autosave to `localStorage` on every form change and draft restoration on page load (key `escalamiento_borrador_v1`).
- **Clear** button with confirmation: resets the form and deletes the saved draft.
- **Preview** button that opens a modal with the assembled document: case header, sections, label/value rows and "Sin dato" for empty fields.
- **PDF** export with html2canvas + jsPDF on A4, with automatic page breaks when content exceeds the page height and the filename `Escalamiento_<case>_<id>.pdf`.
- Currency formatting in Costa Rican colones (`₡`, `es-CR` locale) and percentages with two decimals.
- Status messages with `aria-live` to report when the PDF is generated or the form is cleared.
- Responsive layout, capped at 680 px wide with adjustments from 560 px up.

### Technical stack

- Semantic HTML5 (form, sections and modal).
- CSS3 with custom properties (`:root`), gradients and one breakpoint.
- Vanilla JavaScript (DOM manipulation, `localStorage`, `async/await`).
- CDN libraries: html2canvas 1.4.1 and jsPDF 2.5.1 (UMD), served from cdnjs.

### Project structure

```
Market/
├── Index.html    # form, preview modal and script tags
├── index.html    # duplicate with different capitalization (see notes)
├── script.js     # calculations, autosave, preview and export
└── style.css     # UI and printable document styles
```

### How to run it

1. Download or clone the repository.
2. Open `Index.html` in a modern browser; double-clicking is enough.
3. Exporting the PDF requires an internet connection, since html2canvas and jsPDF are loaded from a CDN.

There is no installation, build step or local dependency. If you prefer serving it over HTTP, any static server works (for example `python -m http.server` inside the project folder).

### Notes and limitations

- **Data lives only in the browser.** There is no backend, database or cross-device sync: autosave relies on `localStorage`.
- **One draft per browser.** The next case overwrites the previous one; there is no request history.
- The draft stores ID numbers, income and other personal and financial data **unencrypted**. On shared machines, use "Limpiar" when you finish.
- The PDF is an **image capture** of the document (html2canvas), so its text cannot be selected or searched and sharpness depends on browser scaling.
- If the CDN fails to load, the form still works, but PDF export fails and shows an error message.
- The form uses `novalidate` and every button is `type="button"`: the `required` attributes block nothing, so validation is effectively manual.
- The repository contains two entry files with different capitalization (`Index.html` and `index.html`). Case-insensitive file systems (Windows, macOS) keep only one copy when cloning. Before publishing to static hosting, keep a single lowercase `index.html`.
- The project does not integrate with any external system: the names shown in the labels are example references.

---

Autor: Jafeth (GitHub: @jafetht07)
