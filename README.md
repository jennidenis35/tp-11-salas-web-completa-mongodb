# Trabajo Práctico 11 – Reemplazo completo de reservas desde la web

## Introducción

En este trabajo práctico continué desarrollando el sistema de reservas de salas de estudio realizado en los trabajos anteriores.

En esta etapa incorporé la funcionalidad de edición completa de reservas desde las vistas HTML. El objetivo fue permitir que el usuario pueda consultar una reserva existente, modificar sus datos y guardar los cambios mediante un formulario web.

Para implementar esta funcionalidad reutilicé el servicio de reemplazo completo que utiliza la API REST mediante el método HTTP PUT. De esta manera, tanto la API como el formulario web utilizan la misma lógica para actualizar los documentos almacenados en MongoDB Atlas.

También incorporé validaciones para controlar los datos enviados, conservar los valores ingresados cuando se producen errores y mostrar respuestas adecuadas según la situación de la reserva.

## Herramientas utilizadas

Para realizar el trabajo utilicé:

- Visual Studio Code para escribir y organizar el código.
- Node.js para ejecutar la aplicación.
- Express para gestionar las rutas y solicitudes HTTP.
- MongoDB Atlas para almacenar las reservas.
- Mongoose para definir el modelo y realizar operaciones sobre la base de datos.
- Postman para probar los endpoints de la API.
- Prettier y ESLint para revisar el formato y la calidad del código.

## Organización del proyecto

Tomé como base el trabajo práctico anterior y creé una nueva carpeta llamada `tp-11-salas-web-completa-mongodb`, para conservar los trabajos anteriores sin modificaciones.

La estructura principal del proyecto es la siguiente:


tp-11-salas-web-completa-mongodb/
├── evidencias/
├── public/
├── views/
│   └── reservas/
│       ├── editar.ejs
│       ├── lista.ejs
│       └── ...
├── src/
│   ├── config/
│   ├── modelos/
│   ├── controladores/
│   ├── middleware/
│   ├── rutas/
│   ├── servicios/
│   ├── app.js
│   └── index.js
├── scripts/
├── .env.example
├── .gitignore
├── eslint.config.js
├── package.json
├── package-lock.json
└── README.md


## Instalación y configuración

Primero instalé las dependencias del proyecto mediante el comando:


npm ci


Luego configuré la conexión con MongoDB Atlas utilizando un archivo `.env`, que contiene las variables de entorno necesarias para ejecutar la aplicación.

La estructura de las variables es:


PORT=3000
NODE_ENV=development
MONGODB_URI=mongodb+srv://USUARIO:CLAVE@HOST/reservas_salas_u11?retryWrites=true&w=majority


Los datos reales de conexión se guardan de forma privada y no deben incluirse en la entrega ni publicarse en GitHub.

La base de datos utilizada es `reservas_salas_u11` y la colección es `reservas`.

Para comprobar la conexión con MongoDB Atlas ejecuté:


node --env-file=.env scripts/comprobar-conexion.js


La comprobación permitió verificar que la conexión se estableciera correctamente, sin crear reservas durante la prueba.

Para iniciar el servidor utilicé:


node --env-file=.env src/index.js


La aplicación se ejecuta localmente en:


http://localhost:3000


## Modelo de reservas

El sistema utiliza un modelo de reservas definido mediante Mongoose.

Cada documento contiene los siguientes campos:

- **estudiante:** nombre de quien realiza la reserva.
- **email:** correo electrónico.
- **sala:** sala seleccionada.
- **fecha:** fecha de la reserva.
- **turno:** turno seleccionado.
- **personas:** cantidad de personas.
- **estado:** situación de la reserva.

El campo `estado` permite los valores `pendiente` y `confirmada`.

También se mantienen las validaciones de los datos obligatorios, las salas y turnos permitidos y la cantidad de personas, que debe ser un número entero entre 1 y 6.

## Edición completa desde la web

La principal funcionalidad incorporada en este trabajo es la posibilidad de editar una reserva existente desde la interfaz web.

Para ello agregué un enlace de edición en el listado de reservas, que permite acceder al formulario correspondiente a cada registro.

