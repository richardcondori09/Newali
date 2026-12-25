const ListView = {
    render(container) {
        const listaProcesada = Filters.obtenerListaProcesada();
        const itemsPerPage = AppState.modoVista === CONFIG.MODOS_VISTA.GRID ? CONFIG.ITEMS_GRID : CONFIG.ITEMS_LISTA;
        const start = (AppState.paginaActual - 1) * itemsPerPage;
        const listaPaginada = listaProcesada.slice(start, start + itemsPerPage);

        let html = Filters.render();

        if (listaPaginada.length === 0) {
            const msg = AppState.busquedaActual
                ? `No encontré "<strong>${AppState.busquedaActual}</strong>".`
                : '👻 Nada por aquí...<br>Agrega animes o revisa los filtros';
            html += `<div class="text-center text-secondary w-100 py-5"><h3>${msg}</h3></div>`;
        } else {
            const gridClass = AppState.modoVista === CONFIG.MODOS_VISTA.GRID ? 'grid-container' : 'lista-container';
            html += `<div class="${gridClass}">`;
            listaPaginada.forEach((anime) => {
                const idx = AppState.miLista.findIndex(item => item.id === anime.id);
                if (AppState.modoVista === CONFIG.MODOS_VISTA.GRID) {
                    html += AnimeCard.renderGrid(anime, idx);
                } else {
                    html += AnimeCard.renderLista(anime, idx);
                }
            });
            html += '</div>';
        }

        html += Pagination.render(listaProcesada.length, itemsPerPage);
        container.innerHTML = html;
        Filters.actualizarLabelOrden();
    },

    guardarAlt(idx, val) {
        AppState.miLista[idx].alt = val.trim();
        Storage.guardarLista();
    },

    cambiarTipo(idx, tipo) {
        const anime = AppState.miLista[idx];
        anime.tipo = anime.tipo === tipo ? null : tipo;
        Storage.guardarLista();
        Router.renderVista();
    },

    cambiarEstado(idx) {
        const anime = AppState.miLista[idx];
        if (anime.statusAPI === CONFIG.STATUS_API.EN_EMISION && anime.estado === CONFIG.ESTADOS.VIENDO) {
            anime.estado = CONFIG.ESTADOS.PENDIENTE;
        } else if (anime.statusAPI === CONFIG.STATUS_API.EN_EMISION) {
            anime.estado = CONFIG.ESTADOS.VIENDO;
        } else {
            const estados = [CONFIG.ESTADOS.PENDIENTE, CONFIG.ESTADOS.VIENDO, CONFIG.ESTADOS.EN_COLA, CONFIG.ESTADOS.VISTO];
            const currentIdx = estados.indexOf(anime.estado);
            anime.estado = estados[(currentIdx + 1) % estados.length];
        }
        anime.visto = anime.estado === CONFIG.ESTADOS.VISTO;
        if (anime.estado === CONFIG.ESTADOS.EN_COLA && !anime.colaOrden) {
            anime.colaOrden = Date.now();
        }
        if (anime.estado !== CONFIG.ESTADOS.EN_COLA) {
            anime.colaOrden = null;
        }
        Storage.guardarLista();
        Router.renderVista();
    },

    toggleEnCola(idx) {
        const anime = AppState.miLista[idx];
        if (anime.estado === CONFIG.ESTADOS.EN_COLA) {
            anime.estado = CONFIG.ESTADOS.PENDIENTE;
            anime.colaOrden = null;
        } else {
            anime.estado = CONFIG.ESTADOS.EN_COLA;
            anime.colaOrden = Date.now();
        }
        anime.visto = false;
        Storage.guardarLista();
        Router.renderVista();
    },

    toggleCrunchy(idx) {
        AppState.miLista[idx].crunchy = !AppState.miLista[idx].crunchy;
        Storage.guardarLista();
        Router.renderVista();
    },

    cambiarRating(idx, value) {
        AppState.miLista[idx].rating = parseFloat(value);
        Storage.guardarLista();
        if (AppState.ordenActual === CONFIG.ORDENES.RATING) Router.renderVista();
    },

    eliminar(idx) {
        if (confirm('¿Eliminar anime?')) {
            const titulo = AppState.miLista[idx].titulo;
            AppState.miLista.splice(idx, 1);
            Storage.guardarLista();
            AppState.busquedaActual = '';
            const input = document.getElementById('searchInput');
            if (input) input.value = '';
            Router.renderVista();
            mostrarNotificacion(`"${titulo}" eliminado`, 'error');
        }
    },

    sorteo() {
        if (AppState.enSorteo) return;
        const pendientes = AppState.miLista.filter(a =>
            a.estado === CONFIG.ESTADOS.PENDIENTE
        );

        if (pendientes.length === 0) {
            mostrarNotificacion('No hay animes pendientes para sortear.', 'error');
            return;
        }

        AppState.enSorteo = true;
        const modal = document.getElementById('modalRuleta');
        modal.style.display = 'flex';

        let img = document.getElementById('ruletaImg');
        let titulo = document.getElementById('ruletaTitulo');
        let i = 0;
        let tiempo = 10;
        let interval;
        let autoCloseTimer;

        const finalizarSorteo = (animeElegido) => {
            if (!AppState.enSorteo) return;
            clearTimeout(autoCloseTimer);
            modal.onclick = null;
            modal.style.display = 'none';

            AppState.busquedaActual = `__id:${animeElegido.id}`;
            Router.renderVista();
            AppState.busquedaActual = '';
            const input = document.getElementById('searchInput');
            if (input) input.value = '';
            mostrarNotificacion('¡A disfrutar!', 'success');
            setTimeout(() => { AppState.enSorteo = false; }, 500);
        };

        const ciclo = () => {
            if (modal.style.display === 'none') {
                AppState.enSorteo = false;
                clearTimeout(interval);
                return;
            }
            let a = pendientes[i % pendientes.length];
            img.src = a.imagen;
            titulo.innerText = a.alt || a.titulo;
            i++;
            if (tiempo < 100) {
                tiempo += 5;
            } else {
                tiempo = Math.floor(tiempo * 1.1);
            }
            if (tiempo > 600) {
                clearTimeout(interval);
                let elegido = pendientes[Math.floor(Math.random() * pendientes.length)];
                img.src = elegido.imagen;
                titulo.innerText = elegido.alt || elegido.titulo;
                confetti({ particleCount: 200, spread: 100, zIndex: 10000 });
                autoCloseTimer = setTimeout(() => { finalizarSorteo(elegido); }, 3000);
                modal.onclick = () => { finalizarSorteo(elegido); };
            } else {
                interval = setTimeout(ciclo, tiempo);
            }
        };
        ciclo();
    }
};
