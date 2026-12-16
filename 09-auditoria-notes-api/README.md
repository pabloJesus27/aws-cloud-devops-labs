# 09 · Auditoría de una API en Node.js

*Diciembre 2026*

Nos dieron una API de notas en Node.js/Express, pensada para desplegarse en ECS, y había que auditarla con The Twelve-Factor App y AWS Well-Architected.

Era la primera vez que tocaba Express, así que antes de buscar fallos comenté los archivos línea a línea en una copia del proyecto. Cuando no sabía qué poner en un comentario, era señal de que algo no lo entendía todavía.

Durante la auditoría me hacía dos preguntas con cada parte del código: ¿y si hay 2 contenedores? ¿y si el contenedor se reinicia? Con eso salieron muchos de los problemas.

El enunciado se centraba en seguridad, fiabilidad y excelencia operativa. Quise mirar también los otros tres pilares (rendimiento, coste y sostenibilidad) y salieron 4 errores más, como la imagen de Docker de 1 GB o que `GET /notes` no tiene paginación.

También aprendí que en una auditoría lo que falta cuenta como fallo: no tener health check o autenticación es tan grave como tener algo mal escrito.

El informe tiene 25 errores: **[informe.md](informe.md)**. Los hallazgos son míos. Para redactar cada error me ayudé de IA, uno a uno, y lo fui adaptando a mi manera. Los que no entendía los pedí ver en código hasta tenerlos claros.

Uno de los que más me llamó la atención: el `INSERT` a la base de datos se lanzaba sin `await`, así que la API respondía "Nota creada" aunque MySQL hubiera fallado.

## La corrección

El profesor me dijo que era uno de los informes más completos que había visto, y me corrigió una cosa del factor XI (error 19). Yo puse "escribir los logs por consola y enviarlos a CloudWatch". La idea es que la app no envíe nada: solo escribe en stdout, y es la plataforma (en ECS, el log driver) la que los recoge y los lleva a CloudWatch. Dejo el informe como lo entregué y lo apunto aquí.

El código de la API es del curso, por eso no lo subo.