### Carga del formulario

Implementé la ruta:


GET /reservas/:id/editar


Esta ruta recibe el identificador de la reserva y busca el documento correspondiente en MongoDB Atlas.

Cuando la reserva existe, el sistema muestra el formulario de edición con los siete campos cargados con sus valores actuales.

De esta manera, el usuario puede revisar la información y modificar los datos que necesite.

### Envío y reemplazo de los datos

Implementé la ruta:


POST /reservas/:id/editar


Esta ruta recibe los datos enviados desde el formulario web.

El formulario permite modificar los siguientes siete campos:

1. Estudiante.
2. Email.
3. Sala.
4. Fecha.
5. Turno.
6. Personas.
7. Estado.

El identificador de la reserva se obtiene desde la URL y no se envía como un campo editable del formulario.

Para guardar los cambios, el controlador utiliza el método `reemplazar()` del servicio de reservas.

Este método realiza el reemplazo completo del documento existente, evitando que la actualización web tenga una lógica diferente de la utilizada por la API REST mediante PUT.

El formulario envía todos los campos editables, incluso cuando el usuario modifica solamente uno de ellos.

Cuando la actualización se realiza correctamente, el servidor responde con una redirección HTTP `303` hacia el detalle de la reserva.

## Reutilización del servicio de reemplazo

Para mantener una única lógica de actualización, reutilicé la función `reemplazar()` ubicada en:


src/servicios/reservas.js


Esta función realiza el reemplazo completo del documento mediante Mongoose.

De esta manera:

- La API REST utiliza el servicio mediante el método HTTP PUT.
- El formulario web utiliza el mismo servicio mediante el método POST.
- Ambas operaciones trabajan sobre la misma reserva almacenada en MongoDB Atlas.
- Se evita duplicar la lógica de actualización.

Esta organización permite mantener el código más ordenado y facilita su mantenimiento.

## Validaciones del formulario

Incorporé validaciones mediante el middleware ubicado en:


src/middleware/reservas.js


Los controles realizados son:

- Verificar que estén presentes los siete campos requeridos.
- Comprobar que el nombre del estudiante no esté vacío.
- Validar que el correo electrónico contenga el carácter `@`.
- Aceptar solamente las salas permitidas.
- Aceptar únicamente los turnos Mañana, Tarde y Noche.
- Comprobar que la cantidad de personas sea un número entero entre 1 y 6.
- Aceptar solamente los estados `pendiente` y `confirmada`.
- Rechazar campos adicionales que no forman parte del formulario.

También se comprueba que el valor de personas no esté vacío antes de convertirlo a número, evitando aceptar valores incorrectos.

Cuando los datos no cumplen las condiciones establecidas, el servidor responde con estado `400 Bad Request` y vuelve a mostrar el formulario con un mensaje de error.

Además, se conservan los valores que el usuario había ingresado, para que pueda corregirlos sin tener que completar nuevamente todos los campos.

## Validación de identificadores y respuestas HTTP

También incorporé controles para diferenciar los identificadores inválidos de las reservas inexistentes.

Los casos contemplados son:

- **400 Bad Request:** cuando el identificador no tiene un formato válido.
- **404 Not Found:** cuando el identificador tiene un formato correcto, pero la reserva no existe.
- **303 See Other:** cuando el reemplazo se realiza correctamente.

Esta diferenciación permite informar con mayor claridad el resultado de cada solicitud.

## Cancelación de la edición

El formulario incluye una opción para cancelar la operación y regresar al detalle de la reserva.

Al utilizar esta opción, el sistema no envía los datos modificados ni realiza ninguna actualización en MongoDB Atlas.

De esta manera, se garantiza que cancelar la edición no produzca cambios en el documento almacenado.

## Funcionamiento de la API REST

Se mantuvieron las operaciones de la API REST implementadas en los trabajos anteriores.

En particular, se conserva el endpoint:


PUT /api/reservas/:id

Este endpoint permite reemplazar completamente los datos editables de una reserva mediante una solicitud JSON.

