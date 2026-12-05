(function () {
    "use strict";
    const form = document.getElementById("orderForm");
    const clientSelect = document.getElementById("customerId");
    const deliveryInput = document.getElementById("deliveryDate");
    const paymentSelect = document.getElementById("paymentMethod");
    const linesContainer = document.getElementById("orderLines");
    const totalOutput = document.getElementById("orderTotal");
    const countOutput = document.getElementById("orderLineCount");
    const money = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 2 });
    const paymentMethods = ["EFECTIVO", "TRANSFERENCIA", "NEQUI", "TARJETA"];
    const maxCents = 9999999999;
    let nextLineNumber = 1;

    function escape(value) { return AppUI.escapeHtml(value); }
    function productById(id) { return DemoData.listProductos().find(function (product) { return product.id === id && product.estado === "ACTIVO"; }) || null; }

    function loadClients() {
        const clients = DemoData.listClientes();
        clientSelect.innerHTML = '<option value="">Selecciona un cliente</option>' + clients.map(function (client) {
            return '<option value="' + escape(client.id) + '">' + escape(client.nombres + " " + client.apellidos) + "</option>";
        }).join("");
    }

    function productOptions(selectedId) {
        const products = DemoData.listProductos().filter(function (product) { return product.estado === "ACTIVO"; });
        return '<option value="">' + (products.length ? "Selecciona un producto" : "No hay productos activos") + "</option>" + products.map(function (product) {
            return '<option value="' + escape(product.id) + '"' + (product.id === selectedId ? " selected" : "") + ">" + escape(product.nombre) + "</option>";
        }).join("");
    }

    function addLine() {
        const lineNumber = nextLineNumber++;
        const row = document.createElement("fieldset");
        row.className = "order-line";
        row.dataset.lineKey = "draft-" + lineNumber;
        row.innerHTML = '<legend>Detalle ' + lineNumber + '</legend>' +
            '<div class="order-line-grid">' +
            '<div class="form-group"><label for="lineProduct' + lineNumber + '">Producto <span aria-hidden="true">*</span></label><select id="lineProduct' + lineNumber + '" data-field="producto_id" required>' + productOptions("") + '</select></div>' +
            '<div class="form-group"><label for="lineQuantity' + lineNumber + '">Cantidad <span aria-hidden="true">*</span></label><input id="lineQuantity' + lineNumber + '" data-field="cantidad" type="number" min="1" step="1" inputmode="numeric" required value="1"></div>' +
            '<div class="price-snapshot"><span>Precio unitario</span><output data-unit-price>Selecciona un producto</output></div>' +
            '<div class="line-subtotal"><span>Subtotal</span><output data-line-subtotal>$0</output></div>' +
            '<button class="btn-link remove-order-line" type="button" data-action="remove-line">Quitar producto</button>' +
            '</div>' +
            '<div class="personalization-toggle"><label for="personalize' + lineNumber + '"><input id="personalize' + lineNumber + '" data-field="personalizar" type="checkbox"> Personalizar este detalle</label></div>' +
            '<div class="personalization-fields" data-personalization hidden>' +
            '<div class="order-line-grid">' +
            '<div class="form-group"><label for="dough' + lineNumber + '">Sabor de masa</label><input id="dough' + lineNumber + '" data-field="sabor_masa" maxlength="40"></div>' +
            '<div class="form-group"><label for="frosting' + lineNumber + '">Tipo de frosting</label><input id="frosting' + lineNumber + '" data-field="tipo_frosting" maxlength="40"></div>' +
            '<div class="form-group"><label for="filling' + lineNumber + '">Sabor de relleno</label><input id="filling' + lineNumber + '" data-field="sabor_relleno" maxlength="40"></div>' +
            '<div class="form-group"><label for="message' + lineNumber + '">Mensaje decorativo</label><input id="message' + lineNumber + '" data-field="mensaje_decorativo" maxlength="100"></div>' +
            '<div class="form-group"><label for="additionalCost' + lineNumber + '">Costo adicional (COP)</label><input id="additionalCost' + lineNumber + '" data-field="costo_adicional" type="number" min="0" step="0.01" value="0"></div>' +
            '</div></div>';
        linesContainer.appendChild(row);
        refreshLine(row);
        updateSummary();
    }

    function refreshLine(row) {
        const select = row.querySelector('[data-field="producto_id"]');
        const product = productById(select.value);
        const priceOutput = row.querySelector("[data-unit-price]");
        const subtotalOutput = row.querySelector("[data-line-subtotal]");
        const quantityInput = row.querySelector('[data-field="cantidad"]');
        const quantity = Number(quantityInput.value);
        priceOutput.textContent = product ? money.format(Number(product.precio_base)) : "Selecciona un producto";
        const subtotal = product && Number.isInteger(quantity) && quantity > 0 ? DemoData.calculateSubtotal(quantity, product.precio_base) : 0;
        subtotalOutput.textContent = money.format(subtotal);
        row.querySelector("[data-personalization]").hidden = !row.querySelector('[data-field="personalizar"]').checked;
    }

    function updateSummary() {
        const detailRows = Array.from(linesContainer.querySelectorAll(".order-line"));
        const details = [];
        const customizations = [];
        detailRows.forEach(function (row) {
            const product = productById(row.querySelector('[data-field="producto_id"]').value);
            const quantity = Number(row.querySelector('[data-field="cantidad"]').value);
            if (!product || !Number.isInteger(quantity) || quantity <= 0) return;
            const detailId = row.dataset.lineKey;
            details.push({ detalle_id: detailId, subtotal: DemoData.calculateSubtotal(quantity, product.precio_base) });
            if (row.querySelector('[data-field="personalizar"]').checked) {
                const value = row.querySelector('[data-field="costo_adicional"]').value;
                const cost = value === "" ? 0 : Number(value);
                if (Number.isFinite(cost) && cost >= 0) customizations.push({ detalle_id: detailId, costo_adicional: cost });
            }
        });
        totalOutput.textContent = money.format(DemoData.calculateTotal(details, customizations));
        countOutput.textContent = detailRows.length + (detailRows.length === 1 ? " detalle" : " detalles");
    }

    function fieldError(input, message) {
        AppUI.fieldError(input, message);
        return !message;
    }

    function collectAndValidate() {
        let valid = true;
        const clients = DemoData.listClientes();
        const clientValid = clients.some(function (client) { return client.id === clientSelect.value; });
        valid = fieldError(clientSelect, clientValid ? "" : "Selecciona un cliente existente.") && valid;

        const dateValue = deliveryInput.value;
        const date = new Date(dateValue);
        const dateValid = Boolean(dateValue) && Number.isFinite(date.getTime());
        valid = fieldError(deliveryInput, dateValid ? "" : "Ingresa una fecha y hora de entrega válida.") && valid;

        const paymentValid = paymentMethods.indexOf(paymentSelect.value) >= 0;
        valid = fieldError(paymentSelect, paymentValid ? "" : "Selecciona un método de pago permitido.") && valid;

        const rows = Array.from(linesContainer.querySelectorAll(".order-line"));
        if (!rows.length) {
            AppUI.notify("Agrega al menos un producto al pedido.", true);
            return null;
        }
        const details = [];
        rows.forEach(function (row) {
            const productInput = row.querySelector('[data-field="producto_id"]');
            const quantityInput = row.querySelector('[data-field="cantidad"]');
            const product = productById(productInput.value);
            const productValid = Boolean(product);
            const quantity = Number(quantityInput.value);
            const quantityValid = Number.isInteger(quantity) && quantity > 0;
            valid = fieldError(productInput, productValid ? "" : "Selecciona un producto activo.") && valid;
            valid = fieldError(quantityInput, quantityValid ? "" : "La cantidad debe ser un número entero mayor que cero.") && valid;
            if (!productValid || !quantityValid) return;

            const line = { producto_id: product.id, cantidad: quantity };
            if (row.querySelector('[data-field="personalizar"]').checked) {
                const costInput = row.querySelector('[data-field="costo_adicional"]');
                const cost = costInput.value === "" ? 0 : Number(costInput.value);
                const costValid = Number.isFinite(cost) && cost >= 0 && Math.abs(cost * 100 - Math.round(cost * 100)) < 0.000001;
                valid = fieldError(costInput, costValid ? "" : "Ingresa un costo adicional no negativo con máximo dos decimales.") && valid;
                if (!costValid) return;
                line.personalizacion = {
                    sabor_masa: row.querySelector('[data-field="sabor_masa"]').value,
                    tipo_frosting: row.querySelector('[data-field="tipo_frosting"]').value,
                    sabor_relleno: row.querySelector('[data-field="sabor_relleno"]').value,
                    mensaje_decorativo: row.querySelector('[data-field="mensaje_decorativo"]').value,
                    costo_adicional: cost
                };
            }
            details.push(line);
        });

        if (!valid) {
            const invalid = form.querySelector('[aria-invalid="true"]');
            if (invalid) invalid.focus();
            return null;
        }
        return { cliente_id: clientSelect.value, fecha_entrega: dateValue, metodo_pago: paymentSelect.value, detalles: details };
    }

    document.getElementById("addOrderLine").addEventListener("click", addLine);
    linesContainer.addEventListener("input", function (event) {
        const row = event.target.closest(".order-line");
        if (!row) return;
        refreshLine(row);
        updateSummary();
    });
    linesContainer.addEventListener("change", function (event) {
        const row = event.target.closest(".order-line");
        if (!row) return;
        refreshLine(row);
        updateSummary();
    });
    linesContainer.addEventListener("click", function (event) {
        const button = event.target.closest('[data-action="remove-line"]');
        if (!button) return;
        button.closest(".order-line").remove();
        updateSummary();
    });
    form.addEventListener("submit", function (event) {
        event.preventDefault();
        const payload = collectAndValidate();
        if (!payload) return;
        try {
            const order = DemoData.createPedidoWithDetails(payload);
            window.location.href = "detalle-pedido.html?id=" + encodeURIComponent(order.pedido_id);
        } catch (error) {
            AppUI.notify(error.message, true);
        }
    });

    loadClients();
    addLine();
}());
