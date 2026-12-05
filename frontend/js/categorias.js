(function () {
    "use strict";
    const table = document.getElementById("recordsTable");
    const search = document.getElementById("searchRecords");
    const escape = AppUI.escapeHtml;

    function render() {
        const query = search.value.trim().toLocaleLowerCase("es");
        const products = DemoData.listProductos();
        const rows = DemoData.listCategorias().filter(function (category) { return (category.nombre + " " + category.descripcion).toLocaleLowerCase("es").includes(query); });
        table.innerHTML = rows.length ? rows.map(function (category) {
            const count = products.filter(function (product) { return product.categoria_id === category.id; }).length;
            return '<tr><td>' + escape(category.nombre) + '</td><td>' + escape(category.descripcion || "—") + '</td><td>' + count + '</td><td><button class="btn-link" data-action="edit" data-id="' + escape(category.id) + '">Editar</button><button class="btn-link" data-action="delete" data-id="' + escape(category.id) + '">Eliminar</button></td></tr>';
        }).join("") : '<tr><td colspan="4"><p class="empty-state">' + (query ? "No hay categorías que coincidan con la búsqueda." : "Todavía no hay categorías registradas.") + "</p></td></tr>";
    }

    function openEditor(category, returnFocus) {
        const name = category ? category.nombre : "";
        const description = category ? category.descripcion : "";
        const form = AppUI.openForm({ title: category ? "Editar categoría" : "Nueva categoría", returnFocus: returnFocus, content:
            '<form id="recordForm" novalidate><div class="form-group"><label for="nombre">Nombre <span aria-hidden="true">*</span></label><input id="nombre" name="nombre" maxlength="50" required value="' + escape(name) + '"></div>' +
            '<div class="form-group"><label for="descripcion">Descripción</label><textarea id="descripcion" name="descripcion" maxlength="255">' + escape(description) + '</textarea></div>' +
            '<div class="form-actions"><button type="button" class="btn-secondary" data-cancel>Cancelar</button><button type="submit" class="btn-primary">Guardar</button></div></form>' });
        const formElement = form.dialog.querySelector("form");
        form.dialog.querySelector("[data-cancel]").addEventListener("click", form.close);
        formElement.addEventListener("submit", function (event) {
            event.preventDefault();
            const input = formElement.elements.nombre;
            const normalized = input.value.trim().replace(/\s+/g, " ");
            let message = normalized ? "" : "El nombre es obligatorio.";
            if (!message && DemoData.listCategorias().some(function (item) { return item.nombre.trim().toLocaleLowerCase("es") === normalized.toLocaleLowerCase("es") && item.id !== (category && category.id); })) message = "Ya existe una categoría con ese nombre.";
            AppUI.fieldError(input, message);
            if (message) { input.focus(); return; }
            try {
                DemoData.saveCategoria({ id: category ? category.id : DemoData.createId("cat-demo"), nombre: normalized, descripcion: formElement.elements.descripcion.value.trim() });
                form.close(); render(); AppUI.notify("Categoría guardada en los datos de demostración.");
            } catch (error) { AppUI.notify(error.message, true); }
        });
    }

    document.getElementById("newRecord").addEventListener("click", function (event) { openEditor(null, event.currentTarget); });
    search.addEventListener("input", render);
    table.addEventListener("click", function (event) {
        const button = event.target.closest("button[data-action]"); if (!button) return;
        const category = DemoData.listCategorias().find(function (item) { return item.id === button.dataset.id; }); if (!category) return;
        if (button.dataset.action === "edit") openEditor(category, button);
        else if (window.confirm("¿Eliminar esta categoría de los datos locales de demostración?")) {
            try { DemoData.removeCategoria(category.id); render(); AppUI.notify("Categoría eliminada de la demostración."); }
            catch (error) { AppUI.notify(error.message, true); }
        }
    });
    render();
}());
