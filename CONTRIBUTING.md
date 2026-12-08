# Guía de contribución

Gracias por tu interés en contribuir al proyecto **EmprendePedido**.

Este documento establece las pautas básicas para realizar cambios, mantener la organización del repositorio y facilitar la colaboración durante el desarrollo del proyecto.

## 1. Requisitos previos

Antes de comenzar, es necesario contar con:

- Git instalado.
- Una cuenta de GitHub.
- Un editor de código.
- Acceso al repositorio EmprendePedido.

## 2. Obtener el proyecto

Clona el repositorio mediante el siguiente comando:

```bash
git clone https://github.com/IngAugusto/EmprendePedido.git
```

Ingresa a la carpeta del proyecto:

```bash
cd EmprendePedido
```

## 3. Crear una rama de trabajo

Los cambios deben desarrollarse en ramas independientes, evitando trabajar directamente sobre `main`.

Ejemplo:

```bash
git switch -c docs/nombre-del-cambio
```

Convenciones recomendadas:

- `docs/`: documentación.
- `feat/`: nuevas funcionalidades.
- `fix/`: corrección de errores.
- `chore/`: mantenimiento y configuración.

## 4. Realizar y registrar cambios

Antes de registrar un cambio, verifica los archivos modificados:

```bash
git status
```

Revisa las diferencias:

```bash
git diff
```

Prepara los archivos correspondientes:

```bash
git add nombre-del-archivo
```

Registra el cambio mediante un mensaje descriptivo:

```bash
git commit -m "tipo: descripción del cambio"
```

## 5. Publicar la rama

Envía la rama al repositorio remoto:

```bash
git push -u origin nombre-de-la-rama
```

## 6. Crear un Pull Request

Una vez publicada la rama:

1. Ingresa al repositorio en GitHub.
2. Selecciona la opción para crear un Pull Request.
3. Comprueba que la rama base sea `main`.
4. Selecciona la rama que contiene los cambios.
5. Describe las modificaciones realizadas.
6. Revisa los cambios antes de solicitar la integración.

Los cambios deben integrarse a `main` mediante un Pull Request.

## 7. Buenas prácticas

Para mantener la calidad del proyecto se recomienda:

- Utilizar nombres descriptivos para ramas y commits.
- Realizar cambios pequeños y relacionados.
- Revisar las modificaciones antes de confirmarlas.
- Evitar incluir archivos temporales o generados automáticamente.
- No publicar contraseñas, tokens, claves privadas ni credenciales.
- Mantener actualizada la documentación.
- Respetar la estructura y las decisiones técnicas establecidas en `AGENTS.md`.
- No incorporar frameworks, dependencias o tecnologías nuevas sin la aprobación correspondiente.

## 8. Finalización del trabajo

Después de fusionar un Pull Request:

1. Actualiza la rama principal:

```bash
git switch main
git pull origin main
```

2. Elimina la rama local que ya fue fusionada:

```bash
git branch -d nombre-de-la-rama
```

3. Elimina la rama remota cuando corresponda:

```bash
git push origin --delete nombre-de-la-rama
```

## 9. Consideraciones finales

Toda contribución debe procurar mantener la organización, seguridad, legibilidad y coherencia técnica de EmprendePedido.

La documentación y el código deben reflejar el estado real del proyecto.