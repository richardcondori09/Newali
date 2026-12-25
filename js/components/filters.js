const Filters = {
    render() {
        return `
            <div class="filters-section p-3 rounded-3 mb-4 d-flex flex-wrap justify-content-between align-items-center gap-3">
                <div class="filters-group d-flex align-items-center gap-3 flex-wrap">
                    <span class="filters-label"><i class="bi bi-funnel text-orange"></i></span>
                    ${this.renderToggle('visto', 'Vistos')}
                    ${this.renderToggle('pendiente', 'Pendientes')}
                    ${this.renderToggle('viendo', 'Viendo')}
                    <span class="filters-separator"></span>
                    ${this.renderChip('enEmision', 'En Emisión', 'bi-broadcast')}
                    ${this.renderChip('finalizado', 'Finalizado', 'bi-check-circle')}
                    <span class="filters-separator"></span>
                    ${this.renderChip('anime', 'Anime', 'bi-tv')}
                    ${this.renderChip('pelicula', 'Película', 'bi-film')}
                </div>

                <div class="d-flex align-items-center gap-2 flex-wrap">
                    <div class="dropdown">
                        <button class="btn btn-dark-custom dropdown-toggle" type="button" data-bs-toggle="dropdown">
                            <i class="bi bi-sort-down text-orange"></i> <span id="labelOrden">Más Recientes</span>
                        </button>
                        <ul class="dropdown-menu dropdown-menu-dark">
                            <li><a class="dropdown-item" onclick="Filters.cambiarOrden('${CONFIG.ORDENES.RECIENTE}')">📅 Más Recientes</a></li>
                            <li><a class="dropdown-item" onclick="Filters.cambiarOrden('${CONFIG.ORDENES.ANTIGUO}')">⏳ Más Antiguos</a></li>
                            <li><hr class="dropdown-divider"></li>
                            <li><a class="dropdown-item" onclick="Filters.cambiarOrden('${CONFIG.ORDENES.RATING}')">⭐ Mejor Rating</a></li>
                        </ul>
                    </div>

                    <button id="toggleVista" class="btn btn-dark-custom" onclick="Filters.toggleModoVista()" title="Cambiar vista">
                        <i class="bi ${AppState.modoVista === CONFIG.MODOS_VISTA.GRID ? 'bi-list-ul' : 'bi-grid-3x3-gap'}"></i>
                    </button>

                    <button onclick="ListView.sorteo()" class="btn btn-random">
                        <i class="bi bi-shuffle"></i> RANDOM
                    </button>

                    <div class="dropdown">
                        <button class="btn btn-dark-custom dropdown-toggle" type="button" data-bs-toggle="dropdown">
                            <i class="bi bi-three-dots-vertical"></i>
                        </button>
                        <ul class="dropdown-menu dropdown-menu-dark dropdown-menu-end">
                            <li><a class="dropdown-item" onclick="Storage.exportarDatos(); Filters.descargarExport()"><i class="bi bi-download"></i> Exportar Lista</a></li>
                            <li><a class="dropdown-item" onclick="document.getElementById('importFile').click()"><i class="bi bi-upload"></i> Importar Lista</a></li>
                        </ul>
                    </div>
                    <input type="file" id="importFile" accept=".json" style="display:none" onchange="Filters.importarArchivo(this)">
                </div>
            </div>
        `;
    },

    renderToggle(filtro, label) {
        const checked = AppState.filtros[filtro] ? 'checked' : '';
        return `
            <label class="custom-switch">
                <input type="checkbox" ${checked} onchange="Filters.toggleFiltro('${filtro}')">
                <span class="slider"></span>
                <span class="label-text">${label}</span>
            </label>
        `;
    },

    renderChip(filtro, label, icon) {
        const active = AppState.filtros[filtro] ? 'active' : '';
        return `
            <button class="filter-chip ${active}" onclick="Filters.toggleFiltro('${filtro}')">
                <i class="bi ${icon}"></i> ${label}
            </button>
        `;
    },

    toggleFiltro(filtro) {
        AppState.filtros[filtro] = !AppState.filtros[filtro];
        AppState.paginaActual = 1;
        Router.renderVista();
    },

    cambiarOrden(orden) {
        AppState.ordenActual = orden;
        AppState.paginaActual = 1;
        this.actualizarLabelOrden();
        Router.renderVista();
    },

    actualizarLabelOrden() {
        const label = document.getElementById('labelOrden');
        if (!label) return;
        switch (AppState.ordenActual) {
            case CONFIG.ORDENES.RECIENTE: label.innerText = 'Más Recientes'; break;
            case CONFIG.ORDENES.ANTIGUO: label.innerText = 'Más Antiguos'; break;
            case CONFIG.ORDENES.RATING: label.innerText = 'Mejor Rating'; break;
        }
    },

    toggleModoVista() {
        AppState.modoVista = AppState.modoVista === CONFIG.MODOS_VISTA.GRID
            ? CONFIG.MODOS_VISTA.LISTA
            : CONFIG.MODOS_VISTA.GRID;
        AppState.paginaActual = 1;
        Router.renderVista();
    },

    descargarExport() {
        const data = Storage.exportarDatos();
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `anilist_backup_${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        URL.revokeObjectURL(url);
        mostrarNotificacion('Lista exportada correctamente', 'success');
    },

    importarArchivo(input) {
        const file = input.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (e) => {
            const success = Storage.importarDatos(e.target.result);
            if (success) {
                mostrarNotificacion('Lista importada correctamente', 'success');
                Router.renderVista();
            } else {
                mostrarNotificacion('Error al importar: formato inválido', 'error');
            }
        };
        reader.readAsText(file);
        input.value = '';
    },

    obtenerListaProcesada() {
        let lista = [...AppState.miLista];
        const f = AppState.filtros;

        if (AppState.busquedaActual) {
            if (AppState.busquedaActual.startsWith('__id:')) {
                const targetId = parseInt(AppState.busquedaActual.replace('__id:', ''));
                lista = lista.filter(a => a.id === targetId);
            } else {
                lista = lista.filter(a =>
                    a.titulo.toLowerCase().includes(AppState.busquedaActual) ||
                    (a.alt && a.alt.toLowerCase().includes(AppState.busquedaActual))
                );
            }
        } else {
            const togglesActivos = f.visto || f.pendiente || f.viendo;
            if (togglesActivos) {
                lista = lista.filter(a => {
                    if (f.visto && a.estado === CONFIG.ESTADOS.VISTO) return true;
                    if (f.pendiente && a.estado === CONFIG.ESTADOS.PENDIENTE) return true;
                    if (f.viendo && a.estado === CONFIG.ESTADOS.VIENDO) return true;
                    return false;
                });
            }

            const chipsEstadoActivos = f.enEmision || f.finalizado;
            if (chipsEstadoActivos) {
                lista = lista.filter(a => {
                    if (f.enEmision && a.statusAPI === CONFIG.STATUS_API.EN_EMISION) return true;
                    if (f.finalizado && a.statusAPI === CONFIG.STATUS_API.FINALIZADO) return true;
                    return false;
                });
            }

            const chipsTipoActivos = f.anime || f.pelicula;
            if (chipsTipoActivos) {
                lista = lista.filter(a => {
                    if (f.anime && a.tipo === CONFIG.TIPOS.ANIME) return true;
                    if (f.pelicula && a.tipo === CONFIG.TIPOS.PELICULA) return true;
                    return false;
                });
            }
        }

        switch (AppState.ordenActual) {
            case CONFIG.ORDENES.RATING:
                lista.sort((a, b) => (b.rating || 0) - (a.rating || 0));
                break;
            case CONFIG.ORDENES.ANTIGUO:
                lista.sort((a, b) => a.fechaAgregado - b.fechaAgregado);
                break;
            case CONFIG.ORDENES.RECIENTE:
            default:
                lista.sort((a, b) => b.fechaAgregado - a.fechaAgregado);
                break;
        }
        return lista;
    }
};
