const ConfirmModal = {
    onConfirm: null,

    mostrar({ titulo, cuerpoHTML, okTexto, okClase = 'confirm-ok-primary', onConfirm }) {
        document.getElementById('confirmModalTitulo').textContent = titulo;
        document.getElementById('confirmModalBody').innerHTML = cuerpoHTML;
        const okBtn = document.getElementById('confirmOkBtn');
        okBtn.innerHTML = okTexto;
        okBtn.className = `btn confirm-ok ${okClase}`;
        this.onConfirm = onConfirm;
        document.getElementById('confirmModal').style.display = 'flex';
    },

    cerrar() {
        document.getElementById('confirmModal').style.display = 'none';
        this.onConfirm = null;
    },

    confirmar() {
        const cb = this.onConfirm;
        this.cerrar();
        if (cb) cb();
    },

    mostrarAgregar(anime, onConfirm) {
        const metaTexto = obtenerMetaTexto({
            tipo: obtenerTipoAnime(anime),
            anio: anime.year || null,
            episodios: anime.episodes || null
        });
        const statusTag = obtenerStatusTag(anime.status);
        const posterUrl = anime.images?.jpg?.large_image_url || anime.images?.jpg?.image_url || '';

        const cuerpoHTML = `
            <div class="confirm-preview-card">
                <img src="${posterUrl}" class="confirm-preview-poster" alt="poster">
                <div class="confirm-preview-info">
                    <div class="confirm-preview-title">${anime.title}</div>
                    ${metaTexto ? `<div class="anime-meta">${metaTexto}</div>` : ''}
                    ${statusTag ? `<span class="tag ${statusTag.class}"><i class="bi ${statusTag.icon}"></i> ${statusTag.label}</span>` : ''}
                </div>
            </div>
            <p class="confirm-text">Se agregará a tu lista como <strong>Pendiente</strong>.</p>
        `;

        this.mostrar({
            titulo: 'Agregar a tu lista',
            cuerpoHTML,
            okTexto: '<i class="bi bi-plus-lg"></i> Agregar',
            onConfirm
        });
    },

    mostrarEliminar(anime, onConfirm) {
        const metaTexto = obtenerMetaTexto(anime);

        const cuerpoHTML = `
            <div class="confirm-preview-card">
                <img src="${anime.imagen || ''}" class="confirm-preview-poster" alt="poster">
                <div class="confirm-preview-info">
                    <div class="confirm-preview-title">${anime.titulo}</div>
                    ${metaTexto ? `<div class="anime-meta">${metaTexto}</div>` : ''}
                    ${anime.rating ? `<div class="confirm-preview-rating"><i class="bi bi-star-fill text-warning"></i> ${anime.rating}</div>` : ''}
                </div>
            </div>
            <p class="confirm-text">Se eliminará de tu lista. Esta acción no se puede deshacer.</p>
        `;

        this.mostrar({
            titulo: 'Eliminar anime',
            cuerpoHTML,
            okTexto: '<i class="bi bi-trash"></i> Eliminar',
            okClase: 'confirm-ok-danger',
            onConfirm
        });
    }
};
