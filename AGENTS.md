# AGENTS.md — EmprendePedido

## 1. Propósito de este archivo

Estas instrucciones orientan a los agentes de IA que analicen, documenten, generen o modifiquen código de EmprendePedido. Deben leerse antes de realizar cambios.

**Regla principal:** el agente debe respetar los artefactos existentes y no inventar decisiones técnicas o reglas de negocio. Si encuentra contradicciones, vacíos o información insuficiente, debe explicarlos y solicitar confirmación antes de implementar una decisión que afecte la arquitectura, los datos o el comportamiento del negocio.

## 2. Identidad y alcance del proyecto

EmprendePedido es una aplicación web responsive para pequeños emprendimientos de repostería artesanal que necesitan centralizar la gestión de clientes, categorías, productos, pedidos, personalizaciones y métodos de pago registrados en cada pedido.

El sistema busca facilitar el seguimiento de las solicitudes desde su recepción hasta su entrega. Está dirigido al personal autorizado del emprendimiento.

Alcance funcional identificado en los artefactos:
- Gestión y consulta de clientes.
- Gestión de categorías y productos.
- Registro, consulta y seguimiento de pedidos.
- Registro de productos, cantidades y precios dentro de cada pedido.
- Personalización opcional de cada detalle de pedido.
- Registro del método de pago seleccionado.

**No está contemplada en esta fase una pasarela de pago electrónica real.** El método de pago se registra como un dato de la orden.

## 3. Fuente de verdad y documentación

Antes de implementar o cambiar una funcionalidad:
1. Revisar este archivo y los documentos relevantes del proyecto.
2. Revisar el código existente; no asumir que la estructura propuesta en documentos ya está implementada.
3. Comparar requisitos, casos de uso, modelo de datos, clases, arquitectura y código.
4. Si hay diferencias, informar cuáles son y proponer una solución; no ocultar ni resolver silenciosamente contradicciones.

Los artefactos del proyecto incluyen modelos conceptual y lógico, diagrama de clases, arquitectura por capas/MVC, patrón Strategy para métodos de pago, casos de uso, diseño de interfaz, maqueta HTML responsive, evaluación de artefactos y script SQL.

El documento consolidado de diseño identifica seis entidades principales:
- `CLIENTE`
- `CATEGORIA`
- `PRODUCTO`
- `PEDIDO`
- `DETALLE_PEDIDO`
- `PERSONALIZACION`

## 4. Tecnologías conocidas y decisiones pendientes

### Tecnologías respaldadas por los artefactos actuales
- Interfaz web: HTML5 semántico, CSS3 y JavaScript.
- Diseño responsive mobile-first, con anchos de referencia de 360 px, 768 px y 1280 px.
- Base de datos: PostgreSQL alojada en Supabase.
- Repositorio de la maqueta documentado: `EmprendePedido_Maqueta`.
- La maqueta documentada contiene páginas HTML independientes y una hoja de estilos compartida.

### Arquitectura propuesta
La arquitectura documentada es por capas:
1. Presentación.
2. Control.
3. Negocio.
4. Persistencia.
5. Datos.

En la capa web se propone MVC. Para los métodos de pago se propone Strategy.

Flujo lógico previsto:
`Usuario → Vista → Controlador → Servicio → Repositorio → PostgreSQL/Supabase`

### No asumir
Los documentos consultados no fijan de forma inequívoca un lenguaje o framework de backend. No asumir Java, Spring Boot, PHP, Node.js, React, Angular, ni otro framework sin verificar el repositorio o recibir confirmación del responsable del proyecto.

Tampoco asumir que la maqueta HTML ya constituye un backend funcional o que la autenticación visual del prototipo ya es una autenticación segura conectada a un servidor.

Antes de agregar dependencias, framework, servicios externos o infraestructura, explicar la necesidad y solicitar aprobación.

## 5. Modelo de datos de referencia

Las entidades y relaciones principales son:

- `CATEGORIA` 1:N `PRODUCTO`.
- `CLIENTE` 1:N `PEDIDO`.
- `PEDIDO` 1:N `DETALLE_PEDIDO`.
- `PRODUCTO` 1:N `DETALLE_PEDIDO`.
- `DETALLE_PEDIDO` 1:0..1 `PERSONALIZACION`.

`DETALLE_PEDIDO` resuelve la relación N:M entre pedidos y productos.

Tablas y campos principales documentados:
- `categoria`: `categoria_id`, `nombre`, `descripcion`.
- `cliente`: `cliente_id`, `nombres`, `apellidos`, `telefono`, `email`, `direccion_entrega` y `fecha_registro` en el esquema SQL consolidado.
- `producto`: `producto_id`, `categoria_id`, `nombre`, `descripcion`, `precio_base`, `estado`.
- `pedido`: `pedido_id`, `cliente_id`, `fecha_registro`, `fecha_entrega`, `estado_pedido`, `metodo_pago`, `total_pedido`.
- `detalle_pedido`: `detalle_id`, `pedido_id`, `producto_id`, `cantidad`, `precio_unitario`, `subtotal`.
- `personalizacion`: `personalizacion_id`, `detalle_id`, `sabor_masa`, `tipo_frosting`, `sabor_relleno`, `mensaje_decorativo`, `costo_adicional`.

No cambiar nombres, tipos, nulabilidad, claves, cardinalidades ni reglas de borrado de la base de datos sin explicar el impacto y solicitar confirmación.

## 6. Reglas de negocio documentadas

