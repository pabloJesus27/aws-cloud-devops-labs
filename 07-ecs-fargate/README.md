# 07 · Desplegar el contenedor en ECS con Fargate

*Noviembre 2026*

La imagen de la [práctica anterior](../06-docker-ecr/) la desplegué en ECS con Fargate, sin crear ninguna instancia EC2.

Cómo encaja cada cosa, tal como lo entendí:
- **ECR** guarda la imagen.
- **Task Definition**: qué imagen usar, cuánta CPU y memoria, qué puerto.
- **Service**: le pide a ECS que tenga la tarea funcionando.
- **Fargate**: la parte serverless. Yo no elijo ni gestiono servidores, AWS pone la infraestructura, descarga la imagen de ECR y arranca el contenedor con una IP pública.

El servicio con la tarea corriendo:

![Servicio ECS](img/servicio-ecs.png)

Y la app respondiendo desde Fargate. El hostname ya no es el de un contenedor de mi Mac, es una máquina de AWS:

![Respuesta desde Fargate](img/respuesta-fargate.png)
