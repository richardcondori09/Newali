const AppState = {
    miLista: [],
    paginaActual: 1,
    ordenActual: CONFIG.ORDENES.RECIENTE,
    busquedaActual: '',
    vistaActual: CONFIG.VISTAS.LISTA,
    modoVista: CONFIG.MODOS_VISTA.GRID,
    filtros: {
        visto: false,
        pendiente: false,
        viendo: false,
        enEmision: false,
        finalizado: false,
        anime: false,
        pelicula: false
    },
    temporadaActual: [],
    enSorteo: false
};
