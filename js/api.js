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
                        coverImage {
                            large
                            medium
                        }
                        status
                    }
                }
            }
        `;

        const response = await fetch('https://graphql.anilist.co', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                query: graphqlQuery,
                variables: { search: query, perPage: limit }
            })
        });

        if (!response.ok) {
            throw new Error(`Anilist API Error: ${response.status}`);
        }

        const json = await response.json();
        const media = json.data.Page.media || [];

        return media.map(anime => ({
            mal_id: anime.idMal || anime.id,
            title: anime.title.romaji || anime.title.english || 'Sin titulo',
            year: anime.seasonYear,
            images: {
                jpg: {
                    small_image_url: anime.coverImage.medium,
                    large_image_url: anime.coverImage.large,
                    image_url: anime.coverImage.medium
                }
            },
            status: this._mapAnilistStatus(anime.status)
        }));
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

    async obtenerTemporadaActual(page = 1) {
        const data = await this._fetch(`${CONFIG.API_BASE}/seasons/now?page=${page}`);
        return {
            animes: data.data || [],
            pagination: data.pagination
        };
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
