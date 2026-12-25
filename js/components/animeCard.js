const AnimeCard = {
    renderGrid(anime, idx) {
        const aliasVal = anime.alt || '';
        const colaClass = anime.estado === CONFIG.ESTADOS.EN_COLA ? 'active-cola' : '';
        const metaTexto = obtenerMetaTexto(anime);

        return `
            <div class="anime-card">
                <img src="${anime.imagen}" class="anime-poster" alt="poster" loading="lazy">
                <div class="card-content">
                    <div>
                        <div class="anime-title" title="${anime.titulo}">${anime.titulo}</div>
                        <input type="text" class="alt-input" value="${aliasVal}" 
                               placeholder="Alias..." 
                               onblur="ListView.guardarAlt(${idx}, this.value)">
                    </div>

                    <div class="meta-and-status-row">
                        ${metaTexto ? `<span class="anime-meta">${metaTexto}</span>` : '<span></span>'}
                    </div>

                    <div class="status-lights-row">
                        ${this.renderStatusLights(anime, idx)}
                    </div>

                    <div class="actions-row">
                        ${this.renderEstadoSelect(anime.estado, `ListView.cambiarEstado(${idx}, this.value)`)}
                        <button class="cola-btn ${colaClass}" onclick="ListView.toggleEnCola(${idx})" title="En Cola">
                            <i class="bi bi-bookmark${anime.estado === CONFIG.ESTADOS.EN_COLA ? '-fill' : ''}"></i>
                        </button>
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
        const aliasVal = anime.alt || '';
        const colaClass = anime.estado === CONFIG.ESTADOS.EN_COLA ? 'active-cola' : '';
        const metaTexto = obtenerMetaTexto(anime);

        return `
            <div class="anime-card-lista">
                <img src="${anime.imagen}" class="anime-poster-lista" alt="poster" loading="lazy">
                <div class="lista-content">
                    <div class="lista-main-info">
                        <div class="anime-title" title="${anime.titulo}">${anime.titulo}</div>
                        <input type="text" class="alt-input" value="${aliasVal}" 
                               placeholder="Alias..." 
                               onblur="ListView.guardarAlt(${idx}, this.value)">
                        <div class="meta-and-status-row">
                            ${metaTexto ? `<span class="anime-meta">${metaTexto}</span>` : '<span></span>'}
                        </div>
                    </div>
                    <div class="lista-actions">
                        ${this.renderStatusLights(anime, idx)}
                        ${this.renderEstadoSelect(anime.estado, `ListView.cambiarEstado(${idx}, this.value)`)}
                        <button class="cola-btn-sm ${colaClass}" onclick="ListView.toggleEnCola(${idx})" title="En Cola">
                            <i class="bi bi-bookmark${anime.estado === CONFIG.ESTADOS.EN_COLA ? '-fill' : ''}"></i>
                        </button>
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
        const enLista = AppState.miLista.some(a => a.id === anime.mal_id);
        const tipoTag = obtenerTipoTag(obtenerTipoAnime(anime));
        const tipoLabel = tipoTag ? tipoTag.label.toUpperCase() : 'ANIME';
        const posterUrl = anime.images.jpg.large_image_url || anime.images.jpg.image_url;
        const tituloAttr = anime.title.replace(/"/g, '&quot;');
        const epsTexto = anime.episodes ? `${anime.episodes} EPS.` : '— EPS.';

        let estadoTexto = 'SIN ESTADO';
        let estadoClase = 'emision-estado-sin';
        if (anime.status === CONFIG.STATUS_API.EN_EMISION) {
            estadoTexto = 'EN EMISIÓN';
            estadoClase = 'emision-estado-emision';
        } else if (anime.status === CONFIG.STATUS_API.FINALIZADO) {
            estadoTexto = 'FINALIZADO';
            estadoClase = 'emision-estado-finalizado';
        } else if (anime.status === CONFIG.STATUS_API.PROXIMAMENTE) {
            estadoTexto = 'PRÓXIMAMENTE';
            estadoClase = 'emision-estado-proximo';
        }

        const boton = enLista
            ? `<button class="btn-emision-agregar en-lista" disabled><i class="bi bi-check-lg"></i> EN TU LISTA</button>`
            : `<button class="btn-emision-agregar" onclick="AiringView.agregarALista(${anime.mal_id})"><i class="bi bi-plus-lg"></i> AGREGAR</button>`;

        return `
            <article class="anime-card-emision">
                <div class="emision-poster-wrap">
                    <img src="${posterUrl}" class="emision-poster" alt="poster" loading="lazy">
                    <span class="emision-badge emision-badge-tipo">${tipoLabel}</span>
                    ${anime.year ? `<span class="emision-badge emision-badge-anio">${anime.year}</span>` : ''}
                    <div class="emision-titulo" title="${tituloAttr}">${anime.title}</div>
                </div>
                <div class="emision-body">
                    <span class="emision-eps">${epsTexto}</span>
                    <span class="emision-estado ${estadoClase}"><span class="emision-dot"></span>${estadoTexto}</span>
                    ${boton}
                </div>
            </article>
        `;
    },

    renderStatusLights(anime, idx) {
        const opciones = [
            { value: CONFIG.STATUS_API.EN_EMISION, label: 'En Emisión', clase: 'light-emision', icon: 'bi-tv-fill' },
            { value: CONFIG.STATUS_API.FINALIZADO, label: 'Finalizado', clase: 'light-finalizado', icon: 'bi-check-circle-fill' },
            { value: CONFIG.STATUS_API.PROXIMAMENTE, label: 'Próximamente', clase: 'light-proximamente', icon: 'bi-clock-fill' }
        ];

        const botones = opciones.map(o => `
            <button type="button"
                    class="status-light ${o.clase} ${anime.statusAPI === o.value ? 'active' : ''}"
                    title="${o.label}" aria-label="${o.label}"
                    onclick="ListView.cambiarStatus(${idx}, '${o.value}')"><i class="bi ${o.icon}"></i></button>
        `).join('');

        return `<span class="status-lights" role="group" aria-label="Estado de emisión">${botones}</span>`;
    },

    renderEstadoSelect(estado, onchange) {
        const lista = [CONFIG.ESTADOS.PENDIENTE, CONFIG.ESTADOS.VIENDO, CONFIG.ESTADOS.VISTO, CONFIG.ESTADOS.DROP];
        if (estado === CONFIG.ESTADOS.EN_COLA) lista.push(CONFIG.ESTADOS.EN_COLA);

        const opts = lista.map(e =>
            `<option value="${e}" ${e === estado ? 'selected' : ''}>${this.getEstadoText(e)}</option>`
        ).join('');

        return `
            <div class="estado-select-wrap">
                <i class="bi ${this.getEstadoIcon(estado)} estado-select-icon"></i>
                <select class="estado-select ${this.getEstadoClass(estado)}" title="Estado" onchange="${onchange}">${opts}</select>
            </div>
        `;
    },

    getEstadoClass(estado) {
        switch (estado) {
            case CONFIG.ESTADOS.VISTO: return 'active-visto';
            case CONFIG.ESTADOS.VIENDO: return 'active-viendo';
            case CONFIG.ESTADOS.EN_COLA: return 'active-cola';
            case CONFIG.ESTADOS.DROP: return 'active-drop';
            case CONFIG.ESTADOS.PENDIENTE: return '';
            default: return '';
        }
    },

    getEstadoText(estado) {
        switch (estado) {
            case CONFIG.ESTADOS.VISTO: return 'VISTO';
            case CONFIG.ESTADOS.VIENDO: return 'VIENDO';
            case CONFIG.ESTADOS.EN_COLA: return 'EN COLA';
            case CONFIG.ESTADOS.DROP: return 'DROP';
            case CONFIG.ESTADOS.PENDIENTE: return 'PENDIENTE';
            default: return 'PENDIENTE';
        }
    },

    getEstadoIcon(estado) {
        switch (estado) {
            case CONFIG.ESTADOS.VISTO: return 'bi-check-lg';
            case CONFIG.ESTADOS.VIENDO: return 'bi-eye-fill';
            case CONFIG.ESTADOS.EN_COLA: return 'bi-bookmark-fill';
            case CONFIG.ESTADOS.DROP: return 'bi-x-circle-fill';
            case CONFIG.ESTADOS.PENDIENTE: return 'bi-clock-fill';
            default: return 'bi-clock-fill';
        }
    }
};
