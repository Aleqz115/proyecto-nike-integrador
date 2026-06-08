document.addEventListener("DOMContentLoaded", () => {
    const rol = sessionStorage.getItem("user_role");
    const nombre = sessionStorage.getItem("user_nombre");

    if (rol !== "administrador") {
        window.location.href = "login.html";
        return;
    }

    document.getElementById("user-display-role").textContent = nombre || "Administrador";

    document.getElementById("btn-cerrar-sesion").addEventListener("click", () => {
        sessionStorage.clear();
        window.location.href = "login.html";
    });

    cargarLeads();
    inicializarGrafico();
});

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
