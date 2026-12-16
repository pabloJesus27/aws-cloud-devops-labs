# 08 · Diseño de la VPC de un banco (PCI-DSS)

*Diciembre 2026*

El reto era diseñar la red de una entidad financiera (ficticia) que tiene que cumplir PCI-DSS. Una aplicación web en tres capas, que siga funcionando si cae una zona y con la base de datos sin ninguna salida a internet.

![Arquitectura](img/arquitectura-final.png)

La VPC 10.0.0.0/16 está en eu-west-1, repartida en 2 zonas de disponibilidad, con 8 subredes en 4 capas: pública, web, aplicación y base de datos. Las tres últimas son privadas.

- En la parte pública no hay ningún servidor. Solo está el balanceador, que es por donde entran los usuarios, y los NAT, que permiten a los servidores privados salir a internet sin que nadie de fuera pueda entrar.
- Los servidores web muestran lo que ve el usuario, y si necesitan algo se lo piden a la capa de aplicación a través de un balanceador interno.
- Los servidores de aplicación son los únicos que hablan con la base de datos.
- Las tablas de rutas deciden quién sale y por dónde: la pública va al Internet Gateway, web y app van al NAT, y la base de datos no tiene salida.
- La base de datos tiene un NACL que solo deja entrar el 5432 desde las subredes de app, y un Security Group que solo acepta al Security Group de los servidores de app.

Todo está duplicado en las 2 zonas. Si cae una, el balanceador deja de mandarle tráfico y la otra sigue. Cada zona tiene su NAT, así que tampoco se pierde la salida. La base de datos tiene una copia sincronizada en la otra zona y, si la principal cae, AWS cambia a la copia automáticamente.

## Lo que me corrigió el profesor

En mi primera versión, el tráfico dentro de la VPC iba por los puertos 80 y 8080, sin cifrar. Solo había HTTPS hasta el balanceador.

![Primera versión](img/arquitectura-v1.png)

El profesor me recordó que PCI-DSS pide cifrar los datos también dentro de la red. Lo cambié a 443 y 8443 con TLS en todos los saltos y ajusté los Security Groups y los NACLs.

Me quedo con eso: que algo esté en una subred privada no quiere decir que el tráfico esté protegido.
