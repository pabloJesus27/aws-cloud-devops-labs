# 02 · Crear una AMI y clonar una instancia

*Octubre 2026*

Configuré una instancia "base" con nginx y una página que muestra la fecha en la que se creó. Luego hice una AMI de esa instancia y lancé otra ("clon") a partir de ella.

Las dos muestran exactamente lo mismo, con la misma fecha:

| Base | Clon |
|---|---|
| ![Base](img/instancia-base.png) | ![Clon](img/instancia-clon.png) |

El clon no lo configuré, viene todo de la imagen. Lo único distinto es la IP pública, porque son instancias diferentes.

Una cosa que tuve que buscar: `systemctl start nginx` solo lo arranca, y `enable` hace que además se arranque solo en cada reinicio. Para una AMI necesitas el `enable`, si no el clon arranca sin servidor web.

Para qué sirve una AMI: es una plantilla con el sistema operativo, el software y la configuración. Con Auto Scaling, las instancias nuevas salen ya preparadas. Si una instancia falla, lanzo otra igual. Y se puede copiar a otras regiones o cuentas.
