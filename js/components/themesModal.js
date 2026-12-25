const ThemesModal = {
    currentMalId: null,
    currentAnimeName: null,

    abrir(malId, animeName) {
        const modal = document.getElementById('themesModal');
        if (!modal) return;

        this.currentMalId = malId;
        this.currentAnimeName = animeName;
        modal.style.display = 'flex';
        this.cargarThemes(malId, animeName);
    },

    cerrar() {
        const modal = document.getElementById('themesModal');
        if (modal) modal.style.display = 'none';
    },

    async cargarThemes(malId, animeName) {
        const content = document.getElementById('themesContent');
        if (!content) return;

        content.innerHTML = '<div class="themes-loading">Cargando anisongs...</div>';

        try {
            const [jikanThemes, animeThemesVideos, youtubeLinks, themesManuales] = await Promise.all([
                API.obtenerThemesJikan(malId).catch(() => ({ openings: [], endings: [] })),
                API.obtenerThemesAnimeThemes(animeName).catch(() => []),
                Promise.resolve(Storage.cargarYouTubeLinks(malId)),
                Promise.resolve(Storage.cargarThemesManuales(malId))
            ]);

            const themesCombinados = this.combinarThemes(jikanThemes, animeThemesVideos, youtubeLinks, themesManuales);
            this.renderThemes(themesCombinados, malId);
        } catch (e) {
            console.error('Error cargando anisongs:', e);
            const themesManuales = Storage.cargarThemesManuales(malId);
            this.renderThemes(themesManuales.map(t => ({ ...t, esManual: true })), malId);
        }
    },

    combinarThemes(jikanThemes, animeThemesVideos, youtubeLinks, themesManuales) {
        const themes = [];

        jikanThemes.openings.forEach(texto => {
            const parsed = API.parsearThemeJikan(texto, 'OP');
            if (parsed) {
                const key = `OP${parsed.sequence}`;
                const videoTheme = animeThemesVideos.find(v => v.type === 'OP' && v.sequence === parsed.sequence);
                
                themes.push({
                    key: key,
                    type: 'OP',
                    sequence: parsed.sequence,
                    title: parsed.title,
                    artist: parsed.artist,
                    episodes: parsed.episodes,
                    videoSource: videoTheme?.videoUrl ? 'animethemes' : (youtubeLinks[key] ? 'youtube' : null),
                    videoUrl: videoTheme?.videoUrl || youtubeLinks[key] || null,
                    esManual: false
                });
            }
        });

        jikanThemes.endings.forEach(texto => {
            const parsed = API.parsearThemeJikan(texto, 'ED');
            if (parsed) {
                const key = `ED${parsed.sequence}`;
                const videoTheme = animeThemesVideos.find(v => v.type === 'ED' && v.sequence === parsed.sequence);
                
                themes.push({
                    key: key,
                    type: 'ED',
                    sequence: parsed.sequence,
                    title: parsed.title,
                    artist: parsed.artist,
                    episodes: parsed.episodes,
                    videoSource: videoTheme?.videoUrl ? 'animethemes' : (youtubeLinks[key] ? 'youtube' : null),
                    videoUrl: videoTheme?.videoUrl || youtubeLinks[key] || null,
                    esManual: false
                });
            }
        });

        themesManuales.forEach(theme => {
            themes.push({
                ...theme,
                esManual: true
            });
        });

        return themes.sort((a, b) => {
            const typeOrder = { 'OP': 0, 'ED': 1, 'OST': 2 };
            if (a.type !== b.type) return (typeOrder[a.type] || 3) - (typeOrder[b.type] || 3);
            return a.sequence - b.sequence;
        });
    },

    renderThemes(themes, malId) {
        const content = document.getElementById('themesContent');
        if (!content) return;

        const openings = themes.filter(t => t.type === 'OP');
        const endings = themes.filter(t => t.type === 'ED');
        const osts = themes.filter(t => t.type === 'OST');

        let html = '<div class="themes-help"><small><i class="bi bi-info-circle"></i> Si un video de YouTube no reproduce, usa el boton "Abrir en YouTube" para verlo directamente.</small></div>';

        if (openings.length > 0) {
            html += '<h5 class="themes-section-title"><i class="bi bi-play-circle"></i> Openings</h5>';
            html += '<div class="themes-list">';
            openings.forEach(theme => {
                html += this.renderThemeItem(theme, malId);
            });
            html += '</div>';
        }

        if (endings.length > 0) {
            html += '<h5 class="themes-section-title mt-3"><i class="bi bi-stop-circle"></i> Endings</h5>';
            html += '<div class="themes-list">';
            endings.forEach(theme => {
                html += this.renderThemeItem(theme, malId);
            });
            html += '</div>';
        }

        if (osts.length > 0) {
            html += '<h5 class="themes-section-title mt-3"><i class="bi bi-music-note"></i> OST</h5>';
            html += '<div class="themes-list">';
            osts.forEach(theme => {
                html += this.renderThemeItem(theme, malId);
            });
            html += '</div>';
        }

        if (themes.length === 0) {
            html += '<div class="themes-empty">No hay anisongs disponibles para este anime</div>';
        }

        html += this.renderAddThemeForm(malId);

        content.innerHTML = html;
    },

    renderThemeItem(theme, malId) {
        const artist = theme.artist ? ` - ${theme.artist}` : '';
        const episodes = theme.episodes ? ` <small class="theme-episodes">(${theme.episodes})</small>` : '';
        const manualBadge = theme.esManual ? '<span class="theme-manual-badge">Manual</span>' : '';
        
        let videoButton = '';
        if (theme.videoSource === 'animethemes') {
            videoButton = `<button class="btn btn-sm btn-primary" onclick="ThemesModal.reproducirVideo('${theme.videoUrl}', '${theme.key}')"><i class="bi bi-play-fill"></i> Ver</button>`;
        } else if (theme.videoSource === 'youtube') {
            videoButton = `
                <button class="btn btn-sm btn-danger" onclick="ThemesModal.reproducirYouTube('${theme.videoUrl}', '${theme.key}')"><i class="bi bi-youtube"></i> Ver</button>
                <button class="btn btn-sm btn-outline-danger" onclick="ThemesModal.eliminarYouTube('${theme.key}', ${malId})" title="Eliminar link"><i class="bi bi-trash"></i></button>
            `;
        } else {
            videoButton = `<button class="btn btn-sm btn-outline-secondary" onclick="ThemesModal.mostrarInputYouTube('${theme.key}', ${malId})"><i class="bi bi-plus"></i> YouTube</button>`;
        }

        let deleteButton = '';
        if (theme.esManual) {
            deleteButton = `<button class="btn btn-sm btn-outline-danger" onclick="ThemesModal.eliminarThemeManual('${theme.key}', ${malId})" title="Eliminar theme"><i class="bi bi-x-circle"></i></button>`;
        }

        return `
            <div class="theme-item">
                <div class="theme-info">
                    <span class="theme-number">${theme.key}</span>
                    <span class="theme-title">"${theme.title}"${artist}</span>
                    ${episodes}
                    ${manualBadge}
                </div>
                <div class="theme-actions">
                    ${videoButton}
                    ${deleteButton}
                </div>
            </div>
        `;
    },

    reproducirVideo(videoUrl, themeKey) {
        const playerContainer = document.getElementById('videoPlayerContainer');
        if (!playerContainer) return;

        playerContainer.innerHTML = `
            <div class="video-player-wrapper">
                <video controls autoplay class="video-player">
                    <source src="${videoUrl}" type="video/webm">
                    Tu navegador no soporta el elemento de video.
                </video>
                <div class="mt-2 d-flex gap-2 justify-content-center">
                    <a href="${videoUrl}" target="_blank" class="btn btn-sm btn-outline-primary">
                        <i class="bi bi-box-arrow-up-right"></i> Abrir video
                    </a>
                    <button class="btn btn-sm btn-secondary" onclick="ThemesModal.cerrarPlayer()">Cerrar</button>
                </div>
            </div>
        `;
    },

    reproducirYouTube(youtubeUrl, themeKey) {
        const videoId = this.extractYouTubeId(youtubeUrl);
        if (!videoId) {
            mostrarNotificacion('Link de YouTube invalido. Usa un link completo como: https://youtube.com/watch?v=...', 'error');
            return;
        }

        const playerContainer = document.getElementById('videoPlayerContainer');
        if (!playerContainer) return;

        playerContainer.innerHTML = `
            <div class="video-player-wrapper">
                <iframe class="video-player" 
                        src="https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1" 
                        frameborder="0" 
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
                        allowfullscreen
                        referrerpolicy="strict-origin-when-cross-origin"></iframe>
                <div class="mt-2 d-flex gap-2 justify-content-center">
                    <a href="https://www.youtube.com/watch?v=${videoId}" target="_blank" class="btn btn-sm btn-outline-danger">
                        <i class="bi bi-box-arrow-up-right"></i> Abrir en YouTube
                    </a>
                    <button class="btn btn-sm btn-secondary" onclick="ThemesModal.cerrarPlayer()">Cerrar</button>
                </div>
            </div>
        `;
    },

    extractYouTubeId(url) {
        if (!url) return null;
        const regex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
        const match = url.match(regex);
        return match ? match[1] : null;
    },

    cerrarPlayer() {
        const playerContainer = document.getElementById('videoPlayerContainer');
        if (playerContainer) {
            playerContainer.innerHTML = '';
        }
    },

    mostrarInputYouTube(themeKey, malId) {
        const inputHtml = `
            <div class="youtube-input-container" id="youtubeInput_${themeKey}">
                <input type="text" class="form-control form-control-sm" placeholder="Link de YouTube..." id="youtubeUrl_${themeKey}">
                <button class="btn btn-sm btn-success" onclick="ThemesModal.guardarYouTube('${themeKey}', ${malId})">
                    <i class="bi bi-check"></i>
                </button>
                <button class="btn btn-sm btn-secondary" onclick="ThemesModal.cancelarInputYouTube('${themeKey}')">
                    <i class="bi bi-x"></i>
                </button>
            </div>
        `;

        const themeItem = event.target.closest('.theme-item');
        const actionsDiv = themeItem.querySelector('.theme-actions');
        actionsDiv.innerHTML = inputHtml;
    },

    cancelarInputYouTube(themeKey) {
        if (this.currentMalId && this.currentAnimeName) {
            this.cargarThemes(this.currentMalId, this.currentAnimeName);
        }
    },

    async guardarYouTube(themeKey, malId) {
        const input = document.getElementById(`youtubeUrl_${themeKey}`);
        if (!input) return;

        const url = input.value.trim();
        if (!url) {
            mostrarNotificacion('Ingresa un link valido', 'error');
            return;
        }

        const videoId = this.extractYouTubeId(url);
        if (!videoId) {
            mostrarNotificacion('Link de YouTube invalido', 'error');
            return;
        }

        const links = Storage.cargarYouTubeLinks(malId);
        links[themeKey] = url;
        Storage.guardarYouTubeLinks(malId, links);

        mostrarNotificacion('Link guardado', 'success');

        if (this.currentMalId && this.currentAnimeName) {
            await this.cargarThemes(this.currentMalId, this.currentAnimeName);
        }
    },

    async eliminarYouTube(themeKey, malId) {
        const links = Storage.cargarYouTubeLinks(malId);
        delete links[themeKey];
        Storage.guardarYouTubeLinks(malId, links);

        mostrarNotificacion('Link eliminado', 'success');

        if (this.currentMalId && this.currentAnimeName) {
            await this.cargarThemes(this.currentMalId, this.currentAnimeName);
        }
    },

    async eliminarThemeManual(themeKey, malId) {
        const themes = Storage.cargarThemesManuales(malId);
        const filtered = themes.filter(t => t.key !== themeKey);
        Storage.guardarThemesManuales(malId, filtered);

        mostrarNotificacion('Theme eliminado', 'success');

        if (this.currentMalId && this.currentAnimeName) {
            await this.cargarThemes(this.currentMalId, this.currentAnimeName);
        }
    },

    renderAddThemeForm(malId) {
        return `
            <div class="add-theme-section mt-4">
                <h5 class="themes-section-title"><i class="bi bi-plus-circle"></i> Agregar Anisong Manual</h5>
                <div class="add-theme-form">
                    <div class="add-theme-row">
                        <select id="addThemeType_${malId}" class="form-select form-select-sm">
                            <option value="OP">Opening</option>
                            <option value="ED">Ending</option>
                            <option value="OST">OST</option>
                        </select>
                        <input type="number" id="addThemeSeq_${malId}" class="form-control form-control-sm" placeholder="N°" min="1" value="1">
                        <input type="text" id="addThemeTitle_${malId}" class="form-control form-control-sm" placeholder="Titulo">
                        <input type="text" id="addThemeArtist_${malId}" class="form-control form-control-sm" placeholder="Artista">
                    </div>
                    <div class="add-theme-row mt-2">
                        <input type="text" id="addThemeYoutube_${malId}" class="form-control form-control-sm" placeholder="Link de YouTube (opcional)">
                        <button class="btn btn-sm btn-success" onclick="ThemesModal.agregarThemeManual(${malId})">
                            <i class="bi bi-plus"></i> Agregar
                        </button>
                    </div>
                </div>
            </div>
        `;
    },

    async agregarThemeManual(malId) {
        const type = document.getElementById(`addThemeType_${malId}`).value;
        const seq = parseInt(document.getElementById(`addThemeSeq_${malId}`).value) || 1;
        const title = document.getElementById(`addThemeTitle_${malId}`).value.trim();
        const artist = document.getElementById(`addThemeArtist_${malId}`).value.trim();
        const youtubeUrl = document.getElementById(`addThemeYoutube_${malId}`).value.trim();

        if (!title) {
            mostrarNotificacion('El titulo es obligatorio', 'error');
            return;
        }

        if (youtubeUrl) {
            const videoId = this.extractYouTubeId(youtubeUrl);
            if (!videoId) {
                mostrarNotificacion('Link de YouTube invalido', 'error');
                return;
            }
        }

        const key = `${type}${seq}`;
        const themes = Storage.cargarThemesManuales(malId);

        if (themes.some(t => t.key === key)) {
            const typeLabel = type === 'OP' ? 'Opening' : type === 'ED' ? 'Ending' : 'OST';
            mostrarNotificacion(`Ya existe un ${typeLabel} N°${seq}`, 'error');
            return;
        }

        const newTheme = {
            key: key,
            type: type,
            sequence: seq,
            title: title,
            artist: artist || null,
            episodes: null,
            videoSource: youtubeUrl ? 'youtube' : null,
            videoUrl: youtubeUrl || null
        };

        themes.push(newTheme);
        Storage.guardarThemesManuales(malId, themes);

        if (youtubeUrl) {
            const links = Storage.cargarYouTubeLinks(malId);
            links[key] = youtubeUrl;
            Storage.guardarYouTubeLinks(malId, links);
        }

        mostrarNotificacion('Theme agregado', 'success');

        if (this.currentMalId && this.currentAnimeName) {
            await this.cargarThemes(this.currentMalId, this.currentAnimeName);
        }
    }
};
