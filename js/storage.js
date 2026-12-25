const Storage = {
    guardarLista() {
        localStorage.setItem('miLista', JSON.stringify(AppState.miLista));
    },

    cargarLista() {
        const data = localStorage.getItem('miLista');
        AppState.miLista = data ? JSON.parse(data) : [];
        AppState.miLista = AppState.miLista.map(item => ({
            ...item,
            estado: item.estado || (item.visto ? CONFIG.ESTADOS.VISTO : CONFIG.ESTADOS.PENDIENTE),
            tipo: item.tipo || CONFIG.TIPOS.ANIME,
            statusAPI: item.statusAPI || null,
            colaOrden: item.colaOrden || null
        }));
        
        let migrados = false;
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

    exportarDatos() {
        const data = {
            version: 2,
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
            if (!data.miLista || !Array.isArray(data.miLista)) {
                throw new Error('Formato inválido');
            }
            AppState.miLista = data.miLista.map(item => ({
                ...item,
                estado: item.estado || (item.visto ? CONFIG.ESTADOS.VISTO : CONFIG.ESTADOS.PENDIENTE),
                tipo: item.tipo || null,
                statusAPI: item.statusAPI || null
            }));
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
