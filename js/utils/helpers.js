function debounce(fn, delay) {
    let timer;
    return function (...args) {
        clearTimeout(timer);
        timer = setTimeout(() => fn.apply(this, args), delay);
    };
}

function formatearFecha(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    });
}

function obtenerTipoAnime(animeAPI) {
    if (!animeAPI) return null;
    const type = animeAPI.type;
    if (type === 'Movie') return CONFIG.TIPOS.PELICULA;
    return CONFIG.TIPOS.ANIME;
}

function obtenerStatusTag(status) {
    switch (status) {
        case CONFIG.STATUS_API.EN_EMISION:
            return { label: 'En Emisión', class: 'tag-emision', icon: 'bi-broadcast' };
        case CONFIG.STATUS_API.FINALIZADO:
            return { label: 'Finalizado', class: 'tag-finalizado', icon: 'bi-check-circle' };
        case CONFIG.STATUS_API.PROXIMAMENTE:
            return { label: 'Próximamente', class: 'tag-nueva-temp', icon: 'bi-stars' };
        default:
            return null;
    }
}

function obtenerMetaTexto(anime) {
    if (!anime) return '';
    const partes = [];
    if (anime.tipo === CONFIG.TIPOS.PELICULA) partes.push('PELÍCULA');
    else if (anime.tipo) partes.push('ANIME');
    if (anime.anio) partes.push(anime.anio);
    if (anime.episodios) partes.push(`${anime.episodios} eps`);
    return partes.join(' ');
}

function obtenerTipoTag(tipo) {
    if (tipo === CONFIG.TIPOS.ANIME) {
        return { label: 'Anime', class: 'tag-anime', icon: 'bi-tv' };
    }
    if (tipo === CONFIG.TIPOS.PELICULA) {
        return { label: 'Película', class: 'tag-pelicula', icon: 'bi-film' };
    }
    return null;
}

function generarEstrellas(rating, max = 10) {
    let html = '';
    for (let i = 1; i <= max; i++) {
        if (i <= rating) {
            html += '<i class="bi bi-star-fill estrella-llena"></i>';
        } else if (i - 0.5 <= rating) {
            html += '<i class="bi bi-star-half estrella-llena"></i>';
        } else {
            html += '<i class="bi bi-star estrella-vacia"></i>';
        }
    }
    return html;
}
