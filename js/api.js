const API = {
    async _fetch(url) {
        let res = await fetch(url);

        if (res.status === 429) {
            const retryAfter = parseInt(res.headers.get('Retry-After') || '2', 10);
            await new Promise(r => setTimeout(r, retryAfter * 1000));
            res = await fetch(url);
        }

        if (!res.ok) {
            throw new Error(`API Error: ${res.status}`);
        }

        return res.json();
    },

    async buscarAnime(query, limit = 5) {
        const data = await this._fetch(`${CONFIG.API_BASE}/anime?q=${encodeURIComponent(query)}&limit=${limit}`);
        return data.data || [];
    },

    async _graphqlAnilist(graphqlQuery, variables) {
        const response = await fetch('https://graphql.anilist.co', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ query: graphqlQuery, variables })
        });

        if (!response.ok) {
            throw new Error(`Anilist API Error: ${response.status}`);
        }

        return response.json();
    },

    _mapMedia(anime) {
        return {
            mal_id: anime.idMal || anime.id,
            title: anime.title.romaji || anime.title.english || 'Sin titulo',
            year: anime.seasonYear,
            episodes: anime.episodes || null,
            type: anime.format === 'MOVIE' ? 'Movie' : 'TV',
            images: {
                jpg: {
                    small_image_url: anime.coverImage?.medium || null,
                    large_image_url: anime.coverImage?.large || null,
                    image_url: anime.coverImage?.medium || null
                }
            },
            status: this._mapAnilistStatus(anime.status)
        };
    },

    async buscarAnimeAnilist(query, limit = 5) {
        const graphqlQuery = `
            query ($search: String, $perPage: Int) {
                Page(page: 1, perPage: $perPage) {
                    media(search: $search, type: ANIME) {
                        id
                        idMal
                        title {
                            romaji
                            english
                        }
                        seasonYear
                        episodes
                        format
                        coverImage {
                            large
                            medium
                        }
                        status
                    }
                }
            }
        `;

        const json = await this._graphqlAnilist(graphqlQuery, { search: query, perPage: limit });
        const media = json.data.Page.media || [];
        return media.map(anime => this._mapMedia(anime));
    },

    _mapAnilistStatus(status) {
        const mapping = {
            'RELEASING': 'Currently Airing',
            'FINISHED': 'Finished Airing',
            'NOT_YET_RELEASED': 'Not yet aired',
            'CANCELLED': 'Cancelled',
            'HIATUS': 'Hiatus'
        };
        return mapping[status] || null;
    },

    _seasonActual(fecha = new Date()) {
        const mes = fecha.getMonth();
        const anio = fecha.getFullYear();
        if (mes === 11) return { season: 'WINTER', year: anio + 1 };
        if (mes <= 1) return { season: 'WINTER', year: anio };
        if (mes <= 4) return { season: 'SPRING', year: anio };
        if (mes <= 7) return { season: 'SUMMER', year: anio };
        return { season: 'FALL', year: anio };
    },

    _seasonOffset(actual, offset) {
        const orden = ['WINTER', 'SPRING', 'SUMMER', 'FALL'];
        let idx = orden.indexOf(actual.season) + offset;
        let year = actual.year;
        while (idx < 0) { idx += 4; year--; }
        while (idx > 3) { idx -= 4; year++; }
        return { season: orden[idx], year };
    },

    async _fetchSeasonPages(seasonObj, statuses, sort) {
        const graphqlQuery = `
            query ($page: Int, $perPage: Int, $season: MediaSeason, $seasonYear: Int, $statuses: [MediaStatus], $sort: [MediaSort]) {
                Page(page: $page, perPage: $perPage) {
                    pageInfo {
                        hasNextPage
                    }
                    media(season: $season, seasonYear: $seasonYear, type: ANIME, status_in: $statuses, sort: $sort, isAdult: false) {
                        id
                        idMal
                        title {
                            romaji
                            english
                        }
                        seasonYear
                        episodes
                        format
                        coverImage {
                            large
                            medium
                        }
                        status
                    }
                }
            }
        `;

        const resultados = [];
        let page = 1;
        let hasNext = true;
        while (hasNext && page <= 10) {
            const json = await this._graphqlAnilist(graphqlQuery, {
                page,
                perPage: 50,
                season: seasonObj.season,
                seasonYear: seasonObj.year,
                statuses,
                sort: [sort]
            });
            const media = json.data?.Page?.media || [];
            resultados.push(...media.map(anime => this._mapMedia(anime)));
            hasNext = json.data?.Page?.pageInfo?.hasNextPage || false;
            page++;
        }
        return resultados;
    },

    async obtenerTemporadaAnilist(tab = 'emision') {
        const actual = this._seasonActual();
        const seasons = tab === 'proximamente'
            ? [actual, this._seasonOffset(actual, 1)]
            : [this._seasonOffset(actual, -1), actual];
        const statuses = tab === 'proximamente'
            ? ['NOT_YET_RELEASED']
            : ['RELEASING', 'FINISHED'];
        const sort = tab === 'proximamente' ? 'START_DATE' : 'POPULARITY_DESC';

        const vistos = new Set();
        const todos = [];
        for (const seasonObj of seasons) {
            const porSeason = await this._fetchSeasonPages(seasonObj, statuses, sort);
            for (const anime of porSeason) {
                if (vistos.has(anime.mal_id)) continue;
                vistos.add(anime.mal_id);
                todos.push(anime);
            }
        }
        return todos;
    },

    async obtenerEpisodios(malId, page = 1) {
        const data = await this._fetch(`${CONFIG.API_BASE}/anime/${malId}/episodes?page=${page}`);
        return {
            episodios: data.data || [],
            pagination: data.pagination
        };
    },

    async obtenerAnime(malId) {
        const data = await this._fetch(`${CONFIG.API_BASE}/anime/${malId}/full`);
        return data.data;
    },

    async obtenerThemesJikan(malId) {
        const data = await this._fetch(`${CONFIG.API_BASE}/anime/${malId}/full`);
        return {
            openings: data.data?.theme?.openings || [],
            endings: data.data?.theme?.endings || []
        };
    },

    async obtenerThemesAnimeThemes(animeName) {
        try {
            const url = `https://api.animethemes.moe/anime?filter[name]=${encodeURIComponent(animeName)}&include=animethemes.song.artists,animethemes.animethemeentries.videos`;
            const response = await fetch(url);
            
            if (!response.ok) return [];
            
            const json = await response.json();
            const anime = json.anime?.[0];
            if (!anime || !anime.animethemes) return [];

            return anime.animethemes.map(theme => {
                const artist = theme.song?.artists?.[0]?.name || null;
                const video = theme.animethemeentries?.[0]?.videos?.[0]?.link || null;
                
                return {
                    type: theme.type,
                    sequence: theme.sequence,
                    title: theme.song?.title || 'Desconocido',
                    artist: artist,
                    episodes: theme.animethemeentries?.[0]?.episodes || null,
                    videoUrl: video
                };
            });
        } catch (e) {
            console.error('AnimeThemes error:', e);
            return [];
        }
    },

    parsearThemeJikan(texto, tipo) {
        const regex = /^(\d+):\s+"(.+?)"\s+by\s+(.+?)(?:\s+\((.+)\))?$/;
        const match = texto.match(regex);
        
        if (!match) return null;
        
        return {
            sequence: parseInt(match[1]),
            title: match[2],
            artist: match[3],
            episodes: match[4] || null,
            type: tipo
        };
    }
};
