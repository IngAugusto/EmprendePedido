/* Utilidades de interfaz compartidas por las pantallas de catálogo. */
(function () {
    "use strict";

    function escapeHtml(value) {
        return String(value == null ? "" : value).replace(/[&<>"']/g, function (char) {
            return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
        });
    }

    function notify(message, isError) {
        const region = document.getElementById("noticeRegion");
        if (!region) return;
        region.innerHTML = '<p class="notice' + (isError ? " notice-error" : "") + '" role="status">' + escapeHtml(message) + "</p>";
    }

    function openForm(config) {
        const backdrop = document.createElement("div");
        backdrop.className = "dialog-backdrop";
        backdrop.innerHTML = '<section class="form-dialog" role="dialog" aria-modal="true" aria-labelledby="dialogTitle"><h2 id="dialogTitle">' + escapeHtml(config.title) + "</h2>" + config.content + "</section>";
        document.body.appendChild(backdrop);
        const dialog = backdrop.querySelector(".form-dialog");
        const first = dialog.querySelector("input, select, textarea, button");
        if (first) first.focus();

        function close() {
            document.removeEventListener("keydown", onKeydown);
            backdrop.remove();
            if (config.returnFocus && document.contains(config.returnFocus)) config.returnFocus.focus();
        }
        function onKeydown(event) {
            if (event.key === "Escape") close();
            if (event.key === "Tab") {
                const focusable = Array.from(dialog.querySelectorAll("button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled])"));
                if (!focusable.length) return;
                const firstElement = focusable[0];
                const lastElement = focusable[focusable.length - 1];
                if (event.shiftKey && document.activeElement === firstElement) { event.preventDefault(); lastElement.focus(); }
                else if (!event.shiftKey && document.activeElement === lastElement) { event.preventDefault(); firstElement.focus(); }
            }
        }
        document.addEventListener("keydown", onKeydown);
        backdrop.addEventListener("click", function (event) { if (event.target === backdrop) close(); });
        return { dialog: dialog, close: close };
    }

    function fieldError(input, message) {
        input.classList.toggle("field-invalid", Boolean(message));
        input.setAttribute("aria-invalid", message ? "true" : "false");
        let error = input.parentElement.querySelector(".field-error");
        if (!error) {
            error = document.createElement("span");
            error.className = "field-error";
            error.id = input.id + "Error";
            input.parentElement.appendChild(error);
        }
        error.textContent = message || "";
        if (message) input.setAttribute("aria-describedby", error.id);
        else input.removeAttribute("aria-describedby");
    }

    window.AppUI = { escapeHtml: escapeHtml, notify: notify, openForm: openForm, fieldError: fieldError };
}());
