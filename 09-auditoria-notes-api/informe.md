### Error 1: Contraseña de la base de datos y claves de AWS en el código

- **Principio/pilar que viola**: Factor III (config), Pilar de seguridad.
- **Descripción**: En el config.js están escritos el usuario, la contraseña de la BD y las claves de AWS.
- **Solución propuesta**: Guardar las contraseñas en AWS Secret Manager y pasarla como variable de entorno. Quitar las claves de AWS y usar rol IAM en la tarea de ECS.

### Error 2: Host de la BD y topic de SNS fijos en el código

- **Principio/pilar que viola**: Factor IV (backing service).
- **Descripción**: En el config.js el host de la base de datos y el ARN de SNS estan fijos. Para cambiar de base de datos o de topic hay tocar el código.
- **Solución propuesta**: Leerlos de variables de entorno.

### Error 3: Rutas no piden autentificación

- **Principio/pilar que viola**: Pilar de Seguridad.
- **Descripción**: Cualquiera puede llamar a todas las rutas si se sabe la URL, incluso a /admin/purge que borra todos los datos.
- **Solución propuesta**: Añadir login de autentificación y que cada usuario solo vea sus notas.

### Error 4: Se puede escribir fuera de la carpeta uploads

- **Principio/pilar que viola**: Pilar de seguridad.
- **Descripción**: En la ruta Attach el nombre del archivo lo manda el usuario. Si el usuario manda como nombre x/../../src/index.js se puede sobrecribir el código de la app.
- **Solución propuesta**: No usar el nombre que manda el usuario: Usar path.basename() por ejemplo.

### Error 5: No se validan los datos que llegan

- **Principio/pilar que viola**: Pilar de seguridad, Pilar de fiabilidad.
- **Descripción**: Las rutas usan lo que llega en req.body sin comproboar si existe o si es correcto. Se puede crear notas vacias, si en attach falta un archivo, la ruta falla.
- **Solución propuesta**: Comprobar los campos antes de usarlos y devolver un error si faltan o no son válidos.

### Error 6: La app se conecta a MySQL como root

- **Principio/pilar que viola**: Pilar de seguridad.
- **Descripción**: En config.js la app usa el usuario root de MySQL. Si alguien ataca la app tendría permisos totales sobre la BD.
- **Solución propuesta**: Crear un usuario solo con los permisos necesarios.

### Error 7: El contenedor se ejecuta como root

- **Principio/pilar que viola**: Pilar de seguridad.
- **Descripción**: El dockerfile no indica ningún usuario, asi que la app corre como root dentro del contenedor.
- **Solución propuesta**: Añadir USER node en el dockerfile para que la app se ejecute como usuario sin privilegios.

### Error 8: Si falla el aviso de SNS no se entera nadie

- **Principio/pilar que viola**: Pilar de fiabilidad, Pilar de excelencia operativa.
- **Descripción**: En POST /notes el catch(() => {}) ignora el error. Si el SNS falla, el aviso se pierde y no queda ningun registro de lo que ha pasado.
- **Solución propuesta**: Registrar el error en el log con console.error.

### Error 9: La mayoria de la rutas no tienen try/catch

- **Principio/pilar que viola**: Pilar de fiabilidad.
- **Descripción**: Solo GET /notes controla los errores, asi que si algo falla, el error no se controla y el usuario no recibe una respuesta.
- **Solución propuesta**: Poner try/catch en todas las rutas, resgitrar el error y devolver el error.

### Error 10: La API dice que todo ha ido bien aunque la BD falle

- **Principio/pilar que viola**: Pilar de fiabilidad.
- **Descripción**: en POST /notes y DELETE /notes/:id se llama a query() sin await, asi que la API responde "creada" o "borrada" antes de saber si la BD lo ha hecho. Si la BD falla el usuario cree que su nota se ha guardado y no es asi.
- **Solución propuesta**: Poner un await en las consultas, dentro de un try/catch, y responder solo cuando la BD confirme que ha ido bien.

### Error 11: Si se cae la conexión con MySQL no se recupera

- **Principio/pilar que viola**: Pilar de fiabilidad.
- **Descripción**: En db.js solo se abre una conexión con "createConnection" y no se comprueba si falla. Si la conexión se cae, la app deja de funcionar hasta que se reinicie el contendor.
- **Solución propuesta**: Usar un pool de conexiones que abre conexiones nuevas si alguna se cae, y RDS Multi-AZ para tener una copia de la BD en otra zona.

### Error 12: No hay Health check

- **Principio/pilar que viola**: Pilar de fiabilidad, Pilar de excelencia operativa.
- **Descripción**: No hay ninguna ruta para saber si la app funciona. El balanceador ALB y ECS no pueden detectar si el contenedor está colgado o sin conexión a la BD, y le siguen mandando peticiones.
- **Solución propuesta**: Crear una ruta /health que compruebe la BD y responda 200 si todo va bien y configurarla como health check en el ALB y en ECS para que reemplacen el contenedor si falla.

### Error 13: No se cierra bien al apagar el contenedor

- **Principio/pilar que viola**: Factor IX (Disposability), Pilar de fiabilidad.
- **Descripción**: La app no escucha la señal SIGTERM. Cuando ECS para el contenedor, las peticiones en curso se cortan y la conexión a MySQL queda abierta.
- **Solución propuesta**: Escuchar SIGTERM con process.on("SIGTERM", ...), cerrar el servidor con server.close(), cerrar la conexión a la BD y salir.

### Error 14: Faltan dependencias en package.json

