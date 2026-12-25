document.addEventListener('DOMContentLoaded', () => {
    Storage.cargarLista();
    Navbar.render();
    Router.navegarA(CONFIG.VISTAS.LISTA);
});
