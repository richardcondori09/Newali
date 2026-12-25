const QueueView = {
    render(container) {
        const colaList = AppState.miLista
            .filter(a => a.estado === CONFIG.ESTADOS.EN_COLA)
            .sort((a, b) => (a.colaOrden || 0) - (b.colaOrden || 0));

        let html = `
            <div class="queue-header mb-4">
                <h2 class="text-white fw-bold"><i class="bi bi-bookmark-fill text-orange"></i> En Cola</h2>
                <p class="text-secondary mb-0">Tu lista selecta para ver este mes</p>
            </div>
        `;

        if (colaList.length === 0) {
            html += `<div class="text-center text-secondary w-100 py-5">
                <h3>📋 No tienes animes en cola</h3>
                <p class="mt-2">Marca animes desde tu lista principal para agregarlos aquí</p>
            </div>`;
        } else {
            html += `<div class="grid-container">`;
            colaList.forEach((anime) => {
                const idx = AppState.miLista.findIndex(item => item.id === anime.id);
                html += AnimeCard.renderGrid(anime, idx);
            });
            html += '</div>';
        }

        container.innerHTML = html;
    }
};
