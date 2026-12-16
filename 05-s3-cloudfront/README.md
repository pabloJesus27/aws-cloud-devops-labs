# 05 · Web estática en S3 con CloudFront

*Octubre 2026*

Subí un `index.html` a un bucket de S3 y puse CloudFront delante. El bucket es privado: no se puede entrar directamente, solo a través de CloudFront.

Cómo lo hice:
1. Bucket con el html (el nombre tiene que ser único en todo AWS).
2. Distribución de CloudFront delante del bucket.
3. Control de acceso (OAC) en el bucket para que solo CloudFront pueda leerlo.

El flujo es:

`Usuario → CloudFront (si no lo tiene en caché) → S3 → CloudFront (lo guarda en caché) → Usuario`

La primera vez que alguien pide la página, CloudFront va a buscarla al bucket. Las siguientes ya la tiene en caché y no vuelve a S3.

No tengo capturas de esta práctica, así que va solo con la explicación.
