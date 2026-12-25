const AiringView = {
    cargando: false,
    paginaActual: 1,
    totalPaginas: 1,

    async render(container) {
        let html = `
            <div class="airing-header mb-4">
                <h2 class="text-white fw-bold"><i class="bi bi-broadcast text-orange"></i> Animes en Emisión - Temporada Actual</h2>
            </div>
        `;

        if (this.cargando) {
            html += `<div class="text-center py-5"><div class="spinner-border text-orange" role="status"></div><p class="text-secondary mt-3">Cargando temporada...</p></div>`;
            container.innerHTML = html;
            return;
        }

        if (AppState.temporadaActual.length === 0) {
            this.cargando = true;
            container.innerHTML = html;
            try {
                const { animes, pagination } = await API.obtenerTemporadaActual(this.paginaActual);
                AppState.temporadaActual = this.filtrarRepetidos(animes);
                this.totalPaginas = pagination.last_visible_page;
            } catch (e) {
                container.innerHTML = html + `<div class="text-center py-5 text-secondary"><h3>Error al cargar la temporada. Intenta de nuevo.</h3></div>`;
                this.cargando = false;
                return;
            }
            this.cargando = false;
        }

        html += `<div class="grid-container grid-emision">`;
        AppState.temporadaActual.forEach(anime => {
            html += AnimeCard.renderEmision(anime);
        });
        html += '</div>';

        if (this.totalPaginas > 1) {
            html += `<div class="season-pagination d-flex justify-content-center gap-2 mt-4 mb-5">`;
            for (let i = 1; i <= Math.min(this.totalPaginas, 5); i++) {
                const active = i === this.paginaActual ? 'active' : '';
                html += `<button class="btn btn-dark-custom ${active}" onclick="AiringView.cargarPagina(${i})">${i}</button>`;
            }
            html += `</div>`;
        }

        container.innerHTML = html;
    },

    filtrarRepetidos(animes) {
        const vistos = new Set();
        return animes.filter(anime => {
            if (vistos.has(anime.mal_id)) {
                return false;
            }
            vistos.add(anime.mal_id);
            return true;
        });
    },

    async cargarPagina(page) {
        this.paginaActual = page;
        AppState.temporadaActual = [];
        await this.render(document.getElementById('mainContent'));
        window.scrollTo({ top: 0, behavior: 'smooth' });
    },

    async cambiarEstadoEmision(malId, estadoActual) {
        const animeAPI = AppState.temporadaActual.find(a => a.mal_id === malId);
        if (!animeAPI) return;

        const nuevoEstado = estadoActual === CONFIG.ESTADOS.VIENDO
            ? CONFIG.ESTADOS.PENDIENTE
            : CONFIG.ESTADOS.VIENDO;

        const extras = Storage.cargarExtras(malId);
        extras.estado = nuevoEstado;
        Storage.guardarExtras(malId, extras);

        const yaEnLista = AppState.miLista.some(a => a.id === malId);
        if (!yaEnLista) {
            const item = {
                id: malId,
                titulo: animeAPI.title,
                alt: '',
                imagen: animeAPI.images.jpg.large_image_url || animeAPI.images.jpg.image_url,
                estado: nuevoEstado,
                visto: false,
                crunchy: false,
                rating: null,
                tipo: CONFIG.TIPOS.ANIME,
                statusAPI: animeAPI.status || null,
                fechaAgregado: Date.now()
            };
            AppState.miLista.push(item);
            Storage.guardarLista();
            mostrarNotificacion(`"${animeAPI.title}" agregado a tu lista`, 'success');
        } else {
            const idx = AppState.miLista.findIndex(a => a.id === malId);
            AppState.miLista[idx].estado = nuevoEstado;
            AppState.miLista[idx].visto = false;
            Storage.guardarLista();
            mostrarNotificacion(`Estado actualizado`, 'success');
        }

        this.render(document.getElementById('mainContent'));
    }
};
