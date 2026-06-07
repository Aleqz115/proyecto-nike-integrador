const API_URL = "http://127.0.0.1:8000";

document.addEventListener("DOMContentLoaded", () => {
    const btnLogin = document.getElementById("btn-login");
    btnLogin.addEventListener("click", procesarLogin);
});

async function procesarLogin() {
    const rolSeleccionado = document.getElementById("role-select").value;
    
    try {
        const response = await fetch(`${API_URL}/api/usuarios/login?rol=${rolSeleccionado}`, {
            method: "POST"
        });
        const data = await response.json();

        if (response.ok && data.acceso_concedido) {
            sessionStorage.setItem("user_role", data.rol);
            
            document.getElementById("auth-section").classList.add("form__feedback--hidden");
            document.getElementById("dashboard-section").classList.remove("dashboard--hidden");
            document.getElementById("user-display-role").textContent = data.rol.toUpperCase();

            inicializarGrafico();
        } else {
            alert("Acceso denegado: " + data.detalle);
        }
    } catch (error) {
        alert("Error de conexión al autenticar.");
    }
}

async function inicializarGrafico() {
    try {
        const response = await fetch(`${API_URL}/api/admin/metricas-leads`);
        const datosMetricas = await response.json();

        const ctx = document.getElementById('leadsChart').getContext('2d');
        
        new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['Nuevos', 'En Seguimiento', 'Atendidos'],
                datasets: [{
                    label: 'Cantidad de Leads por Estado',
                    data: [datosMetricas.nuevos, datosMetricas.seguimiento, datosMetricas.atendidos],
                    backgroundColor: ['#ff6600', '#111111', '#ccc'],
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                scales: {
                    y: { beginAtZero: true }
                }
            }
        });
    } catch (error) {
        console.error("Error al construir gráfico:", error);
    }
}