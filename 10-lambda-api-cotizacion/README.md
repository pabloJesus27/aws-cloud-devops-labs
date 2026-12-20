# 10 · API serverless de cotizaciones con Lambda y API Gateway

*Diciembre 2026*

Una API que calcula el precio de un seguro a partir de la edad, el tipo de producto (`auto` o `home`) y la suma asegurada. Sin servidores: API Gateway recibe la petición y una Lambda en Node.js hace el cálculo.

Dos rutas:
- `POST /quote` → devuelve la prima base, los recargos y la prima final.
- `POST /quote/validate` → solo dice si los datos son válidos.

Errores: 400 si el JSON está roto, falta un campo o tiene un valor que no vale, y 405 si el método no es POST.

## Cómo lo hice

El código de la Lambda ([index.js](index.js)) lo escribí yo, paso a paso, para aprender Node.js. Lo separé en funciones pequeñas: `validate`, `handleQuote`, `handleValidate` y `response`, que es el único sitio donde se hace el `JSON.stringify`. El `handler` solo mira el método y la ruta y llama a la que toca.

Antes de subir nada a AWS lo probé en mi Mac con [test.js](test.js), que hace de API Gateway: construye el `event` a mano y llama al `handler`.

![Código y prueba en Lambda](img/1-lambda-codigo-y-prueba.png)

Algunas decisiones:
- **HTTP API en vez de REST API.** Es más simple y más barata, y para esto no necesitaba nada de lo que añade la REST.
- **Formato de evento 2.0**, el que recomienda AWS. El método llega en `event.requestContext.http.method` y la ruta en `event.routeKey`. Para adaptar el handler a este formato me ayudé de IA.
- **Rutas con método `ANY`.** Si solo pongo `POST`, un GET lo rechaza API Gateway con un 404 y nunca llega a mi código. Con `ANY` la petición llega a la Lambda y soy yo quien devuelve el 405. En un proyecto real dejaría solo `POST`: así no pagas ejecuciones de Lambda por peticiones que no valen.
- **El `try/catch` solo protege el `JSON.parse`.** Si metes más código dentro, cualquier fallo parece un "JSON inválido".

![Rutas](img/3-apigw-rutas.png)

![Integraciones con Lambda](img/4-apigw-integraciones.png)

## Pruebas

Desplegada en un stage `dev` y probada con curl desde mi terminal. Los comandos con sus respuestas están en [curl-tests.md](curl-tests.md).

![Pruebas con curl](img/6-pruebas-curl.png)

Dos cosas que no esperaba:
- Un JSON perfecto me devolvía "Invalid JSON". Sin la cabecera `Content-Type: application/json`, curl lo manda como formulario y llega a la Lambda en base64.
- Mi API respondía JSON pero con `content-type: text/plain`. Hubo que añadir la cabecera en `response()`.

## Corrección

Aprobada. El comentario del profesor: *"Código limpio, validación de tipos incluida y todos los casos de error cubiertos."*
