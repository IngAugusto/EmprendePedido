(function () {
    "use strict";
    const table = document.getElementById("ordersTable");
    const stateInput = document.getElementById("estado");
    const startInput = document.getElementById("fechaInicio");
    const endInput = document.getElementById("fechaFin");
    const customerInput = document.getElementById("buscarCliente");
    const errorRegion = document.getElementById("dateRangeError");
    const money = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 2 });
    const labels = { RECIBIDO: "Recibido", EN_PREPARACION: "En preparación", ENTREGADO: "Entregado", CANCELADO: "Cancelado" };

    function escape(value) { return AppUI.escapeHtml(value); }
    function dateOnly(value) { return String(value || "").slice(0, 10); }
    function showDate(value) {
        const date = dateOnly(value).split("-");
        return date.length === 3 ? date[2] + "/" + date[1] + "/" + date[0] : "—";
    }

    function render() {
        const start = startInput.value;
        const end = endInput.value;
        const invalidRange = Boolean(start && end && end < start);
        errorRegion.textContent = invalidRange ? "La fecha final debe ser igual o posterior a la fecha inicial." : "";
        startInput.setAttribute("aria-invalid", invalidRange ? "true" : "false");
        endInput.setAttribute("aria-invalid", invalidRange ? "true" : "false");
        if (invalidRange) {
            table.innerHTML = '<tr><td colspan="6"><p class="empty-state">Corrige el rango de fechas para consultar los pedidos.</p></td></tr>';
            return;
        }

        const query = customerInput.value.trim().toLocaleLowerCase("es");
        const rows = DemoData.listPedidos().filter(function (order) {
            const client = DemoData.getPedidoCliente(order.pedido_id);
            const clientName = client ? client.nombres + " " + client.apellidos : "Cliente no disponible";
            const deliveryDate = dateOnly(order.fecha_entrega);
            return (!stateInput.value || order.estado_pedido === stateInput.value) &&
                (!start || deliveryDate >= start) && (!end || deliveryDate <= end) &&
                clientName.toLocaleLowerCase("es").includes(query);
        });

        table.innerHTML = rows.length ? rows.map(function (order) {
            const client = DemoData.getPedidoCliente(order.pedido_id);
            const clientName = client ? client.nombres + " " + client.apellidos : "Cliente no disponible";
            const stateLabel = labels[order.estado_pedido] || "Estado no disponible";
            return '<tr><td>' + escape(order.pedido_id) + '</td><td>' + escape(clientName) + '</td><td>' + escape(showDate(order.fecha_entrega)) + '</td><td><span class="order-status status-' + escape(String(order.estado_pedido).toLowerCase()) + '">' + escape(stateLabel) + '</span></td><td>' + escape(money.format(Number(order.total_pedido) || 0)) + '</td><td><a class="btn-link detail-link" href="detalle-pedido.html?id=' + encodeURIComponent(order.pedido_id) + '">Ver detalle</a></td></tr>';
        }).join("") : '<tr><td colspan="6"><p class="empty-state">' + (DemoData.listPedidos().length ? "No hay pedidos que coincidan con los filtros." : "Todavía no hay pedidos de demostración disponibles.") + "</p></td></tr>";
    }

    [stateInput, startInput, endInput].forEach(function (input) { input.addEventListener("change", render); });
    customerInput.addEventListener("input", render);
    document.getElementById("clearFilters").addEventListener("click", function () {
        stateInput.value = ""; startInput.value = ""; endInput.value = ""; customerInput.value = ""; render(); stateInput.focus();
    });
    render();
}());
