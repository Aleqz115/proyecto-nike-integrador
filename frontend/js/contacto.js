const API_URL = "http://127.0.0.1:8000";

document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("contact-form");
    form.addEventListener("submit", manejarEnvioFormulario);
});

async function manejarEnvioFormulario(e) {
    e.preventDefault();

    const nombre = document.getElementById("nombre");
    const correo = document.getElementById("correo");
    const telefono = document.getElementById("telefono").value;
    const mensaje = document.getElementById("mensaje");
    const feedback = document.getElementById("form-feedback");

    document.querySelectorAll(".form__error-msg").forEach(el => el.textContent = "");
    nombre.classList.remove("form__input--error");
    correo.classList.remove("form__input--error");

    let esValido = true;

    if (nombre.value.trim().length < 3) {
        document.getElementById("error-nombre").textContent = "El nombre debe tener al menos 3 caracteres.";
        nombre.classList.add("form__input--error");
        esValido = false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(correo.value)) {
        document.getElementById("error-correo").textContent = "Ingresa un correo electrónico válido.";
        correo.classList.add("form__input--error");
        esValido = false;
    }

    if (!esValido) return;

    const datosLead = {
        nombre: nombre.value,
        correo: correo.value,
        telefono: telefono ? telefono : null,
        mensaje: mensaje.value
    };

    try {
        feedback.classList.remove("form__feedback--hidden", "form__feedback--success", "form__error-msg");
        feedback.textContent = "Procesando solicitud...";

        const response = await fetch(`${API_URL}/api/contacto`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(datosLead)
        });

        if (response.ok) {
            feedback.classList.add("form__feedback--success");
            feedback.textContent = "¡Solicitud registrada con éxito! Un especialista de Nike te contactará.";
            document.getElementById("contact-form").reset();
        } else {
            throw new Error("Error en servidor backend");
        }
    } catch (error) {
        feedback.className = "form__error-msg";
        feedback.textContent = "Error de red. No se pudo enviar el lead al servidor.";
    }
}