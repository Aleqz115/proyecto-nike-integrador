const API_URL = "http://127.0.0.1:8000";
let carrito = [];
let productosData = [];

const PRODUCTOS_STATIC = [
    { id: 1, nombre: "Nike Pegasus 40", marca: "Nike", descripcion: "Zapatilla de running para entrenamientos diarios con amortiguación React foam.", precio: 85000, stock: 10, imagen_url: "https://nikearprod.vtexassets.com/arquivos/ids/1236897-1000-1000?v=638687578000370000&width=1000&height=1000&aspect=true", categoria: "running" },
    { id: 2, nombre: "Nike Air Zoom Structure 25", marca: "Nike", descripcion: "Soporte y estabilidad para corredores de pisada pronadora en largas distancias.", precio: 92000, stock: 7, imagen_url: "https://nikearprod.vtexassets.com/arquivos/ids/1173206-1000-1000?v=638654766435270000&width=1000&height=1000&aspect=true", categoria: "running" },
    { id: 3, nombre: "Nike React Infinity Run 4", marca: "Nike", descripcion: "Diseñado para reducir lesiones con máximo retorno de energía en cada paso.", precio: 99000, stock: 4, imagen_url: "https://nikearprod.vtexassets.com/arquivos/ids/1373005-1000-1000?v=638747909639030000&width=1000&height=1000&aspect=true", categoria: "running" },
    { id: 4, nombre: "Nike Air Max 270", marca: "Nike", descripcion: "Máxima comodidad con la unidad Air más grande de Nike para el uso diario.", precio: 95000, stock: 5, imagen_url: "https://www.buzzsneakers.rs/files/thumbs/files/images/slike-proizvoda/media/IB4/IB4417-100/images/thumbs_350/IB4417-100_350_350px.jpg", categoria: "urbano" },
    { id: 5, nombre: "Nike Air Force 1 '07", marca: "Nike", descripcion: "El clásico urbano que nunca pasa de moda. Cuero premium, suela icónica.", precio: 88000, stock: 8, imagen_url: "https://www.nike.com.pe/dw/image/v2/BJKZ_PRD/on/demandware.static/-/Sites-catalog-equinox/default/dw3e19e0da/images/hi-res/198485261174_1_20250506-mrtPeru.jpg?sw=500&sh=500", categoria: "urbano" },
    { id: 6, nombre: "Nike Cortez", marca: "Nike", descripcion: "Icónico diseño retro con suela de goma para el look urbano contemporáneo.", precio: 75000, stock: 6, imagen_url: "https://nikeclprod.vtexassets.com/arquivos/ids/838819/FQ8108_110_A_PREM.jpg?v=638327450615600000", categoria: "urbano" },
    { id: 7, nombre: "Nike Air Jordan 1 Retro High", marca: "Nike", descripcion: "El icónico Jordan para dominar dentro y fuera de la cancha.", precio: 120000, stock: 3, imagen_url: "https://static.nike.com/a/images/t_prod_ss/w_960,c_limit,f_auto/7e662b16-9f5f-4e45-ac50-7adda2d24d22/air-jordan-1-retro-high-og-light-smoke-grey-dz5485-051-release-date.jpg", categoria: "basketball" },
    { id: 8, nombre: "Nike LeBron 21", marca: "Nike", descripcion: "Máxima potencia y tracción para el jugador más explosivo de la cancha.", precio: 135000, stock: 2, imagen_url: "https://image-cdn.hypb.st/https://hypebeast.com/image/2023/09/nike-lebron-21-akoya-fv2345-001-release-date-0.jpg?fit=max&cbr=1&q=90&w=750&h=500", categoria: "basketball" },
    { id: 9, nombre: "Nike KD 16", marca: "Nike", descripcion: "Velocidad y precisión engineering para el tirador de élite de alto nivel.", precio: 118000, stock: 4, imagen_url: "https://tse2.mm.bing.net/th/id/OIP.OXpqQKoHixlJAEoT24zhoQHaHa?cb=thfvnextfalcon2&rs=1&pid=ImgDetMain&o=7&rm=3", categoria: "basketball" },
];

document.addEventListener("DOMContentLoaded", () => {
    initCookies();
    initCarrusel();
    initCarritoUI();
    if (document.getElementById("catalog-grid") && !document.body.dataset.categoria) {
        cargarCatalogo();
    }
});

function initCookies() {
    const banner = document.getElementById("cookie-banner");
    const btnAccept = document.getElementById("btn-accept-cookies");
    const btnReject = document.getElementById("btn-reject-cookies");
    if (!banner) return;

    if (!localStorage.getItem("cookie_consent")) {
        banner.classList.remove("cookie-banner--hidden");
    }

    btnAccept.addEventListener("click", () => {
        localStorage.setItem("cookie_consent", "accepted");
        banner.classList.add("cookie-banner--hidden");
    });

    btnReject.addEventListener("click", () => {
        localStorage.setItem("cookie_consent", "rejected");
        banner.classList.add("cookie-banner--hidden");
    });
}

function initCarrusel() {
    const track = document.getElementById("carousel-track");
    const btnLeft = document.getElementById("btn-left");
    const btnRight = document.getElementById("btn-right");
    if (!track || !btnLeft || !btnRight) return;

    let index = 0;
    const total = 3;

    btnRight.addEventListener("click", () => {
        index = (index + 1) % total;
        track.style.transform = `translateX(-${(index * 100) / total}%)`;
    });

    btnLeft.addEventListener("click", () => {
        index = (index - 1 + total) % total;
        track.style.transform = `translateX(-${(index * 100) / total}%)`;
    });

    setInterval(() => {
        index = (index + 1) % total;
        track.style.transform = `translateX(-${(index * 100) / total}%)`;
    }, 5000);
}

