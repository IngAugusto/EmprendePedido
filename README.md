# EmprendePedido

**Sistema de gestión de pedidos para pequeños emprendimientos de repostería artesanal.**

## 1. Descripción del proyecto

EmprendePedido es una aplicación web orientada a facilitar la gestión y organización de pedidos en pequeños emprendimientos dedicados a la elaboración de productos de repostería artesanal.

El sistema busca ofrecer una herramienta que permita administrar clientes, categorías, productos y pedidos, facilitando el seguimiento de las solicitudes y sus respectivos detalles.

## 2. Objetivo general

Desarrollar una aplicación web que facilite la administración de pedidos y productos de pequeños emprendimientos de repostería artesanal, mejorando la organización de sus procesos internos.

## 3. Funcionalidades principales

El proyecto contempla los siguientes módulos:

- **Clientes:** registro, consulta, edición y administración de clientes.
- **Categorías:** organización y administración de las categorías de productos.
- **Productos:** gestión de productos disponibles para la elaboración de pedidos.
- **Pedidos:** registro, consulta y seguimiento de pedidos.
- **Creación de pedidos:** selección de clientes, productos y cantidades.
- **Detalle de pedidos:** consulta de los productos y valores asociados a cada pedido.
- **Personalizaciones:** registro de características adicionales solicitadas para los productos.

## 4. Tecnologías utilizadas

### Frontend

- HTML5.
- CSS3.
- JavaScript.

### Backend

- Java 21.
- Spring Boot 4.2.0.
- Spring Data JPA.
- Spring Validation.
- Spring Web MVC.
- Maven.

### Base de datos

- PostgreSQL.
- Supabase como plataforma objetivo para la integración.

### Control de versiones

- Git.
- GitHub.

## 5. Estructura del proyecto

La organización actual del repositorio es la siguiente:

```text
EmprendePedido/
│
├── frontend/
│   ├── css/
│   │   └── styles.css
│   │
│   ├── js/
│   │   ├── app.js
│   │   ├── categorias.js
│   │   ├── clientes.js
│   │   ├── crear-pedido.js
│   │   ├── data-demo.js
│   │   ├── detalle-pedido.js
│   │   ├── pedidos.js
│   │   ├── productos.js
│   │   └── ui.js
│   │
│   ├── categorias.html
│   ├── clientes.html
│   ├── crear-pedido.html
│   ├── detalle-pedido.html
│   ├── index.html
│   ├── pedidos.html
│   └── productos.html
│
├── emprendepedido-backend/
│   ├── .gitattributes
│   ├── .gitignore
│   ├── .mvn/
│   │   └── wrapper/
│   │       └── maven-wrapper.properties
│   │
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/
│   │   │   │   └── emprendepedido_backend/
│   │   │   │       └── EmprendepedidoBackendApplication.java
│   │   │   │
│   │   │   └── resources/
│   │   │       └── application.properties
│   │   │
│   │   └── test/
│   │       └── java/
│   │           └── emprendepedido_backend/
│   │               └── EmprendepedidoBackendApplicationTests.java
│   │
│   ├── HELP.md
│   ├── pom.xml
│   ├── mvnw
│   └── mvnw.cmd
│
├── AGENTS.md
├── EmprendePedido.docx
├── .editorconfig
├── .gitignore
└── README.md
```

## 6. Arquitectura y organización

El proyecto contempla una organización por capas y el patrón Modelo-Vista-Controlador (MVC), buscando mantener una separación adecuada de responsabilidades y facilitar su mantenimiento y evolución.

La estructura actual comprende:

- **Frontend:** interfaz gráfica desarrollada con HTML, CSS y JavaScript.
- **Backend:** estructura inicial desarrollada con Java y Spring Boot.
- **Persistencia:** integración proyectada con PostgreSQL mediante Spring Data JPA.

La implementación completa de estas capas se encuentra en desarrollo.

## 7. Ejecución del proyecto

### Frontend

El frontend está desarrollado con tecnologías web nativas.

Para visualizar la interfaz, se puede abrir el archivo `frontend/index.html` en un navegador web.

### Backend

El backend cuenta con una estructura inicial de Spring Boot y utiliza Maven para la gestión del proyecto y sus dependencias.

Los comandos de ejecución y configuración de la conexión con la base de datos se encuentran pendientes de consolidación.

## 8. Estado actual del proyecto

EmprendePedido se encuentra en desarrollo.

Actualmente cuenta con:

- Interfaz web desarrollada en HTML, CSS y JavaScript.
- Módulos de gestión de clientes, categorías y productos.
- Funcionalidades para registrar y consultar pedidos.
- Datos de demostración para las pruebas del frontend.
- Estructura inicial del backend en Spring Boot.
- Dependencias configuradas para trabajar con PostgreSQL y Spring Data JPA.
- Modelo de datos diseñado para gestionar la información del negocio.

La integración completa entre el frontend, el backend y la base de datos Supabase se encuentra pendiente de desarrollo.

## 9. Proyecto formativo

Este proyecto se desarrolla como parte del proceso de formación del programa Tecnólogo en Análisis y Desarrollo de Software del Servicio Nacional de Aprendizaje (SENA).

## 10. Autor

**IngAugusto**

## 11. Repositorio

Proyecto disponible en GitHub:

https://github.com/IngAugusto/EmprendePedido