- **Principio/pilar que viola**: Factor II (Dependencies).
- **Descripción**: el código usa aws-sdk en el config.js y mysql2 en db.js, pero en package.json solo esta express. Como esos require solo se ejecutan en producción, en local todo funciona, pero en producción app no arranca.
- **Solución propuesta**: Añadirlas con npm install aws-sdk mysql2 para que queden declaradas en package.json y package-lock.json.

### Error 15: Puerto fijo en el código

- **Principio/pilar que viola**: Factor VII (Port binding).
- **Descripción**: En index.js el puerto es 3000 y esta escrito en el código. Para cambiarlo hay que tocar el código y volver a construir la imagen.
- **Solución propuesta**: Leer el puerto de una variable de entorno.

### Error 16: Los archivos se guardan en el disco del contenedor

- **Principio/pilar que viola**: Factor VI (Processes), Pilar de fiabilidad.
- **Descripción**: Los adjuntos se guardan en la carpeta uploads/ del contenedor. Si el contenedor se reinicia los archivos se borran. Y si hay 2 contenedores, cada uno tiene archivos distintos.
- **Solución propuesta**: Guardar los archivos en Amazon S3 para no depender del contenerdor.

### Error 17: Los ids de las notas se crean con Date.now()

- **Principio/pilar que viola**: Factor VIII (concurrency).
- **Descripción**: En POST /notes el id se genera con Date.now(). Si se crean 2 notas en el mismo milisegundo, tienen el mismo id, y al borrar una se puede borrar la otra.
- **Solución propuesta**: Usar por ejemplo crypto.randomUUID() o dejar que MySQL genere el id con AUTO_INCREMENT.

### Error 18: Desarrollo y producción funcionan distinto

- **Principio/pilar que viola**: Factor X (Dev/prod parity).
- **Descripción**: En local la app guarda las notas en un archivo JSON y no manda avisos, en producción usa MySQL y SNS. El código de producción nunca se prueba en local, asi que los fallos solo aparecen en producción.
- **Solución propuesta**: Usar los mismos servicios en todos los entornos.

### Error 19: Los logs se guardan en un archivo

- **Principio/pilar que viola**: Factor XI (Logs), Pilar de excelencia operativa.
- **Descripción**: logger.js escribe los logs en logs/app.log dentro del contenedor, asi que se pierden si se reinicia. Además, en index.js se mezcla console.log con log() y los mensajes acaban en distintos sitios.
- **Solución propuesta**: Escribir los log solo por consola y enviarlos a CloudWatch Logs.

### Error 20: Purgar y migrar la BD son rutas de la API

- **Principio/pilar que viola**: Factor XII (Admin processes), Pilar de seguridad, Pilar de excelencia operativa.
- **Descripción**: /admin/purge y /admin/migrate son rutas públicas que se lanzan a mano. Cualquiera podrias borrar todos los datos. Además migrate siempre responde "Migration complete" aunque falle o no haya hecho nada.
- **Solución propuesta**: Pasarselas a scripts aparte (scripts/migrate.js y scripts/purge.js) y ejecutrlos como tareas puntuales de ECS, sin exponerlas en la API.

### Error 21: Los errores no se guardan en el log

- **Principio/pilar que viola**: Pilar de excelencia operativa.
- **Descripción**: En GET /notes el catch responde "Something went wrong" pero no guarda el error en ningún sitio. Si algo falla en producción, no hay forma de saber que ha pasado.
- **Solución propuesta**: Registrar siempre el error con console.error(err) para que llegue a CloudWatch Logs.

### Error 22: El build no da siempre la misma imagen

- **Principio/pilar que viola**: Factor V (Build, release, run)
- **Descripción**: En el Dockerfile, FROM node:20 sin versión exacta y npm install hacen que cada build pueda instalar versiones distintas de Node o de las librerias.
- **Solución propuesta**: Fijar la versión de la imagen y usar npm ci, que instala exactamente lo que dice package-lock.json.

### Error 23: Imagen muy pesada y sin .dockerignore

- **Principio/pilar que viola**: Pilar de optimización de costes, Pilar de eficiencia del rendimiento, Pilar de seguridad.
- **Descripción**: node:20 pesa cerca de 1GB, asi que cada vez que ECS escala tiene que descargar mucho y tarda más en arrancar. Además, COPY . . sin .dockerignore mete en la imagen node_modules, logs, data, uploads, .git e incluso un .env con secretos.
- **Solución propuesta**: Usar una imagen ligera como node:20-alpine y añadir un archivo .dockerignore para no copiar lo que no hace falta.

### Error 24: GET /notes devuelve todas notas de golpe

- **Principio/pilar que viola**: Pilar de eficiencia del rendimiento.
- **Descripción**: En db.js se hace SELECT \* FROM notes sin límite. Con muchas notas, la respuesta es muy lenta, gasta mucha memoria y puede llegar a tumbar el contenedor.
- **Solución propuesta**: Paginar los resultados. Por ejemplo GET /notes?page=1&limit=20.

### Error 25: Los archivos se suben en base64 a través de la API

- **Principio/pilar que viola**: Pilar de eficiencia del rendimiento, Pilar de optimización de costes.
- **Descripción**: En la ruta attach el archivo llega en base64 dentro de JSON, que pesa más, y se carga entero en la memoria del contenedor. Si varios usuarios suben archivos grandes a la vez, el contenedor se puede quedar sin memoria.
- **Solución propuesta**: Usar URLs prefirmadas de S3: La API genera una URL temporal y el cliente sube el archivo directamente a S3, sin pasar por el contenedor.