La solicitud debe incluir los siete campos requeridos. Si falta alguno o los datos no cumplen las validaciones, el servidor responde con `400 Bad Request`.

La operación utiliza el mismo servicio `reemplazar()` que se emplea desde el formulario web.

## Pruebas realizadas

Para comprobar el funcionamiento del sistema realicé pruebas desde el navegador y mediante Postman.

Las principales pruebas fueron:

1. Acceder al formulario de edición de una reserva existente.
2. Comprobar que los siete campos se carguen con los datos actuales.
3. Modificar los datos y cancelar la operación.
4. Verificar que cancelar no produzca cambios en la reserva.
5. Modificar la cantidad de personas y el estado desde la web.
6. Comprobar que el sistema responda con una redirección HTTP `303`.
7. Consultar mediante GET la reserva actualizada y verificar los cambios.
8. Enviar un PUT completo mediante Postman.
9. Comprobar que la edición web muestre los datos actualizados mediante la API.
10. Enviar un PUT incompleto, omitiendo el campo `estado`.
11. Verificar que el servidor responda con `400 Bad Request`.
12. Comprobar que el documento permanezca sin modificaciones después del PUT incompleto.
13. Enviar un formulario con una cantidad de personas igual a cero.
14. Comprobar que se muestre el error y que se conserven los valores ingresados.
15. Consultar nuevamente la reserva mediante la API y verificar que no se hayan guardado los datos inválidos.
16. Corregir los datos y volver a enviar el formulario.
17. Probar un identificador inválido y comprobar la respuesta `400`.
18. Probar un identificador válido pero inexistente y comprobar la respuesta `404`.
19. Reiniciar el servidor y comprobar que los cambios guardados continúen almacenados en MongoDB Atlas.
20. Verificar que el listado y las funcionalidades anteriores continúen funcionando.

## Persistencia de los datos

Las reservas se almacenan de forma permanente en MongoDB Atlas.

Las operaciones realizadas desde la API REST y desde las vistas HTML trabajan sobre la misma colección.

Para comprobar la persistencia, reinicié el servidor y consulté nuevamente la reserva modificada.

Los datos actualizados se mantuvieron almacenados, confirmando que los cambios no dependen únicamente de la ejecución del servidor.

## Revisión del código

Para verificar el formato y la calidad del código ejecuté:


npm run check


La comprobación final indicó que todos los archivos revisados cumplen con el formato establecido por Prettier y que ESLint no informó errores.

## Conclusión

Con este trabajo incorporé la funcionalidad de reemplazo completo de reservas desde la interfaz web, manteniendo la integración con MongoDB Atlas y las operaciones de la API REST.

Implementé un formulario que carga los datos existentes, permite modificar los siete campos editables y utiliza el mismo servicio de reemplazo que el endpoint PUT.

También incorporé validaciones para los datos enviados, conservación de los valores cuando se producen errores y respuestas diferenciadas para identificadores inválidos y reservas inexistentes.

Las pruebas realizadas permitieron comprobar el funcionamiento de la edición, la cancelación sin guardar, el rechazo de datos inválidos, la actualización mediante la API y la persistencia de los cambios después de reiniciar el servidor.

Este trabajo me permitió profundizar mis conocimientos sobre Express, Mongoose, MongoDB Atlas, validaciones, rutas web y reutilización de servicios en una aplicación.

## Evidencias

Se incorpora una carpeta llamada `evidencias/` con capturas de pantalla que documentan el desarrollo y las pruebas realizadas.

Entre ellas se incluyen:

1. Formulario de edición con los datos cargados.
2. Validación de cantidad de personas igual a cero.
3. Rechazo de un PUT incompleto por falta del campo estado.
4. Actualización completa mediante PUT.
5. Respuesta de Postman a la actualización.
6. Listado de reservas desde la web.
7. Consulta de una reserva mediante la API.
8. Actualización completa desde el formulario web.
9. Verificación de la actualización mediante la API.
10. Comprobación de que los datos se conservan después de un PUT incompleto.
11. Persistencia de los datos después de reiniciar el servidor.
12. Identificador inválido con respuesta 400.
13. Reserva inexistente con respuesta 404.
