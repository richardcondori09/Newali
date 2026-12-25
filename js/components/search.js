const Search = {
    init() {
        const input = document.getElementById('searchInput');
        if (!input) return;

        document.addEventListener('click', (event) => {
            const box = document.getElementById('autocompleteBox');
            if (!input.contains(event.target) && box && !box.contains(event.target)) {
                box.style.display = 'none';
            }
        });

        const debouncedSearch = debounce((valor) => this.buscar(valor), CONFIG.DEBOUNCE_MS);
        input.addEventListener('input', (e) => {
            AppState.busquedaActual = e.target.value.toLowerCase().trim();
            AppState.paginaActual = 1;
            if (AppState.vistaActual === CONFIG.VISTAS.LISTA) {
                Router.renderVista();
            }
            debouncedSearch(e.target.value);
        });
    },

    async buscar(valor) {
        const box = document.getElementById('autocompleteBox');
        if (!box) return;

        if (valor.length < 3) {
            box.style.display = 'none';
            return;
        }

        try {
            const resultados = await API.buscarAnimeAnilist(valor, 5);
            box.innerHTML = '';

            if (resultados.length > 0) {
                resultados.forEach(anime => {
                    const item = document.createElement('div');
                    item.classList.add('autocomplete-item');
                    const year = anime.year ? `(${anime.year})` : '';
                    const thumbUrl = anime.images.jpg.small_image_url || anime.images.jpg.image_url;

                    item.innerHTML = `
                        <img src="${thumbUrl}" class="autocomplete-thumb" alt="img">
                        <div>
                            <div style="line-height:1.2; margin-bottom:2px;">${anime.title}</div>
                            <small class="text-secondary" style="font-size:0.75rem">${year}</small>
                        </div>
                    `;

                    item.onclick = () => this.seleccionarAnime(anime);
                    box.appendChild(item);
                });
                box.style.display = 'block';
            } else {
                box.innerHTML = '<div class="autocomplete-item text-secondary" style="cursor:default;justify-content:center;">Sin resultados</div>';
                box.style.display = 'block';
            }
        } catch (e) {
            console.error(e);
            box.innerHTML = '<div class="autocomplete-item text-secondary" style="cursor:default;justify-content:center;">Error de conexión, intenta de nuevo</div>';
            box.style.display = 'block';
        }
    },

    seleccionarAnime(anime) {
        const box = document.getElementById('autocompleteBox');
        const input = document.getElementById('searchInput');

        if (AppState.miLista.some(a => a.id === anime.mal_id)) {
            AppState.busquedaActual = anime.title.toLowerCase();
            input.value = anime.title;
            AppState.paginaActual = 1;
            if (AppState.vistaActual !== CONFIG.VISTAS.LISTA) {
                Router.navegarA(CONFIG.VISTAS.LISTA);
            } else {
                Router.renderVista();
            }
            mostrarNotificacion(`"${anime.title}" ya está en tu lista`, 'error');
        } else {
            this.agregarAnime(anime);
        }

        if (box) box.style.display = 'none';
    },

    agregarAnime(anime) {
        const input = document.getElementById('searchInput');
        const item = {
            id: anime.mal_id,
            titulo: anime.title,
            alt: '',
            imagen: anime.images.jpg.large_image_url || anime.images.jpg.image_url,
            estado: CONFIG.ESTADOS.PENDIENTE,
            visto: false,
            crunchy: false,
            rating: null,
            tipo: CONFIG.TIPOS.ANIME,
            statusAPI: anime.status || null,
            fechaAgregado: Date.now()
        };

        AppState.miLista.push(item);
        Storage.guardarLista();

        AppState.paginaActual = 1;
        AppState.busquedaActual = `__id:${anime.mal_id}`;

        if (AppState.vistaActual !== CONFIG.VISTAS.LISTA) {
            Router.navegarA(CONFIG.VISTAS.LISTA);
        } else {
            Router.renderVista();
        }

        AppState.busquedaActual = '';
        if (input) input.value = '';

        mostrarNotificacion(`"${anime.title}" agregado`, 'success');
    }
};
