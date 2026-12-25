const AnimeCard = {
    renderGrid(anime, idx) {
        const estadoClass = this.getEstadoClass(anime.estado);
        const estadoText = this.getEstadoText(anime.estado);
        const estadoIcon = this.getEstadoIcon(anime.estado);
        const crunchyClass = anime.crunchy ? 'active-crunchy' : '';
        const crunchyText = anime.crunchy ? 'CRUNCHY' : 'NO DISP.';
        const aliasVal = anime.alt || '';
        const statusTag = obtenerStatusTag(anime.statusAPI);
        const tipoActivo = anime.tipo;
        const colaClass = anime.estado === CONFIG.ESTADOS.EN_COLA ? 'active-cola' : '';

        return `
            <div class="anime-card">
                <img src="${anime.imagen}" class="anime-poster" alt="poster" loading="lazy">
                <div class="card-content">
                    <div>
                        <div class="anime-title" title="${anime.titulo}">${anime.titulo}</div>
                        <input type="text" class="alt-input" value="${aliasVal}" 
                               placeholder="Alias..." 
                               onblur="ListView.guardarAlt(${idx}, this.value)">
                        <div class="tags-row">
                            ${statusTag ? `<span class="tag ${statusTag.class}"><i class="bi ${statusTag.icon}"></i> ${statusTag.label}</span>` : ''}
                        </div>
                    </div>

                    <div class="type-and-cola-row">
                        <div class="tipo-buttons">
                            <button class="tipo-btn ${tipoActivo === CONFIG.TIPOS.ANIME ? 'active-tv' : ''}" 
                                    onclick="ListView.cambiarTipo(${idx}, '${CONFIG.TIPOS.ANIME}')" title="Serie TV">
                                <i class="bi bi-tv-fill"></i>
                            </button>
                            <button class="tipo-btn ${tipoActivo === CONFIG.TIPOS.PELICULA ? 'active-movie' : ''}" 
                                    onclick="ListView.cambiarTipo(${idx}, '${CONFIG.TIPOS.PELICULA}')" title="Película">
                                <i class="bi bi-film"></i>
                            </button>
                        </div>
                        <div class="themes-and-cola-group">
                            <button class="themes-icon-btn" onclick="ThemesModal.abrir(${anime.id}, '${anime.titulo.replace(/'/g, "\\'")}')" title="Anisongs">
                                <i class="bi bi-music-note-beamed"></i>
                            </button>
                            <button class="cola-btn ${colaClass}" onclick="ListView.toggleEnCola(${idx})" title="En Cola">
                                <i class="bi bi-bookmark${anime.estado === CONFIG.ESTADOS.EN_COLA ? '-fill' : ''}"></i>
                            </button>
                        </div>
                    </div>

                    <div class="actions-row">
                        <div class="action-btn ${estadoClass}" onclick="ListView.cambiarEstado(${idx})">
                            <i class="bi ${estadoIcon}"></i> ${estadoText}
                        </div>
                        <div class="action-btn ${crunchyClass}" onclick="ListView.toggleCrunchy(${idx})">
                            <i class="bi bi-play-fill"></i> ${crunchyText}
                        </div>
                    </div>

                    <div class="card-footer-row">
                        <div class="rating-container">
                            <span class="rating-label">
                                <i class="bi bi-star-fill text-warning"></i> RATING
                            </span>
                            <input type="number" step="0.1" min="1" max="10" 
                                class="rating-input" 
                                value="${anime.rating ?? ''}" 
                                placeholder="-"
                                onchange="ListView.cambiarRating(${idx}, this.value)">
                        </div>
                        <button class="btn-delete" onclick="ListView.eliminar(${idx})" title="Eliminar">
                            <i class="bi bi-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
    },

    renderLista(anime, idx) {
        const estadoClass = this.getEstadoClass(anime.estado);
        const estadoText = this.getEstadoText(anime.estado);
        const estadoIcon = this.getEstadoIcon(anime.estado);
        const crunchyClass = anime.crunchy ? 'active-crunchy' : '';
        const crunchyText = anime.crunchy ? 'CRUNCHY' : 'NO DISP.';
        const aliasVal = anime.alt || '';
        const statusTag = obtenerStatusTag(anime.statusAPI);
        const tipoActivo = anime.tipo;
        const colaClass = anime.estado === CONFIG.ESTADOS.EN_COLA ? 'active-cola' : '';

        return `
            <div class="anime-card-lista">
                <img src="${anime.imagen}" class="anime-poster-lista" alt="poster" loading="lazy">
                <div class="lista-content">
                    <div class="lista-main-info">
                        <div class="anime-title" title="${anime.titulo}">${anime.titulo}</div>
                        <input type="text" class="alt-input" value="${aliasVal}" 
                               placeholder="Alias..." 
                               onblur="ListView.guardarAlt(${idx}, this.value)">
                        <div class="tags-row">
                            ${statusTag ? `<span class="tag ${statusTag.class}"><i class="bi ${statusTag.icon}"></i> ${statusTag.label}</span>` : ''}
                        </div>
                    </div>
                    <div class="lista-actions">
                        <div class="tipo-buttons-compact">
                            <button class="tipo-btn-sm ${tipoActivo === CONFIG.TIPOS.ANIME ? 'active-tv' : ''}" 
                                    onclick="ListView.cambiarTipo(${idx}, '${CONFIG.TIPOS.ANIME}')" title="Serie TV">
                                <i class="bi bi-tv-fill"></i>
                            </button>
                            <button class="tipo-btn-sm ${tipoActivo === CONFIG.TIPOS.PELICULA ? 'active-movie' : ''}" 
                                    onclick="ListView.cambiarTipo(${idx}, '${CONFIG.TIPOS.PELICULA}')" title="Película">
                                <i class="bi bi-film"></i>
                            </button>
                        </div>
                        <div class="themes-and-cola-group">
                            <button class="themes-icon-btn-sm" onclick="ThemesModal.abrir(${anime.id}, '${anime.titulo.replace(/'/g, "\\'")}')" title="Anisongs">
                                <i class="bi bi-music-note-beamed"></i>
                            </button>
                            <button class="cola-btn-sm ${colaClass}" onclick="ListView.toggleEnCola(${idx})" title="En Cola">
                                <i class="bi bi-bookmark${anime.estado === CONFIG.ESTADOS.EN_COLA ? '-fill' : ''}"></i>
                            </button>
                        </div>
                        <div class="action-btn ${estadoClass}" onclick="ListView.cambiarEstado(${idx})">
                            <i class="bi ${estadoIcon}"></i> ${estadoText}
                        </div>
                        <div class="action-btn ${crunchyClass}" onclick="ListView.toggleCrunchy(${idx})">
                            <i class="bi bi-play-fill"></i> ${crunchyText}
                        </div>
                        <div class="rating-container">
                            <span class="rating-label">
                                <i class="bi bi-star-fill text-warning"></i>
                            </span>
                            <input type="number" step="0.1" min="1" max="10" 
                                class="rating-input" 
                                value="${anime.rating ?? ''}" 
                                placeholder="-"
                                onchange="ListView.cambiarRating(${idx}, this.value)">
                        </div>
                        <button class="btn-delete" onclick="ListView.eliminar(${idx})" title="Eliminar">
                            <i class="bi bi-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
    },

    renderEmision(anime) {
        const extras = Storage.cargarExtras(anime.mal_id);
        const estado = extras.estado || CONFIG.ESTADOS.PENDIENTE;
        const estadoClass = this.getEstadoClass(estado);
        const estadoText = this.getEstadoText(estado);
        const statusTag = obtenerStatusTag(anime.status);
        const tipoTag = obtenerTipoTag(obtenerTipoAnime(anime));

        return `
            <div class="anime-card-emision">
                <img src="${anime.images.jpg.large_image_url || anime.images.jpg.image_url}" class="anime-poster" alt="poster" loading="lazy">
                <div class="card-content">
                    <div class="anime-title" title="${anime.title}">${anime.title}</div>
                    <div class="emision-info">
                        <span class="emision-score">
                            <i class="bi bi-star-fill text-warning"></i> ${anime.score ?? 'N/A'}
                        </span>
                        <div class="tags-row">
                            ${statusTag ? `<span class="tag ${statusTag.class}"><i class="bi ${statusTag.icon}"></i> ${statusTag.label}</span>` : ''}
                            ${tipoTag ? `<span class="tag ${tipoTag.class}"><i class="bi ${tipoTag.icon}"></i> ${tipoTag.label}</span>` : ''}
                        </div>
                    </div>
                    <div class="actions-row">
                        <div class="action-btn ${estadoClass}" onclick="AiringView.cambiarEstadoEmision(${anime.mal_id}, '${estado}')">
                            <i class="bi ${this.getEstadoIcon(estado)}"></i> ${estadoText}
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    getEstadoClass(estado) {
        switch (estado) {
            case CONFIG.ESTADOS.VISTO: return 'active-visto';
            case CONFIG.ESTADOS.VIENDO: return 'active-viendo';
            case CONFIG.ESTADOS.EN_COLA: return 'active-cola';
            case CONFIG.ESTADOS.PENDIENTE: return '';
            default: return '';
        }
    },

    getEstadoText(estado) {
        switch (estado) {
            case CONFIG.ESTADOS.VISTO: return 'VISTO';
            case CONFIG.ESTADOS.VIENDO: return 'VIENDO';
            case CONFIG.ESTADOS.EN_COLA: return 'EN COLA';
            case CONFIG.ESTADOS.PENDIENTE: return 'PENDIENTE';
            default: return 'PENDIENTE';
        }
    },

    getEstadoIcon(estado) {
        switch (estado) {
            case CONFIG.ESTADOS.VISTO: return 'bi-check-lg';
            case CONFIG.ESTADOS.VIENDO: return 'bi-eye-fill';
            case CONFIG.ESTADOS.EN_COLA: return 'bi-bookmark-fill';
            case CONFIG.ESTADOS.PENDIENTE: return 'bi-clock-fill';
            default: return 'bi-clock-fill';
        }
    }
};
