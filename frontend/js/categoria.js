document.addEventListener("DOMContentLoaded", () => {
    const categoria = document.body.dataset.categoria;
    if (categoria) {
        cargarCatalogoPorCategoria(categoria);
    }
});

async function cargarCatalogoPorCategoria(categoria) {
    const grid = document.getElementById("catalog-grid");
    try {
        const response = await fetch(`${API_URL}/api/productos?categoria=${categoria}`);
        if (!response.ok) throw new Error();
        productosData = await response.json();
    } catch {
        productosData = PRODUCTOS_STATIC.filter(p => p.categoria === categoria);
    }

    if (productosData.length === 0) {
        grid.innerHTML = `<p class="catalog__loading">No hay productos en esta categoría por el momento.</p>`;
        return;
    }
    renderizarCatalogo();
}
