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
        drop: false,
        enEmision: false,
        finalizado: false
    },
    temporadaActual: [],
    enSorteo: false
};
