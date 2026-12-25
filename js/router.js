const Router = {
    navegarA(vista, data = null) {
        AppState.vistaActual = vista;
        AppState.paginaActual = 1;

        if (vista === CONFIG.VISTAS.DETALLE && data) {
            AppState.detalleActual = data;
        }

        Navbar.actualizarTabActivo();
        this.renderVista();
    },

    renderVista() {
        const mainContent = document.getElementById('mainContent');
        mainContent.innerHTML = '';

        switch (AppState.vistaActual) {
            case CONFIG.VISTAS.LISTA:
                ListView.render(mainContent);
                break;
            case CONFIG.VISTAS.EMISION:
                AiringView.render(mainContent);
                break;
            case CONFIG.VISTAS.COLA:
                QueueView.render(mainContent);
                break;
        }
    }
};
