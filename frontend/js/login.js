const API_URL = "http://127.0.0.1:8000";

document.addEventListener("DOMContentLoaded", () => {
    if (sessionStorage.getItem("user_role") === "administrador") {
        window.location.href = "admin.html";
        return;
    }

    document.getElementById("form-login").addEventListener("submit", async (e) => {
        e.preventDefault();
        await procesarLogin();
    });
});

async function procesarLogin() {
    const emailInput = document.getElementById("login-email");
    const passwordInput = document.getElementById("login-password");
    const errorEmail = document.getElementById("error-email");
    const errorPassword = document.getElementById("error-password");
    const errorGeneral = document.getElementById("error-general");
    const submitBtn = document.getElementById("btn-submit-login");

    errorEmail.textContent = "";
    errorPassword.textContent = "";
    errorGeneral.textContent = "";
    emailInput.classList.remove("form__input--error");
    passwordInput.classList.remove("form__input--error");

    const email = emailInput.value.trim();
    const password = passwordInput.value;
    let valido = true;

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        emailInput.classList.add("form__input--error");
        errorEmail.textContent = "Ingresá un email válido.";
        valido = false;
    }

    if (!password || password.length < 6) {
        passwordInput.classList.add("form__input--error");
        errorPassword.textContent = "La contraseña debe tener al menos 6 caracteres.";
        valido = false;
    }

    if (!valido) return;

    submitBtn.textContent = "Verificando...";
    submitBtn.disabled = true;

    try {
        const response = await fetch(`${API_URL}/api/usuarios/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (response.ok && data.acceso_concedido) {
            sessionStorage.setItem("user_role", data.rol);
            sessionStorage.setItem("user_nombre", data.nombre);
            window.location.href = "admin.html";
        } else {
            errorGeneral.textContent = data.detail || "Credenciales incorrectas.";
        }
    } catch {
        errorGeneral.textContent = "Error de conexión con el servidor.";
    } finally {
        submitBtn.textContent = "Ingresar";
        submitBtn.disabled = false;
    }
}
