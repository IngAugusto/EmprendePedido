// =====================================
// EMPRENDEPEDIDO - FUNCIONES PRINCIPALES
// =====================================

// Seleccionar el formulario
const loginForm = document.getElementById("loginForm");

// Escuchar el envío del formulario
loginForm.addEventListener("submit", function (event) {

    // Evitar que la página se recargue
    event.preventDefault();

    // Obtener los datos ingresados
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    // Validar los campos
    if (email === "" || password === "") {
        alert("Por favor, complete todos los campos.");
        return;
    }

    // Informar que falta implementar la autenticación
    alert("Formulario validado correctamente. La autenticación estará disponible cuando conectemos el backend.");

});