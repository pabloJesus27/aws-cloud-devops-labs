# 01 · Ping entre dos instancias

*Octubre 2026*

Lancé dos instancias EC2 en la misma VPC y la idea era hacer ping de una a otra por la IP privada.

La primera vez no respondía nada:

![Ping sin respuesta](img/ping-bloqueado.png)

Estaban en la misma red, pero el Security Group de la instancia 2 no tenía ninguna regla de entrada para ICMP, y un Security Group por defecto no deja entrar nada. Añadí la regla y ya respondía:

![Ping funcionando](img/ping-ok.png)

Lo que me quedó claro es que estar en la misma VPC no significa poder hablar entre ellas. Lo decide el Security Group de cada instancia.

Me quedó una duda. Para que funcionara puse ICMP abierto a 0.0.0.0/0, y no me cuadraba porque nos habían dicho que no es buena práctica abrir a todo internet. Ahora sé que lo correcto es poner como origen el Security Group de la instancia 1, para que solo ella pueda hacer ping.
