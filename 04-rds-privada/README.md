# 04 · RDS privada a la que solo entra una EC2

*Octubre 2026*

Una base de datos MySQL en RDS que no se puede alcanzar desde internet, y una EC2 desde la que conectarme a ella.

- La RDS la creé como no pública.
- Security group de la EC2: solo SSH desde mi IP.
- Security group de la RDS: solo deja entrar desde el security group de la EC2.

Me conecto por SSH a la EC2, instalo el cliente de MySQL y desde ahí entro a la base de datos (verificando el certificado de RDS):

![Conexión a RDS desde EC2](img/conexion-mysql-desde-ec2.png)

Lo importante aquí es poner como origen un security group y no una IP. Cualquier instancia que tenga el security group de la EC2 puede entrar, aunque cambie de IP, y nadie más. Es lo mismo que luego usé en la [VPC del banco](../08-vpc-banco-pci-dss/).
