const AiringView = {
    cargando: false,
    tab: 'emision',
    cachePorTab: {},

    renderHeader(total) {
        const titulo = this.tab === 'proximamente' ? 'Próximamente' : 'En emisión';
        const countPill = (total !== null && total !== undefined)
            ? `<span class="airing-count">${total} títulos</span>` : '';
        const activeEmision = this.tab === 'emision' ? 'active' : '';
        const activeProximo = this.tab === 'proximamente' ? 'active' : '';

        return `
            <div class="airing-header mb-4">
                <div class="airing-eyebrow">TEMPORADA</div>
                <div class="d-flex align-items-center gap-3 flex-wrap">
                    <h1 class="airing-titulo text-white fw-bold mb-0">${titulo}</h1>
                    ${countPill}
                </div>
                <p class="airing-sub mb-0 mt-1">Animes de la temporada consultados desde AniList.</p>
                <div class="d-flex align-items-center gap-2 flex-wrap mt-3">
                    <button class="btn-tab-temporada ${activeEmision}" onclick="AiringView.cambiarTab('emision')">En Emisión</button>
                    <button class="btn-tab-temporada ${activeProximo}" onclick="AiringView.cambiarTab('proximamente')">Próximamente</button>
                    <button class="btn btn-dark-custom btn-refresh ms-auto" onclick="AiringView.refrescar()" title="Volver a consultar AniList" ${this.cargando ? 'disabled' : ''}>
                        <i class="bi bi-arrow-clockwise"></i> Actualizar
                    </button>
                </div>
            </div>
        `;
    },

    async render(container) {
        const cacheada = this.cachePorTab[this.tab];

        if (this.cargando) {
            container.innerHTML = this.renderHeader(cacheada?.length ?? null) +
                `<div class="text-center py-5"><div class="spinner-border text-orange" role="status"></div><p class="text-secondary mt-3">Consultando AniList...</p></div>`;
            return;
        }

        if (!cacheada) {
            this.cargando = true;
            container.innerHTML = this.renderHeader(null) +
                `<div class="text-center py-5"><div class="spinner-border text-orange" role="status"></div><p class="text-secondary mt-3">Consultando AniList...</p></div>`;
            try {
                this.cachePorTab[this.tab] = await API.obtenerTemporadaAnilist(this.tab);
                AppState.temporadaActual = this.cachePorTab[this.tab];
            } catch (e) {
                this.cargando = false;
                container.innerHTML = this.renderHeader(null) +
                    `<div class="text-center py-5 text-secondary"><h3>Error al cargar la temporada. Intenta de nuevo.</h3>
                    <button class="btn btn-dark-custom mt-2" onclick="AiringView.refrescar()"><i class="bi bi-arrow-clockwise"></i> Reintentar</button></div>`;
                return;
            }
            this.cargando = false;
        }

        const lista = this.cachePorTab[this.tab];
        AppState.temporadaActual = lista;

        const start = (AppState.paginaActual - 1) * CONFIG.ITEMS_EMISION;
        const listaPaginada = lista.slice(start, start + CONFIG.ITEMS_EMISION);

        let html = this.renderHeader(lista.length);

        if (listaPaginada.length === 0) {
            html += `<div class="text-center text-secondary w-100 py-5"><h3>👻 Nada por aquí...</h3></div>`;
        } else {
            html += `<div class="grid-container grid-emision">`;
            listaPaginada.forEach(anime => {
                html += AnimeCard.renderEmision(anime);
            });
            html += '</div>';
        }

        html += Pagination.render(lista.length, CONFIG.ITEMS_EMISION);
        container.innerHTML = html;
    },

    cambiarTab(tab) {
        if (this.tab === tab) return;
        this.tab = tab;
        AppState.paginaActual = 1;
        Router.renderVista();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    },

    async refrescar() {
        if (this.cargando) return;
        delete this.cachePorTab[this.tab];
        AppState.temporadaActual = [];
        AppState.paginaActual = 1;
        await this.render(document.getElementById('mainContent'));
        if (this.cachePorTab[this.tab]) {
            mostrarNotificacion('Temporada actualizada desde AniList', 'success');
        }
    },

    agregarALista(malId) {
        const animeAPI = AppState.temporadaActual.find(a => a.mal_id === malId);
        if (!animeAPI) return;

        if (AppState.miLista.some(a => a.id === malId)) {
            mostrarNotificacion(`"${animeAPI.title}" ya está en tu lista`, 'error');
            return;
        }

        AppState.miLista.push({
            id: malId,
            titulo: animeAPI.title,
            alt: '',
            imagen: animeAPI.images.jpg.large_image_url || animeAPI.images.jpg.image_url,
            estado: CONFIG.ESTADOS.PENDIENTE,
            visto: false,
            rating: null,
            tipo: obtenerTipoAnime(animeAPI),
            anio: animeAPI.year || null,
            episodios: animeAPI.episodes || null,
            statusAPI: animeAPI.status || CONFIG.STATUS_API.FINALIZADO,
            fechaAgregado: Date.now()
        });
        Storage.guardarLista();
        mostrarNotificacion(`"${animeAPI.title}" agregado a tu lista`, 'success');
        this.render(document.getElementById('mainContent'));
    }
};
