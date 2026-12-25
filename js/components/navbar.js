const Navbar = {
    render() {
        const nav = document.getElementById('mainNavbar');
        nav.innerHTML = `
            <div class="navbar-inner">
                <div class="navbar-brand" onclick="Router.navegarA(CONFIG.VISTAS.LISTA)">
                    <span class="text-orange">NEW</span><span class="brand-cyan">ALI</span>
                </div>
                <div class="navbar-tabs">
                    <button class="nav-tab ${AppState.vistaActual === CONFIG.VISTAS.LISTA ? 'active' : ''}" 
                            onclick="Router.navegarA(CONFIG.VISTAS.LISTA)">
                        <i class="bi bi-collection"></i> Mi Lista
                    </button>
                    <button class="nav-tab ${AppState.vistaActual === CONFIG.VISTAS.COLA ? 'active' : ''}" 
                            onclick="Router.navegarA(CONFIG.VISTAS.COLA)">
                        <i class="bi bi-bookmark-fill"></i> En Cola
                    </button>
                    <button class="nav-tab ${AppState.vistaActual === CONFIG.VISTAS.EMISION ? 'active' : ''}" 
                            onclick="Router.navegarA(CONFIG.VISTAS.EMISION)">
                        <i class="bi bi-broadcast"></i> En Emisión
                    </button>
                </div>
                <div class="navbar-actions">
                    <div class="search-container position-relative">
                        <span class="search-icon"><i class="bi bi-search"></i></span>
                        <input type="text" id="searchInput" class="form-control search-input" 
                               placeholder="Buscar y agregar" autocomplete="off">
                        <div id="autocompleteBox" class="autocomplete-box"></div>
                    </div>
                </div>
            </div>
        `;
        Search.init();
    },

    actualizarTabActivo() {
        document.querySelectorAll('.nav-tab').forEach(tab => tab.classList.remove('active'));
        const tabs = document.querySelectorAll('.nav-tab');
        if (AppState.vistaActual === CONFIG.VISTAS.LISTA) {
            tabs[0]?.classList.add('active');
        } else if (AppState.vistaActual === CONFIG.VISTAS.COLA) {
            tabs[1]?.classList.add('active');
        } else if (AppState.vistaActual === CONFIG.VISTAS.EMISION) {
            tabs[2]?.classList.add('active');
        }
    }
};
