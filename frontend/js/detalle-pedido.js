(function () {
    "use strict";
    const root = document.getElementById("orderContent");
    const escape = AppUI.escapeHtml;
    const money = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 2 });
    const stateLabels = { RECIBIDO: "Recibido", EN_PREPARACION: "En preparación", ENTREGADO: "Entregado", CANCELADO: "Cancelado" };
    const paymentLabels = { EFECTIVO: "Efectivo", TRANSFERENCIA: "Transferencia", NEQUI: "Nequi", TARJETA: "Tarjeta" };

    function showDate(value) {
        const parts = String(value || "").slice(0, 10).split("-");
        return parts.length === 3 ? parts[2] + "/" + parts[1] + "/" + parts[0] : "No disponible";
    }
    function unavailable(message) {
        root.innerHTML = '<section class="orders-section"><h2>Detalle del pedido no disponible</h2><p class="empty-state">' + escape(message) + '</p><p><a class="btn-secondary back-link" href="pedidos.html">Volver al listado de pedidos</a></p></section>';
    }

    const orderId = new URLSearchParams(window.location.search).get("id");
    if (!orderId) { unavailable("No se indicó un identificador de pedido."); return; }
    const order = DemoData.getPedido(orderId);
    if (!order) { unavailable("No encontramos ese pedido en los datos locales de demostración."); return; }

    const client = DemoData.getPedidoCliente(orderId);
    const details = DemoData.getDetallesPedido(orderId);
    const state = stateLabels[order.estado_pedido] || "Estado no disponible";
    const payment = paymentLabels[order.metodo_pago] || "Método no disponible";
    const customizations = DemoData.listPersonalizaciones().filter(function (item) { return details.some(function (detail) { return detail.detalle_id === item.detalle_id; }); });
    const computedTotal = DemoData.calculateTotal(details, customizations);
    const storedTotal = Number(order.total_pedido);
    const mismatch = Math.round(computedTotal * 100) !== Math.round(storedTotal * 100);

    const detailRows = details.map(function (detail) {
        const productName = detail.producto ? detail.producto.nombre : "Producto no disponible";
        const customization = detail.personalizacion;
        const personalizationText = customization ? '<dl class="customization-list">' +
            (customization.sabor_masa ? '<div><dt>Sabor de masa</dt><dd>' + escape(customization.sabor_masa) + '</dd></div>' : "") +
            (customization.tipo_frosting ? '<div><dt>Frosting</dt><dd>' + escape(customization.tipo_frosting) + '</dd></div>' : "") +
            (customization.sabor_relleno ? '<div><dt>Sabor de relleno</dt><dd>' + escape(customization.sabor_relleno) + '</dd></div>' : "") +
            (customization.mensaje_decorativo ? '<div><dt>Mensaje decorativo</dt><dd>' + escape(customization.mensaje_decorativo) + '</dd></div>' : "") +
            '</dl><p class="customization-cost">Adicional por detalle: ' + escape(money.format(Number(customization.costo_adicional) || 0)) + '</p>' : "Sin personalización";
        return '<tr><td>' + escape(productName) + '</td><td>' + escape(String(detail.cantidad)) + '</td><td>' + escape(money.format(Number(detail.precio_unitario) || 0)) + '</td><td>' + escape(money.format(Number(detail.subtotal) || 0)) + '</td><td>' + personalizationText + '</td></tr>';
    }).join("");

    root.innerHTML = '<section class="page-heading detail-heading"><div><h2>Pedido ' + escape(order.pedido_id) + '</h2><p>Detalle de consulta de demostración</p></div><a class="btn-secondary back-link" href="pedidos.html">Volver al listado</a></section>' +
        (mismatch ? '<p class="notice notice-error" role="status">El total registrado no coincide con el total calculado para sus detalles. Se muestran ambos valores para revisión.</p>' : "") +
        '<section class="detail-grid"><article class="detail-card"><h3>Información del pedido</h3><dl><div><dt>Fecha de registro</dt><dd>' + escape(showDate(order.fecha_registro)) + '</dd></div><div><dt>Fecha de entrega</dt><dd>' + escape(showDate(order.fecha_entrega)) + '</dd></div><div><dt>Estado</dt><dd><span class="order-status status-' + escape(String(order.estado_pedido).toLowerCase()) + '">' + escape(state) + '</span></dd></div><div><dt>Método de pago</dt><dd>' + escape(payment) + '</dd></div></dl></article>' +
        '<article class="detail-card"><h3>Cliente</h3>' + (client ? '<dl><div><dt>Nombre</dt><dd>' + escape(client.nombres + " " + client.apellidos) + '</dd></div><div><dt>Teléfono</dt><dd>' + escape(client.telefono || "No registrado") + '</dd></div><div><dt>Correo</dt><dd>' + escape(client.email || "No registrado") + '</dd></div></dl>' : '<p class="empty-state">El cliente asociado no está disponible.</p>') + '</article></section>' +
        '<section class="orders-section detail-lines"><h3>Productos del pedido</h3><div class="table-container"><table class="detail-table"><thead><tr><th>Producto</th><th>Cantidad</th><th>Precio unitario</th><th>Subtotal</th><th>Personalización</th></tr></thead><tbody>' + (detailRows || '<tr><td colspan="5"><p class="empty-state">Este pedido no tiene detalles disponibles.</p></td></tr>') + '</tbody></table></div>' +
        '<div class="order-total"><p>Total calculado: <strong>' + escape(money.format(computedTotal)) + '</strong></p><p>Total registrado: <strong>' + escape(money.format(storedTotal || 0)) + '</strong></p></div></section>';
}());