### Estados del pedido
Los valores identificados son:
- `RECIBIDO`
- `EN_PREPARACION`
- `ENTREGADO`
- `CANCELADO`

### Métodos de pago registrados
Los valores identificados son:
- `EFECTIVO`
- `TRANSFERENCIA`
- `NEQUI`
- `TARJETA`

Estos valores representan el método registrado en el pedido; no implican procesamiento electrónico del pago.

### Cálculos
La regla de cálculo documentada en la propuesta de mejora es:
- `subtotalDetalle = cantidad × precioUnitario`
- El `costo_adicional` de la personalización se suma **una sola vez por cada DETALLE_PEDIDO**, no por unidad.
- `totalPedido = suma(subtotalDetalle) + suma(costo_adicional de cada detalle personalizado)`

La responsabilidad del cálculo corresponde a `DetallePedido.calcularSubtotal()` y `Pedido.calcularTotal()`. No duplicar la lógica de cálculo en `Producto`.

Si el código o el esquema actual no coincide con esta regla, señalar la diferencia antes de modificar datos o comportamiento.

## 7. Interfaz, usabilidad y accesibilidad

Respetar la guía visual documentada:
- Marrón oscuro: `#5B3927`.
- Crema claro: `#FFF8F0`.
- Rosa suave: `#E8A0A8`.
- Texto oscuro: `#1F2D35`.

Criterios:
- Mantener diseño responsive mobile-first.
- Usar HTML semántico y etiquetas visibles asociadas a los campos.
- No depender únicamente del color para comunicar estados o errores.
- Mantener foco visible y navegación por teclado.
- Usar objetivos táctiles de al menos 44 × 44 px cuando corresponda.
- Mantener mensajes de error claros, sin mostrar trazas técnicas ni secretos.
- No usar texto blanco sobre el fondo rosa para contenido normal, por el contraste insuficiente documentado.

No rediseñar la interfaz ni cambiar la paleta sin autorización.

## 8. Seguridad obligatoria

- Nunca incluir contraseñas, tokens, claves API, cadenas de conexión ni secretos en el código, documentación pública o repositorio.
- Usar variables de entorno o un mecanismo seguro de gestión de secretos.
- No exponer credenciales de Supabase ni claves privilegiadas en el navegador.
- No conectar el navegador directamente a la base de datos con credenciales privilegiadas.
- Mantener la base de datos protegida y aplicar privilegios mínimos.
- Validar los datos tanto en el cliente como en el servidor; la validación del cliente no sustituye la del servidor.
- Usar consultas parametrizadas o mecanismos seguros del cliente de base de datos.
- No revelar si una cuenta existe ni mostrar trazas técnicas al usuario final.
- Aplicar autenticación y autorización del lado servidor cuando se implemente el backend.
- No afirmar que HTTPS, autenticación, autorización o controles de despliegue están operativos sin evidencia verificable.

## 9. Reglas para modificar el proyecto

Antes de editar:
1. Identificar los archivos afectados.
2. Explicar brevemente qué se va a cambiar y por qué.
3. Comprobar si el cambio contradice un requisito o artefacto existente.
4. Preferir cambios pequeños y localizados.

Durante la edición:
- Conservar el estilo y las convenciones ya presentes.
- No reescribir archivos completos si basta un cambio puntual.
- No eliminar funcionalidades existentes sin autorización.
- No agregar paquetes o servicios innecesarios.
- No duplicar lógica de negocio.
- No introducir datos personales reales ni secretos en ejemplos o pruebas.

Después de editar:
1. Resumir los archivos modificados.
2. Explicar los cambios y las decisiones tomadas.
3. Ejecutar las pruebas o verificaciones disponibles.
4. Informar qué se verificó, qué falló y qué no fue posible probar.
5. Actualizar la documentación afectada cuando corresponda.

## 10. Operaciones de riesgo

**Nunca ejecutar sin autorización explícita:**
- `DROP`, `TRUNCATE`, borrados masivos o reinicialización de tablas.
- Migraciones destructivas o cambios que puedan perder datos.
- Cambios en producción o en un proyecto Supabase remoto.
- Rotación o modificación de credenciales.
- Publicaciones, despliegues o acciones irreversibles.

El script SQL documentado contiene sentencias `DROP TABLE IF EXISTS ... CASCADE` para reconstruir el esquema. Tratar ese script como destructivo: no ejecutarlo sobre una base de datos con información que deba conservarse.

Antes de cualquier operación de riesgo, explicar el alcance, el posible impacto y cómo se hará una copia de seguridad o reversión.

## 11. Pruebas y calidad

- Verificar los flujos principales de clientes, categorías, productos, pedidos y personalizaciones.
- Probar cantidades e importes no válidos, fechas, estados y métodos de pago permitidos.
- Probar el cálculo del subtotal y total, incluyendo el costo de personalización una sola vez por detalle.
- Comprobar las relaciones y restricciones de integridad de PostgreSQL.
- Revisar la interfaz en 360 px, 768 px y 1280 px.
- Comprobar etiquetas, contraste, teclado y mensajes de error.
- No declarar una prueba como exitosa si no se ejecutó.

## 12. Forma de trabajo del agente

- Responder en español, salvo que se solicite otro idioma.
- Explicar conceptos técnicos de forma clara y progresiva.
- No inventar requisitos ni decisiones faltantes.
- Si falta información esencial, formular una pregunta concreta antes de implementar.
- Diferenciar claramente entre: decisión documentada, código existente, propuesta y pendiente de confirmación.
- Priorizar seguridad, consistencia, mantenibilidad y comprensión del proyecto.
