# Mis Gastos

App para registrar tus gastos personales desde el celular.

- **Escanear facturas:** tomas una foto y la app lee el valor, la fecha, el comercio y el número de factura. El texto se reconoce dentro del celular; la foto no se envía a ningún servidor.
- **Categorías:** Hogar, Alimentación, Educación, Créditos, Transporte, Salud, Ocio y Otros. Puedes agregar las tuyas, cambiarles el nombre o el color, o eliminarlas.
- **Por mes:** cada mes empieza en $ 0 el día 1. Los meses anteriores quedan guardados en "Historial de meses".
- **Pagos fijos:** guarda el arriendo, las cuotas de créditos y otros pagos de cada mes con su día de pago. En el inicio ves cuáles faltan, cuáles vencen pronto o están vencidos, y con "Pagar" los registras. También puedes agregar un recordatorio al calendario del celular para que te avise aunque no abras la app.
- **Editar:** tocas un gasto para cambiar el valor, la fecha, la descripción o la categoría, o para eliminarlo.
- **Acceso:** usuario y contraseña. Si olvidas la contraseña, la recuperas con dos preguntas de seguridad.
- **Configuración:** tu nombre y correo, cambio de usuario y contraseña, preguntas de seguridad y copia de seguridad.

## Dónde quedan tus datos

Todo se guarda solo en tu celular, dentro del navegador. Por eso:

- Si borras los datos del navegador o desinstalas la app, se pierden los gastos. Guarda de vez en cuando una **copia de seguridad** (Configuración › Guardar copia de seguridad) y consérvala, por ejemplo, en tu correo o en Drive.
- Para pasar tus gastos a otro celular, usa **Restaurar copia** con ese archivo.
- La contraseña evita que alguien que tome tu celular vea tus gastos, pero los datos no van cifrados.

## Instalarla en el celular

La app tiene que estar publicada en una dirección web con **https** (por ejemplo, GitHub Pages, que es gratis). Luego:

- **Android (Chrome):** abre la dirección, toca el menú ⋮ y elige **Instalar app** o **Agregar a la pantalla principal**. También puede aparecer un botón "Instalar" en la pantalla de inicio de la app.
- **iPhone (Safari):** abre la dirección, toca **Compartir** y elige **Agregar a pantalla de inicio**.

La primera vez que escanees una factura, la app descarga el lector de texto (unos 6 MB). Después funciona incluso sin internet.

## Archivos

- `index.html`, `app.css`, `app.js`: la aplicación.
- `sw.js`, `manifest.webmanifest`, `icons/`: lo que permite instalarla y usarla sin internet.
- `vendor/`: lector de texto [Tesseract.js](https://github.com/naptha/tesseract.js) (licencia Apache 2.0) con el idioma español.

Para probarla en un computador: `python3 -m http.server 8000` dentro de esta carpeta y abre http://localhost:8000.
