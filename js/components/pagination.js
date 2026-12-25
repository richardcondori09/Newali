const Pagination = {
    render(totalItems, itemsPerPage) {
        const totalPages = Math.ceil(totalItems / itemsPerPage);
        if (totalPages <= 1) return '';

        if (AppState.paginaActual > totalPages) AppState.paginaActual = totalPages;
        if (AppState.paginaActual < 1) AppState.paginaActual = 1;

        let html = '<nav class="mt-5 mb-5" aria-label="Navegación"><ul class="pagination justify-content-center custom-pagination">';

        const prevDisabled = AppState.paginaActual === 1 ? 'disabled' : '';
        html += `<li class="page-item ${prevDisabled}">
            <a class="page-link" onclick="${prevDisabled ? '' : `Pagination.irA(${AppState.paginaActual - 1})`}">
                <i class="bi bi-chevron-left"></i>
            </a>
        </li>`;

        let rango = [1];
        for (let i = AppState.paginaActual - 2; i <= AppState.paginaActual + 2; i++) {
            if (i > 1 && i < totalPages) rango.push(i);
        }
        if (totalPages > 1) rango.push(totalPages);
        rango = [...new Set(rango)].sort((a, b) => a - b);

        let prev = 0;
        for (const p of rango) {
            if (prev > 0 && p - prev > 1) {
                html += `<li class="page-item disabled"><a class="page-link">...</a></li>`;
            }
            const active = p === AppState.paginaActual ? 'active' : '';
            html += `<li class="page-item ${active}">
                <a class="page-link" onclick="Pagination.irA(${p})">${p}</a>
            </li>`;
            prev = p;
        }

        const nextDisabled = AppState.paginaActual === totalPages ? 'disabled' : '';
        html += `<li class="page-item ${nextDisabled}">
            <a class="page-link" onclick="${nextDisabled ? '' : `Pagination.irA(${AppState.paginaActual + 1})`}">
                <i class="bi bi-chevron-right"></i>
            </a>
        </li>`;

        html += '</ul></nav>';
        return html;
    },

    irA(pagina) {
        AppState.paginaActual = pagina;
        Router.renderVista();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
};
