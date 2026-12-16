# 06 · Mi primera imagen Docker y ECR

*Noviembre 2026*

Una app pequeña en Python con Flask ([app.py](app.py)) que al hacer curl devuelve un JSON con un mensaje, el hostname del contenedor y la hora.

El [Dockerfile](Dockerfile):

```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY app.py .
EXPOSE 5000
ENTRYPOINT ["python"]
CMD ["app.py"]
```

La construí con `docker build -t mi-app-docker:v1 .` y la ejecuté con el puerto 5000 del contenedor mapeado al 8080 de mi Mac:

![docker ps](img/docker-ps.png)
![curl](img/curl.png)

Cómo lo entiendo:
- El Dockerfile son las instrucciones para preparar el entorno. Con `docker build`, cada instrucción se convierte en una capa de la imagen.
- La imagen es el resultado del build, una plantilla con esas capas.
- ECR es donde AWS guarda las imágenes. La subí ahí como `v1` para usarla en la [siguiente práctica](../07-ecs-fargate/).