function initCarritoUI() {
    const cartToggle = document.getElementById("cart-toggle");
    const cartClose = document.getElementById("cart-close");
    const sidebar = document.getElementById("sidebar-cart");
    const btnCheckout = document.getElementById("btn-checkout");

    if (cartToggle && sidebar && cartClose) {
        cartToggle.addEventListener("click", () => sidebar.classList.remove("sidebar-cart--hidden"));
        cartClose.addEventListener("click", () => sidebar.classList.add("sidebar-cart--hidden"));
    }

    if (btnCheckout) {
        btnCheckout.addEventListener("click", procesarCompra);
    }
}

async function cargarCatalogo() {
    try {
        const response = await fetch(`${API_URL}/api/productos`);
        if (!response.ok) throw new Error();
        productosData = await response.json();
    } catch {
        productosData = PRODUCTOS_STATIC;
    }
    renderizarCatalogo();
}

function renderizarCatalogo() {
    const grid = document.getElementById("catalog-grid");
    if (!grid) return;
    grid.innerHTML = "";

    productosData.forEach(prod => {
        const card = document.createElement("article");
        card.classList.add("card");

        const tieneStock = prod.stock > 0;
        const stockTexto = tieneStock ? `Stock: ${prod.stock} u.` : "Agotado";
        const claseStock = prod.stock <= 2 ? "card__stock card__stock--low" : "card__stock";

        const btn = document.createElement("button");
        btn.className = "card__button";
        btn.textContent = tieneStock ? "Agregar al Carrito" : "Sin Stock";
        btn.disabled = !tieneStock;
        if (tieneStock) {
            btn.addEventListener("click", () => agregarAlCarrito(prod.id));
        }

        card.innerHTML = `
            <img src="${prod.imagen_url}" alt="${prod.nombre}" class="card__image">
            <div class="card__content">
                <h4 class="card__title">${prod.nombre}</h4>
                <p class="card__description">${prod.descripcion || prod.marca}</p>
                <div class="card__meta">
                    <p class="card__price">$${Number(prod.precio).toLocaleString()}</p>
                    <p class="${claseStock}">${stockTexto}</p>
                </div>
            </div>
        `;
        card.querySelector(".card__content").appendChild(btn);
        grid.appendChild(card);
    });
}

function agregarAlCarrito(id) {
    const prod = productosData.find(p => p.id === id);
    if (!prod) return;

    const itemEnCarrito = carrito.find(item => item.id === id);
    if (itemEnCarrito) {
        if (itemEnCarrito.cantidad < prod.stock) {
            itemEnCarrito.cantidad++;
        } else {
            alert("No puedes agregar más unidades de las disponibles en stock.");
        }
    } else {
        carrito.push({ id: prod.id, nombre: prod.nombre, precio: prod.precio, cantidad: 1 });
    }
    actualizarCarritoUI();
}

function cambiarCantidad(id, cambio) {
    const item = carrito.find(i => i.id === id);
    const prod = productosData.find(p => p.id === id);
    if (!item || !prod) return;

    item.cantidad += cambio;
    if (item.cantidad > prod.stock) {
        item.cantidad = prod.stock;
        alert("Máximo stock alcanzado.");
    }
    if (item.cantidad <= 0) {
        carrito = carrito.filter(i => i.id !== id);
    }
    actualizarCarritoUI();
}

function actualizarCarritoUI() {
    const container = document.getElementById("cart-items");
    const totalSpan = document.getElementById("cart-total");
    const countSpan = document.getElementById("cart-count");
    if (!container) return;

    let total = 0;
    let cantidadTotal = 0;

    if (carrito.length === 0) {
        container.innerHTML = '<p class="sidebar-cart__empty">El carrito está vacío.</p>';
    } else {
        container.innerHTML = "";
        carrito.forEach(item => {
            total += item.precio * item.cantidad;
            cantidadTotal += item.cantidad;

            const div = document.createElement("div");
            div.classList.add("cart-item");

            const btnMenos = document.createElement("button");
            btnMenos.className = "cart-item__btn";
            btnMenos.textContent = "-";
            btnMenos.addEventListener("click", () => cambiarCantidad(item.id, -1));

            const btnMas = document.createElement("button");
            btnMas.className = "cart-item__btn";
            btnMas.textContent = "+";
            btnMas.addEventListener("click", () => cambiarCantidad(item.id, 1));

            div.innerHTML = `
                <div class="cart-item__details">
                    <h4>${item.nombre}</h4>
                    <span class="cart-item__price">$${(item.precio * item.cantidad).toLocaleString()}</span>
                </div>
                <div class="cart-item__actions">
                    <span class="cart-item__qty">${item.cantidad}</span>
                </div>
            `;
            const actions = div.querySelector(".cart-item__actions");
            actions.prepend(btnMenos);
            actions.appendChild(btnMas);
            container.appendChild(div);
        });
    }

    totalSpan.textContent = total.toLocaleString();
    countSpan.textContent = cantidadTotal;
}

async function procesarCompra() {
    const feedback = document.getElementById("checkout-feedback");
    if (carrito.length === 0) {
        feedback.textContent = "El carrito está vacío.";
        return;
    }

    try {
        feedback.textContent = "";
        const response = await fetch(`${API_URL}/api/carrito/checkout`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(carrito)
        });

        const resData = await response.json();

        if (response.ok) {
            alert("¡Compra confirmada! El stock se ha actualizado.");
            carrito = [];
            actualizarCarritoUI();
            document.getElementById("sidebar-cart").classList.add("sidebar-cart--hidden");
            cargarCatalogo();
        } else {
            feedback.textContent = resData.detail || "Error al procesar la transacción.";
        }
    } catch (error) {
        feedback.textContent = "Error de conexión con el backend.";
    }
}
