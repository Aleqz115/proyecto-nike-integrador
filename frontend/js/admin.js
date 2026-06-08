document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("btn-login").addEventListener("click", procesarLogin);
});

async function procesarLogin() {
    const email = document.getElementById("input-email").value.trim();
    const password = document.getElementById("input-password").value;
    const errorMsg = document.getElementById("error-login");

    errorMsg.textContent = "";

    if (!email || !password) {
        errorMsg.textContent = "Completá todos los campos.";
        return;
    }

    try {
        const response = await fetch("http://127.0.0.1:8000/api/usuarios/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (response.ok && data.acceso_concedido) {
            sessionStorage.setItem("user_role", data.rol);
            sessionStorage.setItem("user_nombre", data.nombre);

            document.getElementById("auth-section").classList.add("form__feedback--hidden");
            document.getElementById("dashboard-section").classList.remove("dashboard--hidden");
            document.getElementById("user-display-role").textContent = data.nombre;

            cargarLeads();
            inicializarGrafico();
        } else {
            errorMsg.textContent = data.detail || "Acceso denegado.";
        }
    } catch (error) {
        document.getElementById("error-login").textContent = "Error de conexión con el servidor.";
    }
}

async function cargarLeads() {
    try {
        const response = await fetch("http://127.0.0.1:8000/api/admin/leads");
        if (!response.ok) return;
        const leads = await response.json();

        const tbody = document.getElementById("leads-tbody");
        tbody.innerHTML = "";
        leads.forEach(lead => {
            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td>${lead.nombre}</td>
                <td>${lead.correo}</td>
                <td>${lead.telefono || "-"}</td>
                <td>${lead.mensaje}</td>
                <td><span class="badge">${lead.estado}</span></td>
            `;
            tbody.appendChild(tr);
        });
    } catch (e) {
        console.error("Error cargando leads:", e);
    }
}

async function inicializarGrafico() {
    try {
        const response = await fetch("http://127.0.0.1:8000/api/admin/metricas-leads");
        const datos = await response.json();

        const ctx = document.getElementById("leadsChart").getContext("2d");
        new Chart(ctx, {
            type: "bar",
            data: {
                labels: ["Nuevos", "En Seguimiento", "Atendidos"],
                datasets: [{
                    label: "Leads por Estado",
                    data: [datos["nuevo"], datos["en seguimiento"], datos["atendido"]],
                    backgroundColor: ["#ff6600", "#111111", "#ccc"],
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
            }
        });
    } catch (error) {
        console.error("Error al construir gráfico:", error);
    }
}
