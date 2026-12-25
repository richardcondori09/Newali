const Storage = {
    guardarLista() {
        localStorage.setItem('miLista', JSON.stringify(AppState.miLista));
    },

    cargarLista() {
        const data = localStorage.getItem('miLista');
        AppState.miLista = data ? JSON.parse(data) : [];
        const sinStatus = AppState.miLista.some(item => !item.statusAPI);
        AppState.miLista = AppState.miLista.map(item => ({
            ...item,
            estado: item.estado || (item.visto ? CONFIG.ESTADOS.VISTO : CONFIG.ESTADOS.PENDIENTE),
            tipo: item.tipo || CONFIG.TIPOS.ANIME,
            anio: item.anio || null,
            episodios: item.episodios || null,
            statusAPI: item.statusAPI || CONFIG.STATUS_API.FINALIZADO,
            colaOrden: item.colaOrden || null
        }));

        let migrados = sinStatus;
        AppState.miLista.forEach(item => {
            if (item.estado === CONFIG.ESTADOS.EN_COLA && !item.colaOrden) {
                item.colaOrden = item.fechaAgregado || Date.now();
                migrados = true;
            }
        });
        if (migrados) this.guardarLista();
    },

    guardarExtras(malId, extras) {
        const key = `animeExtras_${malId}`;
        localStorage.setItem(key, JSON.stringify(extras));
    },

    cargarExtras(malId) {
        const data = localStorage.getItem(`animeExtras_${malId}`);
        return data ? JSON.parse(data) : { alias: '', rating: null, estado: null };
    },

    guardarYouTubeLinks(malId, links) {
        localStorage.setItem(`youtubeLinks_${malId}`, JSON.stringify(links));
    },

    cargarYouTubeLinks(malId) {
        const data = localStorage.getItem(`youtubeLinks_${malId}`);
        return data ? JSON.parse(data) : {};
    },

    guardarThemesManuales(malId, themes) {
        localStorage.setItem(`themesManuales_${malId}`, JSON.stringify(themes));
    },

    cargarThemesManuales(malId) {
        const data = localStorage.getItem(`themesManuales_${malId}`);
        return data ? JSON.parse(data) : [];
    },

    _normalizarItem(item) {
        const estadosValidos = Object.values(CONFIG.ESTADOS);
        const statusesValidos = [
            CONFIG.STATUS_API.EN_EMISION,
            CONFIG.STATUS_API.FINALIZADO,
            CONFIG.STATUS_API.PROXIMAMENTE
        ];
        const estado = estadosValidos.includes(item.estado)
            ? item.estado
            : (item.visto ? CONFIG.ESTADOS.VISTO : CONFIG.ESTADOS.PENDIENTE);

        return {
            ...item,
            estado,
            tipo: item.tipo === CONFIG.TIPOS.PELICULA ? CONFIG.TIPOS.PELICULA : CONFIG.TIPOS.ANIME,
            anio: item.anio || null,
            episodios: item.episodios || null,
            statusAPI: statusesValidos.includes(item.statusAPI) ? item.statusAPI : CONFIG.STATUS_API.FINALIZADO,
            colaOrden: estado === CONFIG.ESTADOS.EN_COLA
                ? (item.colaOrden || item.fechaAgregado || Date.now())
                : (item.colaOrden || null)
        };
    },

    _limpiarExtras() {
        Object.keys(localStorage)
            .filter(k => k.startsWith('animeExtras_') || k.startsWith('youtubeLinks_') || k.startsWith('themesManuales_'))
            .forEach(k => localStorage.removeItem(k));
    },

    _listaDeBackup(data) {
        if (Array.isArray(data)) return data;
        if (data && Array.isArray(data.miLista)) return data.miLista;
        return null;
    },

    leerResumenBackup(jsonString) {
        try {
            const lista = this._listaDeBackup(JSON.parse(jsonString));
            if (!lista) return null;
            const ids = new Set(lista.filter(i => i && i.id != null && i.titulo).map(i => i.id));
            return { total: ids.size };
        } catch (e) {
            return null;
        }
    },

    exportarDatos() {
        const data = {
            app: 'Newali',
            version: 3,
            fecha: new Date().toISOString(),
            miLista: AppState.miLista,
            extras: {},
            youtubeLinks: {},
            themesManuales: {}
        };
        AppState.miLista.forEach(anime => {
            const extras = this.cargarExtras(anime.id);
            if (extras.alias || extras.rating || extras.estado) {
                data.extras[anime.id] = extras;
            }
            const youtubeLinks = this.cargarYouTubeLinks(anime.id);
            if (Object.keys(youtubeLinks).length > 0) {
                data.youtubeLinks[anime.id] = youtubeLinks;
            }
            const themesManuales = this.cargarThemesManuales(anime.id);
            if (themesManuales.length > 0) {
                data.themesManuales[anime.id] = themesManuales;
            }
        });
        return JSON.stringify(data, null, 2);
    },

    importarDatos(jsonString) {
        try {
            const data = JSON.parse(jsonString);
            const crudos = this._listaDeBackup(data);
            if (!crudos) {
                throw new Error('Formato inválido');
            }

            const vistos = new Set();
            const normalizados = [];
            for (const item of crudos) {
                if (!item || item.id == null || !item.titulo) continue;
                if (vistos.has(item.id)) continue;
                vistos.add(item.id);
                normalizados.push(this._normalizarItem(item));
            }

            this._limpiarExtras();
            AppState.miLista = normalizados;
            this.guardarLista();
            if (data.extras) {
                Object.entries(data.extras).forEach(([id, extras]) => {
                    this.guardarExtras(parseInt(id), extras);
                });
            }
            if (data.youtubeLinks) {
                Object.entries(data.youtubeLinks).forEach(([id, links]) => {
                    this.guardarYouTubeLinks(parseInt(id), links);
                });
            }
            if (data.themesManuales) {
                Object.entries(data.themesManuales).forEach(([id, themes]) => {
                    this.guardarThemesManuales(parseInt(id), themes);
                });
            }
            return true;
        } catch (e) {
            return false;
        }
    }
};
