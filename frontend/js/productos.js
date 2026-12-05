(function () {
    "use strict";
    const table = document.getElementById("recordsTable");
    const search = document.getElementById("searchRecords");
    const categoryFilter = document.getElementById("categoryFilter");
    const stateFilter = document.getElementById("stateFilter");
    const escape = AppUI.escapeHtml;
    const currency = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 2 });

    function fillCategoryFilter() {
        const selected = categoryFilter.value;
        categoryFilter.innerHTML = '<option value="">Todas las categorías</option>' + DemoData.listCategorias().map(function (category) {
            return '<option value="' + escape(category.id) + '">' + escape(category.nombre) + "</option>";
        }).join("");
        if (DemoData.listCategorias().some(function (category) { return category.id === selected; })) categoryFilter.value = selected;
    }

    function render() {
        fillCategoryFilter();
        const query = search.value.trim().toLocaleLowerCase("es");
        const categories = DemoData.listCategorias();
        const rows = DemoData.listProductos().filter(function (product) {
            const category = categories.find(function (item) { return item.id === product.categoria_id; });
            return (product.nombre + " " + product.descripcion).toLocaleLowerCase("es").includes(query) &&
                (!categoryFilter.value || product.categoria_id === categoryFilter.value) &&
                (!stateFilter.value || product.estado === stateFilter.value);
        });
        table.innerHTML = rows.length ? rows.map(function (product) {
            const category = categories.find(function (item) { return item.id === product.categoria_id; });
            return '<tr><td>' + escape(product.nombre) + '</td><td>' + escape(category ? category.nombre : "Categoría no disponible") + '</td><td>' + escape(currency.format(Number(product.precio_base))) + '</td><td><span class="status-label">' + (product.estado === "ACTIVO" ? "Activo" : "Inactivo") + '</span></td><td><button class="btn-link" data-action="edit" data-id="' + escape(product.id) + '">Editar</button><button class="btn-link" data-action="toggle" data-id="' + escape(product.id) + '">Marcar ' + (product.estado === "ACTIVO" ? "inactivo" : "activo") + "</button></td></tr>";
        }).join("") : '<tr><td colspan="5"><p class="empty-state">' + (query || categoryFilter.value || stateFilter.value ? "No hay productos que coincidan con los filtros." : "Todavía no hay productos registrados.") + "</p></td></tr>";
    }

    function openEditor(product, returnFocus) {
        const editing = Boolean(product);
        const record = product || { categoria_id: "", nombre: "", descripcion: "", precio_base: "", estado: "ACTIVO" };
        const categories = DemoData.listCategorias();
        if (!categories.length) { AppUI.notify("Crea primero una categoría para poder registrar productos.", true); return; }
        const options = categories.map(function (category) { return '<option value="' + escape(category.id) + '"' + (category.id === record.categoria_id ? " selected" : "") + ">" + escape(category.nombre) + "</option>"; }).join("");
        const form = AppUI.openForm({ title: editing ? "Editar producto" : "Nuevo producto", returnFocus: returnFocus, content:
            '<form id="recordForm" novalidate><div class="form-group"><label for="nombre">Nombre <span aria-hidden="true">*</span></label><input id="nombre" name="nombre" maxlength="100" required value="' + escape(record.nombre) + '"></div>' +
            '<div class="form-group"><label for="categoria">Categoría <span aria-hidden="true">*</span></label><select id="categoria" name="categoria_id" required><option value="">Selecciona una categoría</option>' + options + '</select></div>' +
            '<div class="form-group"><label for="descripcion">Descripción</label><textarea id="descripcion" name="descripcion">' + escape(record.descripcion) + '</textarea></div>' +
            '<div class="form-group"><label for="precio">Precio base (COP) <span aria-hidden="true">*</span></label><input id="precio" name="precio_base" type="number" min="0" step="0.01" required value="' + escape(record.precio_base) + '"></div>' +
            '<div class="form-group"><label for="estado">Estado <span aria-hidden="true">*</span></label><select id="estado" name="estado"><option value="ACTIVO"' + (record.estado === "ACTIVO" ? " selected" : "") + '>Activo</option><option value="INACTIVO"' + (record.estado === "INACTIVO" ? " selected" : "") + '>Inactivo</option></select></div>' +
            '<div class="form-actions"><button type="button" class="btn-secondary" data-cancel>Cancelar</button><button type="submit" class="btn-primary">Guardar</button></div></form>' });
        const formElement = form.dialog.querySelector("form");
        form.dialog.querySelector("[data-cancel]").addEventListener("click", form.close);
        formElement.addEventListener("submit", function (event) {
            event.preventDefault();
            let valid = true;
            const name = formElement.elements.nombre;
            const category = formElement.elements.categoria_id;
            const price = formElement.elements.precio_base;
            const nameError = name.value.trim() ? "" : "El nombre es obligatorio.";
            const categoryError = categories.some(function (item) { return item.id === category.value; }) ? "" : "Selecciona una categoría válida.";
            let priceError = "";
            const numericPrice = Number(price.value);
            if (price.value.trim() === "" || !Number.isFinite(numericPrice) || numericPrice < 0) priceError = "Ingresa un precio numérico igual o mayor que cero.";
            [[name, nameError], [category, categoryError], [price, priceError]].forEach(function (pair) { AppUI.fieldError(pair[0], pair[1]); valid = valid && !pair[1]; });
            if (!valid) { form.dialog.querySelector("[aria-invalid='true']").focus(); return; }
            try {
                DemoData.saveProducto({ id: product ? product.id : DemoData.createId("prod-demo"), categoria_id: category.value, nombre: name.value.trim(), descripcion: formElement.elements.descripcion.value.trim(), precio_base: numericPrice, estado: formElement.elements.estado.value });
                form.close(); render(); AppUI.notify("Producto guardado en los datos de demostración.");
            } catch (error) { AppUI.notify(error.message, true); }
        });
    }

    document.getElementById("newRecord").addEventListener("click", function (event) { openEditor(null, event.currentTarget); });
    search.addEventListener("input", render);
    categoryFilter.addEventListener("change", render);
    stateFilter.addEventListener("change", render);
    table.addEventListener("click", function (event) {
        const button = event.target.closest("button[data-action]"); if (!button) return;
        const product = DemoData.listProductos().find(function (item) { return item.id === button.dataset.id; }); if (!product) return;
        if (button.dataset.action === "edit") openEditor(product, button);
        else {
            try { DemoData.saveProducto(Object.assign({}, product, { estado: product.estado === "ACTIVO" ? "INACTIVO" : "ACTIVO" })); render(); AppUI.notify("Estado del producto actualizado en la demostración."); }
            catch (error) { AppUI.notify(error.message, true); }
        }
    });
    render();
}());
