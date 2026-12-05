(function () {
    "use strict";
    const table = document.getElementById("recordsTable");
    const search = document.getElementById("searchRecords");
    const escape = AppUI.escapeHtml;

    function render() {
        const query = search.value.trim().toLocaleLowerCase("es");
        const rows = DemoData.listClientes().filter(function (client) {
            return [client.nombres, client.apellidos, client.telefono, client.email].join(" ").toLocaleLowerCase("es").includes(query);
        });
        table.innerHTML = rows.length ? rows.map(function (client) {
            return '<tr><td>' + escape(client.nombres + " " + client.apellidos) + '</td><td>' + escape(client.telefono) + '</td><td>' + escape(client.email || "—") + '</td><td>' + escape(client.direccion_entrega || "—") + '</td><td><button class="btn-link" data-action="edit" data-id="' + escape(client.id) + '">Editar</button><button class="btn-link" data-action="delete" data-id="' + escape(client.id) + '">Eliminar</button></td></tr>';
        }).join("") : '<tr><td colspan="5"><p class="empty-state">' + (query ? "No hay clientes que coincidan con la búsqueda." : "Todavía no hay clientes registrados.") + "</p></td></tr>";
    }

    function openEditor(client, returnFocus) {
        const editing = Boolean(client);
        const record = client || { nombres: "", apellidos: "", telefono: "", email: "", direccion_entrega: "" };
        const form = AppUI.openForm({ title: editing ? "Editar cliente" : "Nuevo cliente", returnFocus: returnFocus, content:
            '<form id="recordForm" novalidate>' +
            '<div class="form-group"><label for="nombres">Nombres <span aria-hidden="true">*</span></label><input id="nombres" name="nombres" maxlength="60" required value="' + escape(record.nombres) + '"></div>' +
            '<div class="form-group"><label for="apellidos">Apellidos <span aria-hidden="true">*</span></label><input id="apellidos" name="apellidos" maxlength="60" required value="' + escape(record.apellidos) + '"></div>' +
            '<div class="form-group"><label for="telefono">Teléfono <span aria-hidden="true">*</span></label><input id="telefono" name="telefono" maxlength="20" required value="' + escape(record.telefono) + '"></div>' +
            '<div class="form-group"><label for="email">Correo electrónico</label><input id="email" name="email" type="email" maxlength="100" value="' + escape(record.email) + '"></div>' +
            '<div class="form-group"><label for="direccion">Dirección de entrega</label><input id="direccion" name="direccion_entrega" maxlength="200" value="' + escape(record.direccion_entrega) + '"></div>' +
            '<div class="form-actions"><button type="button" class="btn-secondary" data-cancel>Cancelar</button><button type="submit" class="btn-primary">Guardar</button></div></form>' });
        const formElement = form.dialog.querySelector("form");
        form.dialog.querySelector("[data-cancel]").addEventListener("click", form.close);
        formElement.addEventListener("submit", function (event) {
            event.preventDefault();
            const values = Object.fromEntries(new FormData(formElement).entries());
            let valid = true;
            ["nombres", "apellidos", "telefono"].forEach(function (key) {
                const input = formElement.elements[key];
                const message = values[key].trim() ? "" : "Este campo es obligatorio.";
                AppUI.fieldError(input, message); valid = valid && !message;
            });
            const emailInput = formElement.elements.email;
            const email = values.email.trim();
            let emailError = email && !emailInput.validity.valid ? "Ingresa un correo electrónico válido." : "";
            const duplicate = email && DemoData.listClientes().some(function (item) { return item.email && item.email.toLocaleLowerCase() === email.toLocaleLowerCase() && item.id !== (client && client.id); });
            if (duplicate) emailError = "Ya existe un cliente con ese correo.";
            AppUI.fieldError(emailInput, emailError); valid = valid && !emailError;
            if (!valid) { form.dialog.querySelector("[aria-invalid='true']").focus(); return; }
            try {
                DemoData.saveCliente({ id: client ? client.id : DemoData.createId("cli-demo"), nombres: values.nombres.trim(), apellidos: values.apellidos.trim(), telefono: values.telefono.trim(), email: email, direccion_entrega: values.direccion_entrega.trim(), fecha_registro: client ? client.fecha_registro : new Date().toISOString().slice(0, 10) });
                form.close(); render(); AppUI.notify("Cliente guardado en los datos de demostración.");
            } catch (error) { AppUI.notify(error.message, true); }
        });
    }

    document.getElementById("newRecord").addEventListener("click", function (event) { openEditor(null, event.currentTarget); });
    search.addEventListener("input", render);
    table.addEventListener("click", function (event) {
        const button = event.target.closest("button[data-action]"); if (!button) return;
        const client = DemoData.listClientes().find(function (item) { return item.id === button.dataset.id; }); if (!client) return;
        if (button.dataset.action === "edit") openEditor(client, button);
        else {
            const hasOrders = DemoData.listPedidos().some(function (order) { return order.cliente_id === client.id; });
            if (hasOrders) {
                AppUI.notify("No se puede eliminar este cliente porque tiene pedidos asociados.", true);
                return;
            }
            if (window.confirm("¿Eliminar este cliente de los datos locales de demostración?")) {
                try { DemoData.removeCliente(client.id); render(); AppUI.notify("Cliente eliminado de la demostración."); }
                catch (error) { AppUI.notify(error.message, true); }
            }
        }
    });
    render();
}());
