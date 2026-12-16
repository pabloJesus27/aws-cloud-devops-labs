# 03 · Balanceador + Auto Scaling

*Octubre 2026*

Una web servida por varias instancias detrás de un Application Load Balancer, con un Auto Scaling Group que mantiene 2 instancias.

Cómo lo monté:
- Un Security Group para el ALB que deja entrar HTTP desde internet.
- Otro para las EC2 que solo deja entrar HTTP desde el Security Group del ALB (y SSH solo desde mi IP). Así nadie llega a las instancias saltándose el balanceador.
- Una launch template con un script que instala la web. La web enseña el ID de la instancia que responde.
- Target group, balanceador y Auto Scaling Group con capacidad deseada 2.

Al recargar la URL del balanceador, cada vez respondía una instancia distinta:

| | |
|---|---|
| ![Servidor A](img/respuesta-servidor-a.png) | ![Servidor B](img/respuesta-servidor-b.png) |

Después paré una instancia a mano. Como la capacidad deseada era 2, el Auto Scaling levantó otra él solo. El escalado también se puede configurar por uso de CPU o por horas en las que esperas más tráfico.

La web saca el ID de la instancia del servicio de metadatos. En IMDSv1 basta con hacer la petición. En IMDSv2 primero tienes que pedir un token y mandarlo en cada petición, que es más seguro.
