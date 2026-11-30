/* DATACOLLABORATE UPC - LÓGICA FUNCIONAL UNIFICADA (MÓDULOS 1 AL 5) Sistema: Almacén persistente en localStorage + Desbloqueo por Rango (sin compras) */

/* 1. ALMACÉN CENTRAL PERSISTENTE (DataColaboratheStore) */
(function initDataColaboratheStore() {
    const STORAGE_KEY = 'DataColaboratheStore_v1';
    const ENROLLED_COURSE_CODES = ['CC204', 'CC302', 'CC215', 'MA205'];

    // Escalafón oficial de 5 Rangos Académicos (Karma acumulativo, nunca se gasta)
    const RANK_TIERS = [
        { level: 1, roman: 'I', name: 'Novato', minKarma: 0, frameId: 'basico' },
        { level: 2, roman: 'II', name: 'Apuntador', minKarma: 150, frameId: 'academico' },
        { level: 3, roman: 'III', name: 'Resuelve-Dudas', minKarma: 300, frameId: 'dorado' },
        { level: 4, roman: 'IV', name: 'Mentor de Cátedra', minKarma: 450, frameId: 'diamante' },
        { level: 5, roman: 'V', name: 'Emérito de Facultad', minKarma: 600, frameId: 'legendario' }
    ];

    // Catálogo oficial de los 5 Marcos Estéticos desbloqueables por Rango (HU-40)
    const WARDROBE_FRAMES = [
        {
            id: 'basico',
            name: 'Básico (Laurel Borgoña)',
            minKarma: 0,
            reqRankRoman: 'I',
            reqRankName: 'Novato',
            badgeIcon: '★',
            boxShadow: '0 0 0 3px #8B1E2D',
            previewBg: '#FDF2F4',
            desc: 'Marco institucional por defecto para miembros activos.'
        },
        {
            id: 'academico',
            name: 'Académico Esmeralda',
            minKarma: 150,
            reqRankRoman: 'II',
            reqRankName: 'Apuntador',
            badgeIcon: '🎓',
            boxShadow: '0 0 0 3px #006C4E, 0 0 10px rgba(0, 108, 78, 0.35)',
            previewBg: '#E6F8F1',
            desc: 'Se desbloquea al alcanzar el Rango II (150 Karma).'
        },
        {
            id: 'dorado',
            name: 'Cátedra Dorada',
            minKarma: 300,
            reqRankRoman: 'III',
            reqRankName: 'Resuelve-Dudas',
            badgeIcon: '🏆',
            boxShadow: '0 0 0 3px #D97706, 0 0 12px rgba(217, 119, 6, 0.45)',
            previewBg: '#FEF3C7',
            desc: 'Se desbloquea al alcanzar el Rango III (300 Karma).'
        },
        {
            id: 'diamante',
            name: 'Diamante Cuántico',
            minKarma: 450,
            reqRankRoman: 'IV',
            reqRankName: 'Mentor de Cátedra',
            badgeIcon: '💎',
            boxShadow: '0 0 0 3px #2563EB, 0 0 14px rgba(37, 99, 235, 0.45)',
            previewBg: '#DBEAFE',
            desc: 'Se desbloquea al alcanzar el Rango IV (450 Karma).'
        },
        {
            id: 'legendario',
            name: 'Legendario Salva-Ciclos',
            minKarma: 600,
            reqRankRoman: 'V',
            reqRankName: 'Emérito de Facultad',
            badgeIcon: '🔥',
            boxShadow: '0 0 0 3px #9333EA, 0 0 16px rgba(147, 51, 234, 0.55)',
            previewBg: '#F3E8FF',
            desc: 'Máximo rango estético de la comunidad UPC (600 Karma).'
        }
    ];

    function getRankForKarma(karma) {
        let current = RANK_TIERS[0];
        for (let i = 0; i < RANK_TIERS.length; i++) {
            if (karma >= RANK_TIERS[i].minKarma) current = RANK_TIERS[i];
        }
        return current;
    }

    function getNextRankForKarma(karma) {
        for (let i = 0; i < RANK_TIERS.length; i++) {
            if (karma < RANK_TIERS[i].minKarma) return RANK_TIERS[i];
        }
        return null;
    }

    function isFrameUnlocked(frameId, karma) {
        const frame = WARDROBE_FRAMES.find(f => f.id === frameId);
        if (!frame) return false;
        return karma >= frame.minKarma;
    }

    function createInitialSeedState() {
        const now = Date.now();
        const isoToday1 = new Date(now - 25 * 60 * 1000).toISOString();
        const isoToday2 = new Date(now - 2 * 60 * 60 * 1000).toISOString();
        const isoYesterday = new Date(now - 26 * 60 * 60 * 1000).toISOString();
        const isoThisWeek = new Date(now - 3 * 24 * 60 * 60 * 1000).toISOString();

        return {
            karma: 340,
            equippedFrame: 'basico',
            savedCourses: [],
            collections: [
                { id: 'ALL', name: 'Todos los guardados' },
                { id: 'Para el Parcial - Algoritmos', name: 'Para el Parcial - Algoritmos' },
                { id: 'Fórmulas & Resúmenes Rápidos', name: 'Fórmulas & Resúmenes Rápidos' },
                { id: 'Solucionarios PC Pasadas', name: 'Solucionarios PC Pasadas' }
            ],
            savedResources: [
                {
                    id: 'seed-saved-cc204-avl',
                    type: 'EXAMEN PASADO',
                    courseCode: 'CC204',
                    faculty: 'Facultad de Ingeniería',
                    title: 'Examen Parcial Resuelto y Comentado: Grafos, Árboles AVL y Hash Tables',
                    subtitle: 'Algoritmos y Estructuras de Datos • Casos de complejidad asintótica y balanceo de árboles',
                    votes: 184,
                    dateLabel: 'Hace 2 días',
                    collection: 'Para el Parcial - Algoritmos',
                    fileMeta: 'PDF • 4.2 MB',
                    note: 'Repasar rotación doble en árboles AVL antes del parcial.'
                },
                {
                    id: 'seed-saved-cc302-bcnf',
                    type: 'RESUMEN TEÓRICO',
                    courseCode: 'CC302',
                    faculty: 'Facultad de Ingeniería',
                    title: 'Guía Definitiva de Normalización de Base de Datos BCNF y Descomposición sin Pérdida',
                    subtitle: 'Diagramas relacionales y axiomas de Armstrong explicados paso a paso',
                    votes: 245,
                    dateLabel: '03/02/2026',
                    collection: 'Fórmulas & Resúmenes Rápidos',
                    fileMeta: 'PDF • 2.8 MB',
                    note: ''
                },
                {
                    id: 'seed-saved-cc215-posix',
                    type: 'SOLUCIONARIO',
                    courseCode: 'CC215',
                    faculty: 'Facultad de Ingeniería',
                    title: 'Solucionario Final: Concurrencia POSIX, Semáforos y Mutex en Lenguaje C',
                    subtitle: 'Casos prácticos: Productor-Consumidor y Filósofos Comensales',
                    votes: 112,
                    dateLabel: '18/01/2026',
                    collection: 'Solucionarios PC Pasadas',
                    fileMeta: 'Zip • 1.5 MB',
                    note: 'Repasar obligatoriamente la pregunta 3 de sincronización de hilos para el examen final.'
                },
                {
                    id: 'seed-saved-ma263-polares',
                    type: 'APUNTES',
                    courseCode: 'MA263',
                    faculty: 'Facultad de Ingeniería',
                    title: 'Explicación Integral Doble por Partes y Coordenadas Polares (Paso a Paso con 6 Ejercicios)',
                    subtitle: 'Cálculo Multivariable • Teorema de Fubini & Jacobiano',
                    votes: 184,
                    dateLabel: '05/01/2026',
                    collection: 'Fórmulas & Resúmenes Rápidos',
                    fileMeta: 'Video • 8.4 MB',
                    note: ''
                }
            ],
            historyItems: [
                {
                    id: 'seed-hist-1',
                    category: 'VIEW_RESOURCE',
                    createdAt: isoToday1,
                    badge: 'RECURSO VISTO',
                    courseCode: 'CC204',
                    faculty: 'Facultad de Ingeniería',
                    title: 'Examen Parcial Resuelto y Comentado: Grafos, Árboles AVL y Hash Tables',
                    subtitle: 'Algoritmos y Estructuras de Datos',
                    votes: 184,
                    targetUrl: 'visor.html'
                },
                {
                    id: 'seed-hist-2',
                    category: 'VOTE',
                    createdAt: isoToday2,
                    badge: 'UPVOTE (+5 KARMA)',
                    courseCode: 'CC302',
                    faculty: 'Facultad de Ingeniería',
                    title: 'Guía Definitiva de Normalización de Base de Datos BCNF y Descomposición sin Pérdida',
                    subtitle: 'Bases de Datos Avanzadas',
                    votes: 245,
                    targetUrl: 'visor.html'
                },
                {
                    id: 'seed-hist-3',
                    category: 'VIEW_RESOURCE',
                    createdAt: isoYesterday,
                    badge: 'SOLUCIONARIO VISTO',
                    courseCode: 'CC215',
                    faculty: 'Facultad de Ingeniería',
                    title: 'Solucionario Final: Concurrencia POSIX, Semáforos y Mutex en Lenguaje C',
                    subtitle: 'Sistemas Operativos',
                    votes: 112,
                    targetUrl: 'visor.html'
                },
                {
                    id: 'seed-hist-4',
                    category: 'RANK_UP',
                    createdAt: isoThisWeek,
                    badge: 'RANGO III DESBLOQUEADO',
                    courseCode: 'PERFIL',
                    faculty: 'Escalafón de Rango UPC',
                    title: 'Ascenso a Rango III: Resuelve-Dudas (300 pts)',
                    subtitle: 'Marco "Cátedra Dorada" desbloqueado en tu Armario Estético',
                    votes: 340,
                    targetUrl: 'perfil.html'
                }
            ]
        };
    }

    let memoryFallbackState = null;

    function escapeHTML(value) {
        if (value === null || value === undefined) return '';
        return String(value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function showGlobalToast(message, icon = 'check_circle') {
        const container = document.getElementById('toast-container');
        if (!container) return;

        const toast = document.createElement('div');
        toast.className = 'toast-message';

        const iconEl = document.createElement('span');
        iconEl.className = 'material-symbols-outlined';
        iconEl.style.color = 'var(--color-secondary-light)';
        iconEl.setAttribute('aria-hidden', 'true');
        iconEl.textContent = icon;

        const textEl = document.createElement('span');
        textEl.textContent = message;

        toast.append(iconEl, textEl);
        container.appendChild(toast);
        setTimeout(() => toast.remove(), 3400);
    }

    function validateAndNormalizeState(rawObj) {
        const seed = createInitialSeedState();
        if (!rawObj || typeof rawObj !== 'object' || Array.isArray(rawObj)) {
            return seed;
        }

        const karmaNum = Number(rawObj.karma);
        const normalizedKarma = Number.isFinite(karmaNum) ? Math.max(0, Math.floor(karmaNum)) : seed.karma;

        const equippedFrame = (typeof rawObj.equippedFrame === 'string' && isFrameUnlocked(rawObj.equippedFrame, normalizedKarma))
            ? rawObj.equippedFrame
            : 'basico';

        const collections = Array.isArray(rawObj.collections) && rawObj.collections.length > 0
            ? rawObj.collections.filter(c => c && typeof c.id === 'string' && typeof c.name === 'string')
            : seed.collections;
        if (!collections.some(c => c.id === 'ALL')) {
            collections.unshift({ id: 'ALL', name: 'Todos los guardados' });
        }

        const savedCourses = Array.isArray(rawObj.savedCourses)
            ? rawObj.savedCourses.filter(c => c && typeof c.code === 'string' && typeof c.title === 'string' && !ENROLLED_COURSE_CODES.includes(c.code))
            : [];

        const savedResources = Array.isArray(rawObj.savedResources)
            ? rawObj.savedResources
                .filter(r => r && typeof r === 'object' && typeof r.id === 'string' && typeof r.title === 'string' && !r.id.startsWith('course-'))
                .map(r => Object.assign({
                    type: 'APUNTES',
                    courseCode: 'MA263',
                    faculty: 'Facultad de Ingeniería',
                    subtitle: '',
                    votes: 0,
                    dateLabel: 'Guardado',
                    collection: 'Fórmulas & Resúmenes Rápidos',
                    fileMeta: 'Recurso académico',
                    note: ''
                }, r))
            : seed.savedResources;

        const historyItems = Array.isArray(rawObj.historyItems)
            ? rawObj.historyItems
                .filter(h => h && typeof h === 'object' && typeof h.id === 'string' && typeof h.title === 'string')
                .map(h => {
                    const validDate = h.createdAt && !Number.isNaN(Date.parse(h.createdAt))
                        ? h.createdAt
                        : new Date().toISOString();
                    return Object.assign({
                        category: 'VIEW_RESOURCE',
                        createdAt: validDate,
                        badge: 'ACTIVIDAD',
                        courseCode: 'MA263',
                        faculty: 'DataCollaborate UPC',
                        subtitle: '',
                        votes: 0,
                        targetUrl: 'visor.html'
                    }, h, { createdAt: validDate });
                })
            : seed.historyItems;

        return {
            karma: normalizedKarma,
            equippedFrame,
            savedCourses,
            collections,
            savedResources,
            historyItems
        };
    }

    function computeDateGroupLabel(isoString) {
        const itemDate = new Date(isoString);
        if (Number.isNaN(itemDate.getTime())) return 'ESTA SEMANA';

        const now = new Date();
        const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const startOfYesterday = new Date(startOfToday.getTime() - 24 * 60 * 60 * 1000);
        const startOfWeekWindow = new Date(startOfToday.getTime() - 7 * 24 * 60 * 60 * 1000);

        const months = ['ENERO', 'FEBRERO', 'MARZO', 'ABRIL', 'MAYO', 'JUNIO', 'JULIO', 'AGOSTO', 'SEPTIEMBRE', 'OCTUBRE', 'NOVIEMBRE', 'DICIEMBRE'];

        if (itemDate >= startOfToday) {
            return `HOY — ${now.getDate()} DE ${months[now.getMonth()]} ${now.getFullYear()}`;
        }
        if (itemDate >= startOfYesterday) {
            return `AYER — ${startOfYesterday.getDate()} DE ${months[startOfYesterday.getMonth()]} ${startOfYesterday.getFullYear()}`;
        }
        if (itemDate >= startOfWeekWindow) {
            return 'ESTA SEMANA';
        }
        return 'ANTERIORES';
    }

    function formatHourHHMM(isoString) {
        const d = new Date(isoString);
        if (Number.isNaN(d.getTime())) return '12:00';
        return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    }

    function formatRelativeAgo(isoString) {
        const d = new Date(isoString);
        if (Number.isNaN(d.getTime())) return 'Reciente';
        const diffSec = Math.max(0, Math.floor((Date.now() - d.getTime()) / 1000));
        if (diffSec < 60) return 'Hace unos segundos';
        const diffMin = Math.floor(diffSec / 60);
        if (diffMin < 60) return `Hace ${diffMin} min`;
        const diffHrs = Math.floor(diffMin / 60);
        if (diffHrs < 24) return `Hace ${diffHrs} h`;
        const diffDays = Math.floor(diffHrs / 24);
        return `Hace ${diffDays} día${diffDays > 1 ? 's' : ''}`;
    }

    const DataColaboratheStore = {
        STORAGE_KEY,
        RANK_TIERS,
        WARDROBE_FRAMES,
        escapeHTML,
        showGlobalToast,
        getRankForKarma,
        getNextRankForKarma,
        isFrameUnlocked,
        computeDateGroupLabel,
        formatHourHHMM,
        formatRelativeAgo,

        getState() {
            try {
                const raw = localStorage.getItem(STORAGE_KEY);
                if (raw === null) {
                    const initial = createInitialSeedState();
                    try {
                        localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
                    } catch (writeErr) {
                        memoryFallbackState = initial;
                    }
                    return initial;
                }
                const parsed = JSON.parse(raw);
                const validated = validateAndNormalizeState(parsed);
                memoryFallbackState = validated;
                return validated;
            } catch (err) {
                if (memoryFallbackState) return validateAndNormalizeState(memoryFallbackState);
                const fallback = createInitialSeedState();
                memoryFallbackState = fallback;
                return fallback;
            }
        },

        saveState(nextState) {
            const normalized = validateAndNormalizeState(nextState);
            memoryFallbackState = normalized;
            try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
            } catch (err) {
                // Fallback seguro en memoria
            }
            this.syncGlobalUI();
            return normalized;
        },

        getKarma() {
            return this.getState().karma;
        },

        recordActivity(activityObj) {
            if (!activityObj || !activityObj.title) return;
            const state = this.getState();
            state.historyItems.unshift({
                id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                category: activityObj.category || 'VIEW_RESOURCE',
                createdAt: new Date().toISOString(),
                badge: activityObj.badge || 'ACTIVIDAD',
                courseCode: activityObj.courseCode || 'MA263',
                faculty: activityObj.faculty || 'DataCollaborate UPC',
                title: String(activityObj.title),
                subtitle: String(activityObj.subtitle || ''),
                votes: Number.isFinite(Number(activityObj.votes)) ? Number(activityObj.votes) : state.karma,
                targetUrl: activityObj.targetUrl || 'visor.html'
            });
            this.saveState(state);
        },

        addKarma(delta, activityMeta = null) {
            const state = this.getState();
            const oldRank = getRankForKarma(state.karma);
            const numDelta = Number(delta) || 0;
            const nextKarma = Math.max(0, state.karma + numDelta);
            state.karma = nextKarma;
            const newRank = getRankForKarma(nextKarma);

            if (activityMeta && typeof activityMeta === 'object' && activityMeta.title) {
                state.historyItems.unshift({
                    id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                    category: activityMeta.category || 'VOTE',
                    createdAt: new Date().toISOString(),
                    badge: activityMeta.badge || (numDelta >= 0 ? `+${numDelta} KARMA` : `${numDelta} KARMA`),
                    courseCode: activityMeta.courseCode || 'MA263',
                    faculty: activityMeta.faculty || 'Comunidad UPC',
                    title: String(activityMeta.title),
                    subtitle: String(activityMeta.subtitle || `Karma acumulado: ${nextKarma} pts`),
                    votes: Number.isFinite(Number(activityMeta.votes)) ? Number(activityMeta.votes) : nextKarma,
                    targetUrl: activityMeta.targetUrl || 'visor.html'
                });
            }

            // Si subió de rango, registrar hito y notificar desbloqueo de marco sin gastar Karma
            if (newRank.level > oldRank.level) {
                const unlockedFrame = WARDROBE_FRAMES.find(f => f.id === newRank.frameId);
                state.historyItems.unshift({
                    id: `hist-rank-${Date.now()}`,
                    category: 'RANK_UP',
                    createdAt: new Date().toISOString(),
                    badge: `RANGO ${newRank.roman} DESBLOQUEADO`,
                    courseCode: 'PERFIL',
                    faculty: 'Escalafón de Rango UPC',
                    title: `¡Ascenso a Rango ${newRank.roman}: ${newRank.name}!`,
                    subtitle: unlockedFrame
                        ? `Nuevo marco "${unlockedFrame.name}" desbloqueado en tu Armario Estético`
                        : 'Nueva recompensa disponible en tu perfil',
                    votes: nextKarma,
                    targetUrl: 'perfil.html'
                });
                setTimeout(() => {
                    showGlobalToast(
                        `🏆 ¡Subiste a Rango ${newRank.roman}: ${newRank.name}! Marco "${unlockedFrame ? unlockedFrame.name : ''}" desbloqueado.`,
                        'emoji_events'
                    );
                }, 350);
            }

            this.saveState(state);
            return nextKarma;
        },

        // Equipa un marco ya desbloqueado por rango (jamás descuenta Karma)
        equipFrame(frameId) {
            const frame = WARDROBE_FRAMES.find(f => f.id === frameId);
            if (!frame) return { ok: false, msg: 'Marco no encontrado.' };

            const state = this.getState();
            if (!isFrameUnlocked(frameId, state.karma)) {
                return {
                    ok: false,
                    msg: `Requiere Rango ${frame.reqRankRoman}: ${frame.reqRankName} (${frame.minKarma} pts de Karma).`
                };
            }

            state.equippedFrame = frameId;
            state.historyItems.unshift({
                id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                category: 'EQUIP_FRAME',
                createdAt: new Date().toISOString(),
                badge: 'MARCO EQUIPADO',
                courseCode: 'PERFIL',
                faculty: 'Armario de Personalización',
                title: `Marco equipado en el perfil: ${frame.name}`,
                subtitle: `Recompensa de Rango ${frame.reqRankRoman} (sin costo de Karma)`,
                votes: state.karma,
                targetUrl: 'perfil.html'
            });

            this.saveState(state);
            return { ok: true, msg: `Marco "${frame.name}" equipado en tu perfil.` };
        },

        isEnrolledCourse(courseCode) {
         return ENROLLED_COURSE_CODES.includes(courseCode);
     },

     isCourseSaved(courseCode) {
         return this.getState().savedCourses.some(c => c.code === courseCode);
     },

     toggleSavedCourse(courseObj) {
         if (!courseObj || !courseObj.code) return false;
         if (ENROLLED_COURSE_CODES.includes(courseObj.code)) return false;

         const state = this.getState();
         const idx = state.savedCourses.findIndex(c => c.code === courseObj.code);
         let isNowSaved = false;

         if (idx >= 0) {
             state.savedCourses.splice(idx, 1);
         } else {
             state.savedCourses.unshift({
                 code: courseObj.code,
                 title: courseObj.title,
                 credits: courseObj.credits || 4
             });
             isNowSaved = true;
         }

         this.saveState(state);
         return isNowSaved;
     },

        isResourceSaved(resourceId) {
            if (!resourceId) return false;
            return this.getState().savedResources.some(r => r.id === resourceId);
        },

        toggleSavedResource(resourceObj) {
            if (!resourceObj || typeof resourceObj.id !== 'string') return false;
            const state = this.getState();
            const idx = state.savedResources.findIndex(r => r.id === resourceObj.id);
            let isNowSaved = false;

            if (idx >= 0) {
                const removed = state.savedResources[idx];
                state.savedResources.splice(idx, 1);
                state.historyItems.unshift({
                    id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                    category: 'REMOVE_SAVED',
                    createdAt: new Date().toISOString(),
                    badge: 'QUITADO DE GUARDADOS',
                    courseCode: removed.courseCode || 'MA263',
                    faculty: removed.faculty || 'Biblioteca Personal',
                    title: `Recurso eliminado de Guardados: ${removed.title}`,
                    subtitle: `Retirado de la colección ${removed.collection || 'General'}`,
                    votes: removed.votes || state.karma,
                    targetUrl: 'guardados.html'
                });
            } else {
                const newEntry = Object.assign({
                    id: resourceObj.id,
                    type: 'APUNTES',
                    courseCode: 'MA263',
                    faculty: 'Facultad de Ingeniería',
                    title: 'Recurso Académico UPC',
                    subtitle: 'Recurso guardado desde la plataforma',
                    votes: 142,
                    dateLabel: 'Guardado hoy',
                    collection: 'Fórmulas & Resúmenes Rápidos',
                    fileMeta: 'PDF • Verificado',
                    note: ''
                }, resourceObj);

                state.savedResources.unshift(newEntry);
                isNowSaved = true;

                state.historyItems.unshift({
                    id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                    category: 'SAVE_RESOURCE',
                    createdAt: new Date().toISOString(),
                    badge: 'GUARDADO EN BIBLIOTECA',
                    courseCode: newEntry.courseCode,
                    faculty: newEntry.faculty,
                    title: `Recurso guardado: ${newEntry.title}`,
                    subtitle: `Añadido a la colección "${newEntry.collection}"`,
                    votes: newEntry.votes,
                    targetUrl: 'guardados.html'
                });
            }

            this.saveState(state);
            return isNowSaved;
        },

        removeSavedById(id) {
            const state = this.getState();
            const target = state.savedResources.find(item => item.id === id);
            state.savedResources = state.savedResources.filter(item => item.id !== id);

            if (target) {
                state.historyItems.unshift({
                    id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                    category: 'REMOVE_SAVED',
                    createdAt: new Date().toISOString(),
                    badge: 'QUITADO DE GUARDADOS',
                    courseCode: target.courseCode || 'MA263',
                    faculty: target.faculty || 'Biblioteca Personal',
                    title: `Recurso eliminado de Guardados: ${target.title}`,
                    subtitle: 'Retirado desde Mis Guardados',
                    votes: target.votes || state.karma,
                    targetUrl: 'guardados.html'
                });
            }

            this.saveState(state);
        },

        addCollection(name) {
            const clean = String(name || '').trim();
            if (!clean) return false;
            const state = this.getState();
            if (!state.collections.some(c => c.name.toLowerCase() === clean.toLowerCase())) {
                state.collections.push({ id: clean, name: clean });
                this.saveState(state);
            }
            return true;
        },

        removeHistoryById(id) {
            const state = this.getState();
            state.historyItems = state.historyItems.filter(h => h.id !== id);
            this.saveState(state);
        },

        clearAllHistory() {
            const state = this.getState();
            state.historyItems = [];
            this.saveState(state);
        },

        syncGlobalUI() {
            const state = this.getState();
            const currentRank = getRankForKarma(state.karma);
            const nextRank = getNextRankForKarma(state.karma);
            const frame = WARDROBE_FRAMES.find(f => f.id === state.equippedFrame) || WARDROBE_FRAMES[0];

            // 1. Contadores de Karma
            const headerKarma = document.getElementById('global-karma-counter');
            if (headerKarma) headerKarma.textContent = String(state.karma);

            const profileKarma = document.getElementById('profile-karma-total');
            if (profileKarma) profileKarma.textContent = String(state.karma);

            const ladderKarma = document.getElementById('ladder-karma-label');
            if (ladderKarma) ladderKarma.textContent = `${state.karma} pts`;

            // 2. Progreso y Escalafón de Rango en perfil.html
            const rankBadge = document.getElementById('profile-rank-badge');
            if (rankBadge) rankBadge.textContent = `★ Rango ${currentRank.roman}: ${currentRank.name}`;

            const progressBar = document.getElementById('rank-progress-bar');
            if (progressBar) {
                const maxGoal = RANK_TIERS[RANK_TIERS.length - 1].minKarma;
                const pct = Math.min(100, Math.round((state.karma / maxGoal) * 100));
                progressBar.style.width = `${pct}%`;
            }

            const nextTargetEl = document.getElementById('rank-next-target-label');
            const remainingEl = document.getElementById('rank-points-remaining');
            if (nextTargetEl && remainingEl) {
                if (nextRank) {
                    nextTargetEl.textContent = `Siguiente: ${nextRank.name} (${nextRank.minKarma} pts)`;
                    remainingEl.textContent = `Faltan ${nextRank.minKarma - state.karma} pts`;
                } else {
                    nextTargetEl.textContent = 'Nivel máximo alcanzado';
                    remainingEl.textContent = '¡Emérito de Facultad!';
                }
            }

            const ladderList = document.getElementById('rank-ladder-list');
            if (ladderList) {
                ladderList.innerHTML = RANK_TIERS.map(tier => {
                    const isCurrent = tier.level === currentRank.level;
                    const isCompleted = tier.level < currentRank.level;
                    if (isCurrent) {
                        return `
              <li style="display: flex; justify-content: space-between; align-items: center; background: var(--color-primary-light); padding: 0.45rem 0.65rem; border-radius: var(--radius-sm); font-weight: 700; color: var(--color-primary);">
                <span>★ Rango ${tier.roman}: ${escapeHTML(tier.name)}</span>
                <span class="code-badge" style="font-size: 0.66rem;">ACTUAL</span>
              </li>
            `;
                    }
                    if (isCompleted) {
                        return `
              <li style="display: flex; justify-content: space-between; align-items: center;">
                <span>✅ Rango ${tier.roman}: ${escapeHTML(tier.name)}</span>
                <span style="color: var(--color-secondary); font-weight: 700; font-size: 0.74rem;">Completado</span>
              </li>
            `;
                    }
                    return `
            <li style="display: flex; justify-content: space-between; align-items: center; color: var(--text-muted);">
              <span>🔒 Rango ${tier.roman}: ${escapeHTML(tier.name)}</span>
              <span style="font-size: 0.74rem;">${tier.minKarma} pts</span>
            </li>
          `;
                }).join('');
            }

            const unlockedSummary = document.getElementById('wardrobe-unlocked-summary');
            if (unlockedSummary) {
                const unlockedCount = WARDROBE_FRAMES.filter(f => isFrameUnlocked(f.id, state.karma)).length;
                unlockedSummary.textContent = `${unlockedCount} de ${WARDROBE_FRAMES.length} marcos desbloqueados`;
            }

            // 3. Marco equipado en avatares (sin concatenar style repetidamente)
            document.querySelectorAll('.site-header .user-avatar, #profile-main-avatar').forEach(av => {
                av.style.boxShadow = frame.boxShadow;
                av.title = `Marco equipado: ${frame.name}`;
            });

            const badgeEl = document.getElementById('profile-equipped-badge');
            if (badgeEl) badgeEl.textContent = frame.badgeIcon;

            const activeFrameNameEl = document.getElementById('profile-active-frame-name');
            if (activeFrameNameEl) activeFrameNameEl.textContent = frame.name;

            // 4. Contador de Hábitos de Estudio en historial.html
            const consultedCountEl = document.getElementById('habits-consulted-count');
            if (consultedCountEl) {
                const viewsCount = state.historyItems.filter(
                    h => h.category === 'VIEW_RESOURCE' || h.category === 'VISIT_COURSE'
                ).length;
                consultedCountEl.textContent = String(60 + viewsCount);
            }
        }
    };

    window.DataColaboratheStore = DataColaboratheStore;
})();


/* 2. HEADER GLOBAL UNIFICADO (2 PESTAÑAS), DROPDOWNS Y BOTÓN FLOTANTE */
document.addEventListener('DOMContentLoaded', () => {
    const Store = window.DataColaboratheStore;
    const path = window.location.pathname.split('/').pop() || 'index.html';
    const isIndexPage = path === '' || path === 'index.html';

    const inicioGroup = ['index.html', 'curso.html', 'resultados.html', 'visor.html'];
    const comunidadGroup = ['comunidad.html', 'foro-curso.html', 'discusion.html'];

    const primaryNav = document.getElementById('primary-navigation');
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');

    // 2.1. Garantizar Header de exactamente 2 pestañas (INICIO y COMUNIDAD) en todas las páginas
    if (primaryNav && !isIndexPage) {
        const isInicio = inicioGroup.includes(path);
        const isComunidad = comunidadGroup.includes(path);
        primaryNav.innerHTML = `
      <a href="index.html" class="nav-tab ${isInicio ? 'active' : ''}" ${isInicio ? 'aria-current="page"' : ''}>INICIO</a>
      <a href="comunidad.html" class="nav-tab ${isComunidad ? 'active' : ''}" ${isComunidad ? 'aria-current="page"' : ''}>COMUNIDAD</a>
    `;
    }

    // 2.2. Menú móvil colapsable
    if (mobileMenuBtn && primaryNav) {
        mobileMenuBtn.addEventListener('click', () => {
            const isOpen = primaryNav.classList.toggle('mobile-open');
            mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
        });
    }

    // 2.3. Desplegables de Notificaciones (HU-02) y Perfil (HU-01)
    const notifBtn = document.getElementById('notif-trigger-btn');
    const notifDropdown = document.getElementById('notif-dropdown');
    const userMenuBtn = document.getElementById('user-menu-btn');
    const userDropdown = document.getElementById('user-dropdown');

    function closeAllDropdowns() {
        if (notifDropdown) notifDropdown.classList.remove('open');
        if (notifBtn) notifBtn.setAttribute('aria-expanded', 'false');
        if (userDropdown) userDropdown.classList.remove('open');
        if (userMenuBtn) userMenuBtn.setAttribute('aria-expanded', 'false');
    }

    if (notifBtn && notifDropdown) {
        notifBtn.addEventListener('click', e => {
            e.stopPropagation();
            const willOpen = !notifDropdown.classList.contains('open');
            closeAllDropdowns();
            if (willOpen) {
                notifDropdown.classList.add('open');
                notifBtn.setAttribute('aria-expanded', 'true');
            }
        });
    }

    if (userMenuBtn && userDropdown) {
        userMenuBtn.addEventListener('click', e => {
            e.stopPropagation();
            const willOpen = !userDropdown.classList.contains('open');
            closeAllDropdowns();
            if (willOpen) {
                userDropdown.classList.add('open');
                userMenuBtn.setAttribute('aria-expanded', 'true');
            }
        });
    }

    document.addEventListener('click', e => {
        const insideNotif = (notifDropdown && notifDropdown.contains(e.target)) || (notifBtn && notifBtn.contains(e.target));
        const insideUser = (userDropdown && userDropdown.contains(e.target)) || (userMenuBtn && userMenuBtn.contains(e.target));
        if (!insideNotif && !insideUser) closeAllDropdowns();
    });

    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') closeAllDropdowns();
    });

    document.getElementById('mark-all-read-btn')?.addEventListener('click', () => {
        document.querySelectorAll('.notification-item.unread').forEach(item => item.classList.remove('unread'));
        document.getElementById('notif-unread-dot')?.classList.add('hidden');
        const countPill = document.getElementById('notif-count-pill');
        if (countPill) countPill.textContent = '0';
        Store?.showGlobalToast('Todas las notificaciones fueron marcadas como leídas', 'done_all');
    });

    // Navegación única para los ítems del menú desplegable de usuario
    document.querySelectorAll('[data-menu-action]').forEach(btn => {
        btn.addEventListener('click', () => {
            const action = btn.dataset.menuAction;
            closeAllDropdowns();
            if (action === 'Mi Perfil') window.location.href = 'perfil.html';
            else if (action === 'Guardados') window.location.href = 'guardados.html';
            else if (action === 'Historial') window.location.href = 'historial.html';
            else if (action === 'Cerrar sesión') Store?.showGlobalToast('Sesión académica cerrada correctamente', 'logout');
        });
    });

    // Asegurar botón flotante "+ Subir nuevo material" en pantallas secundarias no comunitarias
    const skipUploadFab = ['subir-material.html', 'comunidad.html', 'foro-curso.html'];
    if (!skipUploadFab.includes(path) && !document.getElementById('fab-upload-btn')) {
        const fab = document.createElement('button');
        fab.type = 'button';
        fab.id = 'fab-upload-btn';
        fab.className = 'fab-upload';
        fab.setAttribute('aria-label', 'Subir nuevo material académico');
        fab.innerHTML = `
      <span class="material-symbols-outlined" aria-hidden="true">add</span>
      <span>Subir nuevo material</span>
    `;
        document.body.appendChild(fab);
    }

    // Sincronización visual inicial del Karma y Marco en el Header
    Store?.syncGlobalUI();
});


/* 3. MÓDULO 1: INICIO (DASHBOARD) Y CATÁLOGO GENERAL (index.html) */
document.addEventListener('DOMContentLoaded', () => {
    const Store = window.DataColaboratheStore;
    const homeView = document.getElementById('view-home');
    const catalogView = document.getElementById('view-catalog');
    if (!homeView && !catalogView) return;

    const showToast = (msg, icon) => Store?.showGlobalToast(msg, icon);
    const updateGlobalKarma = (delta, meta) => Store?.addKarma(delta, meta);

    const enrolledCourses = [
        {
            code: 'CC204',
            title: 'Algoritmos y Estructuras de Datos',
            accentClass: 'card-accent-burgundy',
            newCount: 4,
            tags: ['Resúmenes', 'Exámenes', 'Guías'],
            totalResources: 38
        },
        {
            code: 'CC302',
            title: 'Bases de Datos Avanzadas',
            accentClass: 'card-accent-emerald',
            newCount: 4,
            tags: ['Laboratorios', 'SQL/NoSQL', 'Diagramas'],
            totalResources: 29
        },
        {
            code: 'CC215',
            title: 'Sistemas Operativos',
            accentClass: 'card-accent-dark',
            newCount: 4,
            tags: ['POSIX Threads', 'Memoria Virtual'],
            totalResources: 45
        },
        {
            code: 'MA205',
            title: 'Estadística Aplicada I',
            accentClass: 'card-accent-amber',
            newCount: 4,
            tags: ['Modelos R', 'Distribuciones', 'Solucionarios'],
            totalResources: 52
        }
    ];

    const weeklyPublications = [
        {
            id: 'home-pub-1',
            courseCode: 'MA263',
            votes: 184,
            userVote: 0,
            formatLabel: 'YouTube • 42 min',
            formatClass: 'chip-youtube',
            course: 'MA263 - Cálculo II',
            faculty: 'Facultad de Ingeniería',
            title: 'Explicación Integral Doble por Partes y Coordenadas Polares (Paso a Paso con 6 Ejercicios de Parcial)',
            desc: 'Resolución didáctica y detallada de integrales iteradas dobles aplicando cambios a coordenadas polares para regiones circulares y elípticas. Incluye visualización 3D interactiva en GeoGebra y tips clave para el examen parcial.',
            authorInitial: 'L',
            authorHandle: '@lucas.upc',
            authorCareer: 'Ciencias de la Computación',
            timeAgo: 'Hace 2 días',
            comments: 18,
            views: '1.4k vistas',
            saved: false
        },
        {
            id: 'home-pub-2',
            courseCode: 'EF31',
            votes: 142,
            userVote: 0,
            formatLabel: 'PDF • 14 pág',
            formatClass: 'chip-pdf',
            course: 'EF31 - Microeconomía II',
            faculty: 'Facultad de Economía',
            title: 'Solucionario Detallado PC3 2024-1 con Gráficos y Justificaciones Teóricas',
            desc: 'Apuntes a mano limpia con gráficas de equilibrio general, optimización de curvas y tips analíticos para el modelo IS-LM.',
            authorInitial: 'V',
            authorHandle: '@valeria.m',
            authorCareer: 'Economía y Finanzas',
            timeAgo: 'Hace 4 días',
            comments: 12,
            views: '980 vistas',
            saved: false
        },
        {
            id: 'home-pub-3',
            courseCode: 'FN22',
            votes: 98,
            userVote: 0,
            formatLabel: 'Drive • 120 MB',
            formatClass: 'chip-drive',
            course: 'FN22 - Finanzas de Empresa',
            faculty: 'Facultad de Negocios',
            title: 'Banco Completo de Casos Reales Resueltos en Excel (WACC, VAN, TIR Dinámicos)',
            desc: 'Modelos financieros formulados listos para practicar con tablas dinámicas, análisis de sensibilidad y macros explicadas paso a paso.',
            authorInitial: 'M',
            authorHandle: '@martin_upc',
            authorCareer: 'Administración y Finanzas',
            timeAgo: 'Hace 1 semana',
            comments: 9,
            views: '820 vistas',
            saved: false
        }
    ];

    const catalogCourses = [
        {
            code: 'MA263',
            title: 'Cálculo II',
            faculty: 'Ingeniería',
            area: 'Ciencias Básicas',
            credits: 4,
            resources: 148,
            materials: ['PC', 'Examenes', 'Resumenes'],
            desc: 'Integración múltiple, campos vectoriales, teoremas de Green, Stokes y Gauss con aplicaciones prácticas.',
            tags: ['PC1 a PC4', 'Finales UPC', 'GeoGebra']
        },
        {
            code: 'CC204',
            title: 'Algoritmos y Estructuras',
            faculty: 'Ingeniería',
            area: 'Software',
            credits: 4,
            resources: 192,
            materials: ['PC', 'Examenes', 'Laboratorios'],
            desc: 'Análisis asintótico de algoritmos, estructuras no lineales, árboles AVL, grafos y programación dinámica.',
            tags: ['Árboles y Grafos', 'Exámenes Resueltos', 'C++']
        },
        {
            code: 'CC302',
            title: 'Bases de Datos Avanzadas',
            faculty: 'Ingeniería',
            area: 'Software',
            credits: 4,
            resources: 115,
            materials: ['PC', 'Laboratorios', 'Resumenes'],
            desc: 'Modelado relacional normalizado BCNF, álgebra relacional, indexación B-Tree y modelamiento no relacional.',
            tags: ['PostgreSQL', 'Normalización', 'Consultas Complex']
        },
        {
            code: 'CC215',
            title: 'Sistemas Operativos',
            faculty: 'Ingeniería',
            area: 'Software',
            credits: 4,
            resources: 134,
            materials: ['PC', 'Examenes', 'Laboratorios'],
            desc: 'Concurrencia con semáforos y monitores POSIX, gestión de memoria virtual paginada y sistemas de archivos.',
            tags: ['Linux Kernel', 'Concurrencia POSIX', 'PC Semáforos']
        },
        {
            code: 'FN22',
            title: 'Finanzas Corporativas I',
            faculty: 'Negocios',
            area: 'Finanzas',
            credits: 4,
            resources: 106,
            materials: ['PC', 'Examenes', 'Resumenes'],
            desc: 'Valuación de flujos de caja descontados (DCF), costo promedio ponderado de capital (WACC) y riesgo.',
            tags: ['Modelos Excel', 'WACC & CAPEX', 'Finales Pasados']
        },
        {
            code: 'MA145',
            title: 'Física II',
            faculty: 'Ingeniería',
            area: 'Ciencias Básicas',
            credits: 4,
            resources: 165,
            materials: ['PC', 'Examenes', 'Laboratorios'],
            desc: 'Electromagnetismo, leyes de Maxwell, circuitos RLC y termodinámica aplicada con simuladores.',
            tags: ['Circuitos RLC', 'Leyes Maxwell', 'Guías Prácticas']
        },
        {
            code: 'CC14',
            title: 'Fundamentos de Programación',
            faculty: 'Ingeniería',
            area: 'Software',
            credits: 4,
            resources: 210,
            materials: ['PC', 'Examenes', 'Laboratorios'],
            desc: 'Paradigma imperativo y orientado a objetos en Python, modularidad y estructuras condicionales.',
            tags: ['Python 3', 'Algoritmos Iniciales', 'Laboratorios']
        },
        {
            code: 'EF12',
            title: 'Microeconomía',
            faculty: 'Negocios',
            area: 'Finanzas',
            credits: 4,
            resources: 89,
            materials: ['PC', 'Examenes', 'Resumenes'],
            desc: 'Teoría del consumidor, optimización restringida con multiplicadores de Lagrange y estructuras de mercado.',
            tags: ['Lagrange', 'Curvas Indiferencia', 'Solucionarios PC']
        },
        {
            code: 'MA71',
            title: 'Estadística Aplicada I',
            faculty: 'Ingeniería',
            area: 'Ciencias Básicas',
            credits: 3,
            resources: 142,
            materials: ['PC', 'Examenes', 'Resumenes'],
            desc: 'Probabilidades compuestas, distribuciones continuas normal y t-Student, intervalos de confianza.',
            tags: ['RStudio', 'Pruebas Hipótesis', 'PC1 - PC4']
        },
        {
         code: 'SI385',
         title: 'HCI for UX Design',
         faculty: 'Ingeniería',
         area: 'Software',
         credits: 4,
         resources: 94,
         materials: ['PC', 'Resumenes', 'Laboratorios'],
         desc: 'Diseño centrado en el usuario, Lean UX, prototipado interactivo en Figma, pruebas SUS y accesibilidad WCAG.',
         tags: ['Lean UX', 'Figma', 'WCAG 2.1']
     },
     {
         code: 'CM41',
         title: 'Narrativa Audiovisual',
         faculty: 'Comunicaciones',
         area: 'Todas',
         credits: 3,
         resources: 78,
         materials: ['Examenes', 'Resumenes'],
         desc: 'Estructura de guion, lenguaje cinematográfico, montaje y análisis de piezas audiovisuales contemporáneas.',
         tags: ['Guion', 'Storyboard', 'Parciales']
     },
     {
         code: 'DG20',
         title: 'Diseño de Interfaces Digitales',
         faculty: 'Diseño',
         area: 'Software',
         credits: 3,
         resources: 112,
         materials: ['PC', 'Laboratorios', 'Resumenes'],
         desc: 'Sistemas de diseño, arquitectura de información, tipografía digital y adaptación responsive Mobile-First.',
         tags: ['Design System', 'UI Kit', 'Responsive']
     }
    ];

    const catalogState = {
        searchQuery: '',
        faculties: ['Ingeniería', 'Negocios'],
        area: 'Todas',
        credits: '4',
        materials: ['PC', 'Examenes'],
        sortBy: 'resources-desc',
        currentPage: 1,
        itemsPerPage: 6
    };

    // Navegación interna SPA entre Inicio y Catálogo General dentro de index.html
    const views = document.querySelectorAll('.view-section');
    const homeNavTab = document.querySelector('.nav-tab[data-target="view-home"]');
    const primaryNav = document.getElementById('primary-navigation');
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');

    function switchView(targetId) {
        const target = document.getElementById(targetId);
        if (!target) return false;
        views.forEach(v => v.classList.toggle('active', v.id === targetId));
        if (homeNavTab) {
            homeNavTab.classList.add('active');
            homeNavTab.setAttribute('aria-current', 'page');
        }
        if (targetId === 'view-home' && window.location.hash) {
            history.replaceState(null, '', window.location.pathname);
        }
        primaryNav?.classList.remove('mobile-open');
        mobileMenuBtn?.setAttribute('aria-expanded', 'false');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return true;
    }

    homeNavTab?.addEventListener('click', e => {
        e.preventDefault();
        switchView('view-home');
    });

    document.getElementById('logo-home-link')?.addEventListener('click', e => {
        e.preventDefault();
        switchView('view-home');
    });

    document.getElementById('go-to-catalog-link')?.addEventListener('click', e => {
        e.preventDefault();
        switchView('view-catalog');
    });

    document.getElementById('breadcrumb-home-btn')?.addEventListener('click', () => {
        switchView('view-home');
    });

    // Soportar entrada directa desde otras páginas vía index.html#view-catalog
    function handleCatalogHash() {
        if (window.location.hash === '#view-catalog') {
            switchView('view-catalog');
        }
    }
    handleCatalogHash();
    window.addEventListener('hashchange', handleCatalogHash);

    // Renderizado de Mis Cursos Matriculados con borde superior de acento unificado
    function renderEnrolledCourses() {
        const container = document.getElementById('enrolled-courses-container');
        if (!container) return;

        container.innerHTML = enrolledCourses.map(c => `
      <article class="course-mini-card ${c.accentClass}">
        <div>
          <div class="course-mini-top">
            <span class="course-code-text">${c.code}</span>
            <span class="new-resources-badge">+${c.newCount} nuevos</span>
          </div>
          <h3 class="course-mini-title">${c.title}</h3>
          <div class="course-mini-tags">
            ${c.tags.map(tag => `<span class="mini-tag">${tag}</span>`).join('')}
          </div>
        </div>
        <div class="course-mini-footer">
          <span class="resource-count">${c.totalResources} recursos</span>
          <button type="button" class="view-course-btn" data-course-code="${c.code}" data-course-title="${c.title}">
            Ver recursos
            <span class="material-symbols-outlined" style="font-size: 1rem;" aria-hidden="true">arrow_forward</span>
          </button>
        </div>
      </article>
    `).join('');

        container.querySelectorAll('.view-course-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const code = btn.dataset.courseCode;
                const title = btn.dataset.courseTitle;
                Store?.recordActivity({
                    category: 'VISIT_COURSE',
                    badge: 'CURSO VISITADO',
                    courseCode: code,
                    faculty: 'Facultad de Ingeniería',
                    title: `Visita a la asignatura: ${code} • ${title}`,
                    subtitle: 'Acceso desde Mis Cursos Matriculados en Inicio',
                    targetUrl: 'curso.html'
                });
                catalogState.searchQuery = code;
                catalogState.credits = 'all';
                const catalogInput = document.getElementById('catalog-search-input');
                if (catalogInput) catalogInput.value = code;
                switchView('view-catalog');
                renderCatalog();
                showToast(`Explorando recursos del curso ${code}`, 'school');
            });
        });
    }

    // Feed Vertical de Inicio (HU-04, HU-22, HU-24)
    const homeSearchInput = document.getElementById('home-search-input');
    const homeClearBtn = document.getElementById('home-clear-search-btn');
    const homeFrequentChips = document.querySelectorAll('#view-home .frequent-chip');

    function renderWeeklyFeed(filterText = '') {
        const container = document.getElementById('weekly-feed-container');
        if (!container) return;

        const normalized = filterText.trim().toLowerCase();
        const esc = Store ? Store.escapeHTML : (s => String(s));

        weeklyPublications.forEach(pub => {
            if (Store) pub.saved = Store.isResourceSaved(pub.id);
        });

        const filtered = weeklyPublications.filter(pub =>
            !normalized ||
            pub.title.toLowerCase().includes(normalized) ||
            pub.course.toLowerCase().includes(normalized) ||
            pub.desc.toLowerCase().includes(normalized)
        );

        if (filtered.length === 0) {
            container.innerHTML = `
        <div class="Publication-card" style="padding: 2rem; justify-content: center; text-align: center;">
          <p>No se encontraron publicaciones para "<strong>${esc(filterText)}</strong>". Intenta con otra etiqueta.</p>
        </div>
      `;
            return;
        }

        container.innerHTML = filtered.map(pub => `
      <article class="Publication-card">
        <div class="vote-column" aria-label="Votación de publicación">
          <button type="button" class="vote-btn ${pub.userVote === 1 ? 'active-up' : ''}" data-vote-id="${pub.id}" data-dir="up" aria-label="Votar positivamente" aria-pressed="${pub.userVote === 1}">
            <span class="material-symbols-outlined" aria-hidden="true">arrow_upward</span>
          </button>
          <span class="vote-score">+${pub.votes}</span>
          <button type="button" class="vote-btn ${pub.userVote === -1 ? 'active-down' : ''}" data-vote-id="${pub.id}" data-dir="down" aria-label="Votar negativamente" aria-pressed="${pub.userVote === -1}">
            <span class="material-symbols-outlined" aria-hidden="true">arrow_downward</span>
          </button>
        </div>
        <div class="pub-body">
          <div>
            <div class="pub-chips">
              <span class="chip ${pub.formatClass}">${pub.formatLabel}</span>
              <span class="chip chip-course">${pub.course}</span>
              <span class="chip chip-faculty">${pub.faculty}</span>
            </div>
            <h3 class="pub-title">${pub.title}</h3>
            <p class="pub-desc">${pub.desc}</p>
          </div>
          <div class="pub-footer">
            <div class="author-info">
              <span class="author-badge" aria-hidden="true">${pub.authorInitial}</span>
              <div class="author-text">
                <strong>${pub.authorHandle}</strong>
                <span>${pub.authorCareer}</span>
              </div>
            </div>
            <div class="pub-metrics">
              <span>${pub.timeAgo}</span>
              <span>•</span>
              <span>${pub.comments} comentarios</span>
              <span>•</span>
              <span>${pub.views}</span>
            </div>
            <div class="pub-actions">
              <button type="button" class="bookmark-btn ${pub.saved ? 'saved' : ''}" data-save-id="${pub.id}" aria-label="${pub.saved ? 'Quitar de guardados' : 'Guardar en mi biblioteca'}" aria-pressed="${pub.saved}">
                <span class="material-symbols-outlined" aria-hidden="true">bookmark</span>
              </button>
              <button type="button" class="btn-primary" data-open-pub="${pub.id}">
                <span>Abrir publicación</span>
                <span class="material-symbols-outlined" style="font-size: 1rem;" aria-hidden="true">open_in_new</span>
              </button>
            </div>
          </div>
        </div>
      </article>
    `).join('');

        container.querySelectorAll('.vote-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const pub = weeklyPublications.find(p => p.id === btn.dataset.voteId);
                if (!pub) return;
                const dir = btn.dataset.dir === 'up' ? 1 : -1;

                if (pub.userVote === dir) {
                    const revertDelta = -dir * 5;
                    pub.votes -= dir;
                    pub.userVote = 0;
                    updateGlobalKarma(revertDelta, {
                        category: 'VOTE',
                        badge: `VOTO RETIRADO (${revertDelta > 0 ? '+' : ''}${revertDelta} KARMA)`,
                        courseCode: pub.courseCode,
                        faculty: pub.faculty,
                        title: `Voto retirado en: ${pub.title}`,
                        subtitle: `${pub.course} • Feed de Inicio`,
                        votes: pub.votes,
                        targetUrl: 'visor.html'
                    });
                    showToast('Voto retirado de la publicación', 'undo');
                } else {
                    const netStep = dir - pub.userVote;
                    const karmaDelta = netStep * 5;
                    pub.votes += netStep;
                    pub.userVote = dir;
                    updateGlobalKarma(karmaDelta, {
                        category: 'VOTE',
                        badge: dir === 1 ? `UPVOTE (+${karmaDelta} KARMA)` : `DOWNVOTE (${karmaDelta} KARMA)`,
                        courseCode: pub.courseCode,
                        faculty: pub.faculty,
                        title: `${dir === 1 ? 'Voto positivo' : 'Voto negativo'} en: ${pub.title}`,
                        subtitle: `${pub.course} • Autor ${pub.authorHandle}`,
                        votes: pub.votes,
                        targetUrl: 'visor.html'
                    });
                    showToast(dir === 1 ? `¡Upvote registrado! +${karmaDelta} Karma` : 'Voto negativo registrado', 'local_fire_department');
                }
                renderWeeklyFeed(homeSearchInput?.value || '');
            });
        });

        container.querySelectorAll('[data-save-id]').forEach(btn => {
            btn.addEventListener('click', () => {
                const pub = weeklyPublications.find(p => p.id === btn.dataset.saveId);
                if (!pub || !Store) return;
                const isNowSaved = Store.toggleSavedResource({
                    id: pub.id,
                    type: pub.formatClass === 'chip-youtube' ? 'APUNTES' : 'EXAMEN PASADO',
                    courseCode: pub.courseCode,
                    faculty: pub.faculty,
                    title: pub.title,
                    subtitle: pub.desc,
                    votes: pub.votes,
                    dateLabel: 'Guardado desde Inicio',
                    collection: 'Fórmulas & Resúmenes Rápidos',
                    fileMeta: pub.formatLabel,
                    note: ''
                });
                pub.saved = isNowSaved;
                renderWeeklyFeed(homeSearchInput?.value || '');
                showToast(isNowSaved ? 'Recurso añadido a Mis Guardados' : 'Recurso removido de Guardados', 'bookmark');
            });
        });

        container.querySelectorAll('[data-open-pub]').forEach(btn => {
            btn.addEventListener('click', () => {
                const pub = weeklyPublications.find(p => p.id === btn.dataset.openPub);
                if (!pub) return;
                Store?.recordActivity({
                    category: 'VIEW_RESOURCE',
                    badge: 'RECURSO VISTO',
                    courseCode: pub.courseCode,
                    faculty: pub.faculty,
                    title: pub.title,
                    subtitle: `${pub.course} • ${pub.formatLabel}`,
                    votes: pub.votes,
                    targetUrl: `visor.html?resource=${encodeURIComponent(pub.id)}`
                });
                window.location.href = `visor.html?resource=${encodeURIComponent(pub.id)}`;
            });
        });
    }

    window.refreshHomeFeedUI = () => renderWeeklyFeed(homeSearchInput?.value || '');

    homeSearchInput?.addEventListener('input', () => {
        homeClearBtn?.classList.toggle('visible', homeSearchInput.value.length > 0);
        renderWeeklyFeed(homeSearchInput.value);
    });

    homeSearchInput?.addEventListener('keydown', e => {
        if (e.key === 'Enter' && homeSearchInput.value.trim()) {
            Store?.recordActivity({
                category: 'SEARCH',
                badge: 'BÚSQUEDA',
                courseCode: 'CATÁLOGO',
                faculty: 'Buscador Principal',
                title: `Búsqueda ejecutada: "${homeSearchInput.value.trim()}"`,
                subtitle: 'Consulta directa en Inicio',
                targetUrl: 'resultados.html'
            });
        }
    });

    homeClearBtn?.addEventListener('click', () => {
        homeSearchInput.value = '';
        homeClearBtn.classList.remove('visible');
        homeFrequentChips.forEach(c => c.classList.remove('active'));
        renderWeeklyFeed('');
        homeSearchInput.focus();
    });

    homeFrequentChips.forEach(chip => {
        chip.addEventListener('click', () => {
            homeFrequentChips.forEach(c => c.classList.remove('active'));
            chip.classList.add('active');
            const query = chip.dataset.query || '';
            if (homeSearchInput) homeSearchInput.value = query;
            homeClearBtn?.classList.toggle('visible', query.length > 0);
            if (query) {
                Store?.recordActivity({
                    category: 'SEARCH',
                    badge: 'BÚSQUEDA RÁPIDA',
                    courseCode: 'MA263',
                    faculty: 'Búsquedas Frecuentes',
                    title: `Filtro rápido por chip: "${query}"`,
                    subtitle: 'Selección de chip interactivo en Inicio',
                    targetUrl: 'resultados.html'
                });
            }
            renderWeeklyFeed(query);
        });
    });

    // Catálogo General de Cursos (HU-11 a HU-16)
    const catalogSearchInput = document.getElementById('catalog-search-input');
    const catalogClearBtn = document.getElementById('catalog-clear-btn');
    const catalogSortSelect = document.getElementById('catalog-sort-select');
    const gridBtn = document.getElementById('catalog-grid-btn');
    const listBtn = document.getElementById('catalog-list-btn');
    const coursesContainer = document.getElementById('catalog-courses-grid');

    function renderActiveFilterChips() {
        const chipsContainer = document.getElementById('active-filter-chips');
        if (!chipsContainer) return;
        const chips = [];
        if (catalogState.faculties.length > 0) chips.push(`Facultad: ${catalogState.faculties.join(' + ')}`);
        if (catalogState.area !== 'Todas') chips.push(`Área: ${catalogState.area}`);
        if (catalogState.credits !== 'all') chips.push(`Créditos: ${catalogState.credits} Créditos`);

        chipsContainer.innerHTML = `<span>FILTRANDO POR:</span>` + chips.map(label => `
      <span class="active-filter-chip">${label}</span>
    `).join('');
    }

    function renderCatalog() {
        if (!coursesContainer) return;
        renderActiveFilterChips();

        const q = catalogState.searchQuery.trim().toLowerCase();

        let filtered = catalogCourses.filter(course => {
            const matchQuery = !q || course.code.toLowerCase().includes(q) || course.title.toLowerCase().includes(q);
            const matchFaculty = catalogState.faculties.length === 0 || catalogState.faculties.includes(course.faculty);
            const matchArea = catalogState.area === 'Todas' || course.area === catalogState.area;
            const matchCredits = catalogState.credits === 'all' || String(course.credits) === catalogState.credits;
            const matchMaterials = catalogState.materials.length === 0 ||
                catalogState.materials.some(m => course.materials.includes(m));
            return matchQuery && matchFaculty && matchArea && matchCredits && matchMaterials;
        });

        filtered.sort((a, b) => {
            switch (catalogState.sortBy) {
                case 'resources-desc': return b.resources - a.resources;
                case 'resources-asc': return a.resources - b.resources;
                case 'alpha-asc': return a.title.localeCompare(b.title);
                case 'alpha-desc': return b.title.localeCompare(a.title);
                case 'credits-desc': return b.credits - a.credits;
                default: return 0;
            }
        });

        const totalPages = Math.max(1, Math.ceil(filtered.length / catalogState.itemsPerPage));
        if (catalogState.currentPage > totalPages) catalogState.currentPage = 1;

        const startIdx = (catalogState.currentPage - 1) * catalogState.itemsPerPage;
        const paginated = filtered.slice(startIdx, startIdx + catalogState.itemsPerPage);

        const countSummary = document.getElementById('catalog-count-summary');
        const paginationStatus = document.getElementById('pagination-status-text');
        const prevPageBtn = document.getElementById('prev-page-btn');
        const nextPageBtn = document.getElementById('next-page-btn');

        if (countSummary) countSummary.textContent = `Mostrando ${paginated.length} de ${filtered.length} cursos filtrados`;
        if (paginationStatus) paginationStatus.textContent = `Página ${catalogState.currentPage} de ${totalPages}`;
        if (prevPageBtn) prevPageBtn.disabled = catalogState.currentPage <= 1;
        if (nextPageBtn) nextPageBtn.disabled = catalogState.currentPage >= totalPages;

        document.querySelectorAll('.num-page').forEach(btn => {
            const pageNum = Number(btn.dataset.page);
            btn.classList.toggle('active', pageNum === catalogState.currentPage);
            btn.disabled = pageNum > totalPages;
        });

        if (paginated.length === 0) {
            coursesContainer.innerHTML = `
        <div class="catalog-course-card" style="grid-column: 1 / -1; text-align: center; padding: 2.5rem;">
          <h3>No se encontraron asignaturas con estos filtros</h3>
          <p style="color: var(--text-secondary); margin-top: 0.4rem;">Prueba restableciendo los filtros laterales o buscando otro código.</p>
        </div>
      `;
            return;
        }

        coursesContainer.innerHTML = paginated.map(course => {
         const isEnrolled = Store?.isEnrolledCourse(course.code);
         const isSaved = isEnrolled || Store?.isCourseSaved(course.code);
         return `
      <article class="catalog-course-card">
        <div>
          <div class="course-card-header">
            <div class="code-badge-group">
              <span class="code-badge">${course.code}</span>
              <span class="credit-pill">${course.credits} Créditos</span>
            </div>
            <button type="button" class="bookmark-btn catalog-save-btn ${isSaved ? 'saved' : ''}" data-course-code="${course.code}" aria-label="${isEnrolled ? 'Curso matriculado' : 'Guardar curso en Mis Cursos Guardados'}" title="${isEnrolled ? 'Curso matriculado (Mi UPC)' : 'Guardar curso'}" aria-pressed="${Boolean(isSaved)}">
                <span class="material-symbols-outlined" aria-hidden="true">${isEnrolled ? 'bookmark_added' : 'bookmark'}</span>
            </button>
          </div>
          <h3 class="course-card-title">${course.title}</h3>
          <p class="course-card-faculty">${course.faculty} • ${course.area}</p>
          <p class="course-card-desc">${course.desc}</p>
          <div class="course-resources-box">
            <span class="material-symbols-outlined" style="color: var(--color-primary);" aria-hidden="true">folder_open</span>
            <div>
              <strong>${course.resources} RECURSOS</strong>
              <span>Teoría, PC y exámenes resueltos</span>
            </div>
          </div>
          <div class="course-topic-tags">
            ${course.tags.map(t => `<span class="topic-tag">• ${t}</span>`).join('')}
          </div>
        </div>
        <div class="course-card-footer">
          <button type="button" class="btn-primary" data-explore-course="${course.code}">
            <span>Explorar Recursos</span>
            <span class="material-symbols-outlined" style="font-size: 1rem;" aria-hidden="true">arrow_forward</span>
          </button>
        </div>
      </article>
    `; }).join('');

        coursesContainer.querySelectorAll('[data-explore-course]').forEach(btn => {
            btn.addEventListener('click', () => {
                const courseCode = btn.dataset.exploreCourse;
                if (courseCode === 'MA263') {
                    Store?.recordActivity({
                        category: 'VISIT_COURSE',
                        badge: 'CURSO VISITADO',
                        courseCode: 'MA263',
                        faculty: 'Facultad de Ingeniería',
                        title: 'Exploración de la asignatura: MA263 • Cálculo II',
                        subtitle: 'Acceso desde el Catálogo General de Cursos',
                        targetUrl: 'curso.html'
                    });
                    window.location.href = 'curso.html';
                } else {
                    showToast(`La vista detallada de ${courseCode} se encuentra en demostración con MA263.`, 'info');
                }
            });
        });
        coursesContainer.querySelectorAll('.catalog-save-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const course = catalogCourses.find(c => c.code === btn.dataset.courseCode);
                if (!course || !Store) return;

                if (Store.isEnrolledCourse(course.code)) {
                    showToast(`Ya estás matriculado en ${course.code} (aparece en Cursos Matriculados)`, 'school');
                    return;
                }

                const isNowSaved = Store.toggleSavedCourse(course);
                renderCatalog();
                showToast(
                    isNowSaved ? `${course.code} añadido a Cursos Guardados` : `${course.code} retirado de Cursos Guardados`,
                    'bookmark'
                );
            });
        });
    }

    catalogSearchInput?.addEventListener('input', () => {
        catalogState.searchQuery = catalogSearchInput.value;
        catalogState.currentPage = 1;
        catalogClearBtn?.classList.toggle('visible', catalogSearchInput.value.length > 0);
        renderCatalog();
    });

    catalogClearBtn?.addEventListener('click', () => {
        catalogSearchInput.value = '';
        catalogState.searchQuery = '';
        catalogClearBtn.classList.remove('visible');
        renderCatalog();
        catalogSearchInput.focus();
    });

    document.querySelectorAll('.faculty-checkbox').forEach(cb => {
        cb.addEventListener('change', () => {
            catalogState.faculties = Array.from(document.querySelectorAll('.faculty-checkbox:checked')).map(el => el.value);
            catalogState.currentPage = 1;
            renderCatalog();
        });
    });

    document.querySelectorAll('.area-pill-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.area-pill-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            catalogState.area = btn.dataset.area;
            catalogState.currentPage = 1;
            renderCatalog();
        });
    });

    document.querySelectorAll('.credit-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.credit-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            catalogState.credits = btn.dataset.credits;
            catalogState.currentPage = 1;
            renderCatalog();
        });
    });

    document.querySelectorAll('.material-checkbox').forEach(cb => {
        cb.addEventListener('change', () => {
            catalogState.materials = Array.from(document.querySelectorAll('.material-checkbox:checked')).map(el => el.value);
            catalogState.currentPage = 1;
            renderCatalog();
        });
    });

    catalogSortSelect?.addEventListener('change', () => {
        catalogState.sortBy = catalogSortSelect.value;
        renderCatalog();
    });

    gridBtn?.addEventListener('click', () => {
        coursesContainer?.classList.add('grid-view');
        coursesContainer?.classList.remove('list-view');
        gridBtn.classList.add('active');
        gridBtn.setAttribute('aria-pressed', 'true');
        listBtn?.classList.remove('active');
        listBtn?.setAttribute('aria-pressed', 'false');
    });

    listBtn?.addEventListener('click', () => {
        coursesContainer?.classList.add('list-view');
        coursesContainer?.classList.remove('grid-view');
        listBtn.classList.add('active');
        listBtn.setAttribute('aria-pressed', 'true');
        gridBtn?.classList.remove('active');
        gridBtn?.setAttribute('aria-pressed', 'false');
    });

    document.getElementById('prev-page-btn')?.addEventListener('click', () => {
        if (catalogState.currentPage > 1) { catalogState.currentPage--; renderCatalog(); }
    });
    document.getElementById('next-page-btn')?.addEventListener('click', () => {
        catalogState.currentPage++; renderCatalog();
    });
    document.querySelectorAll('.num-page').forEach(btn => {
        btn.addEventListener('click', () => { catalogState.currentPage = Number(btn.dataset.page); renderCatalog(); });
    });

    document.getElementById('reset-catalog-filters-btn')?.addEventListener('click', () => {
        catalogState.searchQuery = '';
        if (catalogSearchInput) catalogSearchInput.value = '';
        catalogClearBtn?.classList.remove('visible');
        catalogState.faculties = ['Ingeniería', 'Negocios', 'Comunicaciones', 'Diseño', 'Salud'];
        document.querySelectorAll('.faculty-checkbox').forEach(cb => { cb.checked = true; });
        catalogState.area = 'Todas';
        document.querySelectorAll('.area-pill-btn').forEach(b => b.classList.toggle('active', b.dataset.area === 'Todas'));
        catalogState.credits = 'all';
        document.querySelectorAll('.credit-btn').forEach(b => b.classList.toggle('active', b.dataset.credits === 'all'));
        catalogState.materials = ['PC', 'Examenes', 'Laboratorios', 'Resumenes'];
        document.querySelectorAll('.material-checkbox').forEach(cb => { cb.checked = true; });
        catalogState.currentPage = 1;
        renderCatalog();
        showToast('Se restablecieron todos los filtros del catálogo', 'filter_alt_off');
    });

    renderEnrolledCourses();
    renderWeeklyFeed();
    renderCatalog();
});


/* 4. MÓDULO 2: CURSO.HTML, RESULTADOS.HTML Y VISOR.HTML */
document.addEventListener('DOMContentLoaded', () => {
    const Store = window.DataColaboratheStore;
    const notifyUser = (msg, icon) => Store?.showGlobalToast(msg, icon);
    const addKarmaPoints = (pts, meta) => Store?.addKarma(pts, meta);

    /* A. CURSO.HTML (MA263 • CÁLCULO II — REDISEÑO UNIFICADO + HU-17 a HU-20) */
    const courseResourcesContainer = document.getElementById('course-resources-container');
    if (courseResourcesContainer) {
        const courseResourcesData = [
            {
                id: 'cr-1',
                format: 'Video',
                contentTypes: ['interactivo', 'solucionario'],
                badgeText: '▶ Video YouTube • 42 min',
                badgeClass: 'chip-drive',
                unit: 'U3: Integrales Dobles y Polares',
                votes: 184,
                userVote: 0,
                title: 'Explicación Integral Doble por Partes y Cambio de Variable Polar (Paso a Paso con 6 Ejercicios de Examen Parcial)',
                tip: 'En el minuto 24:15 demuestra el truco para definir los límites de integración cuando la elipse está desplazada, fija para la pregunta 2 de la PC3 con el Prof. Mendoza.',
                author: '@lucas.upc',
                timeAgo: 'Hace 2 días',
                stats: '18 notas • 1.4k vistas'
            },
            {
                id: 'cr-2',
                format: 'PDF',
                contentTypes: ['descargable', 'solucionario', 'interactivo'],
                badgeText: '📄 PDF Escaneado • 18 pág',
                badgeClass: 'chip-pdf',
                unit: 'PC3 Resuelta • 2024-1',
                votes: 142,
                userVote: 0,
                title: 'Solucionario Detallado PC3 2024-1 con Gráficas Tridimensionales en Geogebra y Rúbrica Oficial UPC',
                tip: 'Letra 100% legible y fórmulas escaneadas a 300 DPI. Se marcaron en color rojo los errores más comunes de puntaje según la corrección oficial de cátedra.',
                author: '@valeria.m',
                timeAgo: 'Hace 5 días',
                stats: '31 notas • 980 descargas'
            },
            {
                id: 'cr-3',
                format: 'Drive',
                contentTypes: ['descargable', 'solucionario'],
                badgeText: '📁 Google Drive • 140 MB',
                badgeClass: 'chip-course',
                unit: 'U2 & U3 • Prácticas',
                votes: 98,
                userVote: 0,
                title: 'Megapack de Ejercicios Resueltos: Multiplicadores de Lagrange, Jacobiano e Integrales Triples (2020-2024)',
                tip: 'Dividido por carpetas de ciclos. Incluye exámenes parciales resueltos a mano y en LaTeX con explicaciones de cambios de coordenadas cilíndricas a esféricas.',
                author: '@carlos_ing',
                timeAgo: 'Hace 1 semana',
                stats: '14 notas • 2.1k accesos'
            },
            {
                id: 'cr-4',
                format: 'PDF',
                contentTypes: ['descargable', 'solucionario'],
                badgeText: '📑 Apuntes PDF • 8 pág',
                badgeClass: 'chip-youtube',
                unit: 'U4: Cálculo Vectorial',
                votes: 86,
                userVote: 0,
                title: 'Guía Rápida Resumida: Teorema de Green, Divergencia y Teorema de Stokes con Ejercicios Tipo Examen Final',
                tip: 'Incluye diagrama de flujo para decidir qué teorema usar según la superficie cerrada o curva paramétrica orientada.',
                author: '@mariana_mat',
                timeAgo: 'Hace 1 semana',
                stats: '22 notas • 810 descargas'
            },
            {
                id: 'cr-5',
                format: 'Geogebra',
                contentTypes: ['interactivo', 'descargable'],
                badgeText: '📊 GeoGebra / Excel • 12 MB',
                badgeClass: 'chip-drive',
                unit: 'Modelado 3D',
                votes: 76,
                userVote: 0,
                title: 'Plantilla Interactiva de Cálculo Vectorial y Teorema de Green con Visualizador de Campos Gradientes',
                tip: 'Incluye deslizadores 3D para parametrizar curvas cerradas y comprobar la circulación en cuestión de segundos.',
                author: '@marcelo.g',
                timeAgo: 'Hace 3 días',
                stats: '11 notas • 640 vistas'
            }
        ];

        const internalSearch = document.getElementById('course-internal-search');
        const clearSearchBtn = document.getElementById('course-search-clear-btn');
        const sortSelect = document.getElementById('course-sort-select');
        const cGridBtn = document.getElementById('course-grid-btn');
        const cListBtn = document.getElementById('course-list-btn');

        function renderCourseResources() {
            const q = (internalSearch?.value || '').trim().toLowerCase();
            const activeFormats = Array.from(document.querySelectorAll('.course-format-cb:checked')).map(cb => cb.value);
            const activeTypes = Array.from(document.querySelectorAll('.course-content-type-cb:checked')).map(cb => cb.value);
            const minVotes = parseInt(document.querySelector('.course-quality-radio:checked')?.value || '0', 10);

            let filtered = courseResourcesData.filter(item => {
                const matchText = !q || item.title.toLowerCase().includes(q) || item.unit.toLowerCase().includes(q) || item.tip.toLowerCase().includes(q);
                const matchFormat = activeFormats.length === 0 || activeFormats.includes(item.format);
                const matchType = activeTypes.length === 0 || activeTypes.some(t => item.contentTypes.includes(t));
                const matchQuality = item.votes >= minVotes;
                return matchText && matchFormat && matchType && matchQuality;
            });

            const sortMode = sortSelect?.value || 'votes-desc';
            filtered.sort((a, b) => {
                if (sortMode === 'votes-desc') return b.votes - a.votes;
                if (sortMode === 'title-asc') return a.title.localeCompare(b.title);
                return 0;
            });

            const counterEl = document.getElementById('course-results-counter');
            if (counterEl) counterEl.textContent = `${filtered.length} de 38 recursos`;

            if (filtered.length === 0) {
                courseResourcesContainer.innerHTML = `
          <div class="resource-accent-card" style="grid-column: 1 / -1; text-align: center; padding: 2.25rem;">
            <h3>No hay recursos en Cálculo II que coincidan con tus filtros</h3>
            <p style="font-size: 0.85rem; color: var(--text-secondary); margin-top: 0.35rem;">Haz clic en "Limpiar todos" en el panel lateral para ver el repositorio completo.</p>
          </div>
        `;
                return;
            }

            courseResourcesContainer.innerHTML = filtered.map(item => `
        <article class="resource-accent-card">
          <div>
            <div style="display: flex; align-items: flex-start; justify-content: space-between; gap: 0.5rem; margin-bottom: 0.55rem;">
              <div style="display: flex; flex-wrap: wrap; gap: 0.4rem;">
                <span class="chip ${item.badgeClass}">${item.badgeText}</span>
                <span class="chip chip-course">${item.unit}</span>
              </div>
              <div class="vote-pill-inline" role="group" aria-label="Votar recurso">
                <button type="button" class="course-vote-btn ${item.userVote === 1 ? 'active-up' : ''}" data-id="${item.id}" data-dir="up" aria-label="Votar positivamente" aria-pressed="${item.userVote === 1}">
                  <span class="material-symbols-outlined" style="font-size: 1rem;" aria-hidden="true">keyboard_arrow_up</span>
                </button>
                <span style="color: var(--color-secondary);">+${item.votes}</span>
                <button type="button" class="course-vote-btn ${item.userVote === -1 ? 'active-down' : ''}" data-id="${item.id}" data-dir="down" aria-label="Votar negativamente" aria-pressed="${item.userVote === -1}">
                  <span class="material-symbols-outlined" style="font-size: 1rem;" aria-hidden="true">keyboard_arrow_down</span>
                </button>
              </div>
            </div>

            <h3 style="font-size: 1rem; font-weight: 800; line-height: 1.35; color: var(--text-main);">
              ${item.title}
            </h3>

            <div class="resource-note-box">
              <strong>Nota:</strong> ${item.tip}
            </div>
          </div>

          <div style="display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; padding-top: 0.75rem; border-top: 1px solid var(--border-color); flex-wrap: wrap;">
            <div style="font-size: 0.75rem; line-height: 1.35;">
              <strong style="color: var(--text-main);">${item.author}</strong>
              <span style="color: var(--text-muted);"> • ${item.timeAgo}</span>
              <span style="display: block; color: var(--text-muted);">${item.stats}</span>
            </div>
            <a href="visor.html" class="btn-primary course-open-resource-link" data-id="${item.id}">
              <span>Consultar</span>
              <span class="material-symbols-outlined" style="font-size: 1rem;" aria-hidden="true">open_in_new</span>
            </a>
          </div>
        </article>
      `).join('');

            courseResourcesContainer.querySelectorAll('.course-vote-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    const target = courseResourcesData.find(r => r.id === btn.dataset.id);
                    if (!target) return;
                    const dir = btn.dataset.dir === 'up' ? 1 : -1;

                    if (target.userVote === dir) {
                        const revertDelta = -dir * 5;
                        target.votes -= dir;
                        target.userVote = 0;
                        addKarmaPoints(revertDelta, {
                            category: 'VOTE',
                            badge: `VOTO RETIRADO (${revertDelta > 0 ? '+' : ''}${revertDelta} KARMA)`,
                            courseCode: 'MA263',
                            faculty: 'Facultad de Ingeniería',
                            title: `Voto retirado en: ${target.title}`,
                            subtitle: `MA263 • Cálculo II (${target.unit})`,
                            votes: target.votes,
                            targetUrl: 'curso.html'
                        });
                        notifyUser('Voto retirado del recurso', 'undo');
                    } else {
                        const netStep = dir - target.userVote;
                        const karmaDelta = netStep * 5;
                        target.votes += netStep;
                        target.userVote = dir;
                        addKarmaPoints(karmaDelta, {
                            category: 'VOTE',
                            badge: dir === 1 ? `UPVOTE (+${karmaDelta} KARMA)` : `DOWNVOTE (${karmaDelta} KARMA)`,
                            courseCode: 'MA263',
                            faculty: 'Facultad de Ingeniería',
                            title: `${dir === 1 ? 'Voto positivo' : 'Voto negativo'} en: ${target.title}`,
                            subtitle: `MA263 • Cálculo II (${target.unit})`,
                            votes: target.votes,
                            targetUrl: 'visor.html'
                        });
                        notifyUser(dir === 1 ? `¡Voto positivo registrado! +${karmaDelta} Karma` : 'Voto negativo registrado', 'local_fire_department');
                    }
                    renderCourseResources();
                });
            });

            courseResourcesContainer.querySelectorAll('.course-open-resource-link').forEach(link => {
                link.addEventListener('click', () => {
                    const target = courseResourcesData.find(r => r.id === link.dataset.id);
                    if (target) {
                        Store?.recordActivity({
                            category: 'VIEW_RESOURCE',
                            badge: 'RECURSO VISTO',
                            courseCode: 'MA263',
                            faculty: 'Facultad de Ingeniería',
                            title: target.title,
                            subtitle: `MA263 • Cálculo II • ${target.badgeText}`,
                            votes: target.votes,
                            targetUrl: 'visor.html'
                        });
                    }
                });
            });
        }

        internalSearch?.addEventListener('input', () => {
            clearSearchBtn?.classList.toggle('visible', internalSearch.value.length > 0);
            renderCourseResources();
        });

        internalSearch?.addEventListener('keydown', e => {
            if (e.key === 'Enter' && internalSearch.value.trim()) {
                Store?.recordActivity({
                    category: 'SEARCH',
                    badge: 'BÚSQUEDA EN CURSO',
                    courseCode: 'MA263',
                    faculty: 'Facultad de Ingeniería',
                    title: `Búsqueda interna en MA263: "${internalSearch.value.trim()}"`,
                    subtitle: 'Filtro contextual dentro de Cálculo II',
                    targetUrl: 'curso.html'
                });
            }
        });

        clearSearchBtn?.addEventListener('click', () => {
            internalSearch.value = '';
            clearSearchBtn.classList.remove('visible');
            renderCourseResources();
            internalSearch.focus();
        });

        sortSelect?.addEventListener('change', renderCourseResources);
        document.querySelectorAll('.course-format-cb, .course-content-type-cb, .course-quality-radio').forEach(el => {
            el.addEventListener('change', renderCourseResources);
        });

        document.getElementById('course-reset-filters-btn')?.addEventListener('click', () => {
            if (internalSearch) internalSearch.value = '';
            clearSearchBtn?.classList.remove('visible');
            document.querySelectorAll('.course-format-cb').forEach(cb => { cb.checked = true; });
            document.querySelectorAll('.course-content-type-cb').forEach(cb => { cb.checked = false; });
            const anyQuality = document.querySelector('.course-quality-radio[value="0"]');
            if (anyQuality) anyQuality.checked = true;
            renderCourseResources();
            notifyUser('Se limpiaron todos los filtros de MA263', 'filter_alt_off');
        });

        cGridBtn?.addEventListener('click', () => {
            courseResourcesContainer.classList.remove('list-view');
            cGridBtn.classList.add('active');
            cGridBtn.setAttribute('aria-pressed', 'true');
            cListBtn?.classList.remove('active');
            cListBtn?.setAttribute('aria-pressed', 'false');
        });

        cListBtn?.addEventListener('click', () => {
            courseResourcesContainer.classList.add('list-view');
            cListBtn.classList.add('active');
            cListBtn.setAttribute('aria-pressed', 'true');
            cGridBtn?.classList.remove('active');
            cGridBtn?.setAttribute('aria-pressed', 'false');
        });

        renderCourseResources();
    }

    /* B. RESULTADOS.HTML (HU-06 a HU-10) */
    const searchResultsContainer = document.getElementById('search-results-container');
    if (searchResultsContainer) {
        const multiCourseResults = [
            {
                id: 'sr-1',
                courseCode: 'MA263',
                course: 'MA263 Cálculo II',
                typeLabel: 'Guía de Práctica & Solucionario',
                format: 'PDF',
                readTime: '15 min lectura',
                votes: 196,
                userVoted: false,
                title: 'Guía Paso a Paso: Cambio de Variables a Coordenadas Polares en Integrales Dobles',
                tip: 'Recuerda siempre calcular el Jacobiano r al transformar dx dy = r dr dθ, es el error más recurrente en la PC3.',
                author: 'Valeria Mendoza'
            },
            {
                id: 'sr-2',
                courseCode: 'MA263',
                course: 'MA263 Cálculo II',
                typeLabel: 'Video Explicativo HD',
                format: 'Video',
                readTime: '22 min video',
                votes: 145,
                userVoted: false,
                title: 'Resolución en Pizarra: Ejercicios Tipo Examen de Regiones Tipo I y Tipo II en Polares',
                tip: 'En el minuto 11:40 explico cómo identificar si el radio r va de 0 a a·cos(θ) o si se desdobla en dos integrales.',
                author: 'Lucas Peñaloza'
            },
            {
                id: 'sr-3',
                courseCode: 'MA462',
                course: 'MA462 Física I',
                typeLabel: 'Aplicaciones en Centro de Masa',
                format: 'Formulario',
                readTime: '10 min lectura',
                votes: 88,
                userVoted: false,
                title: 'Cálculo de Momentos de Inercia y Densidad Variable mediante Integrales Dobles Polares',
                tip: 'Asegúrate de graficar la región antes de formular la integral para verificar la simetría respecto al eje polar.',
                author: 'Mateo Barandiarán'
            }
        ];

        let activeCourseChip = 'ALL';
        const resSearchInput = document.getElementById('results-search-input');
        const resClearBtn = document.getElementById('results-clear-btn');
        const resSortSelect = document.getElementById('results-sort-select');
        const resListBtn = document.getElementById('results-list-btn');
        const resGridBtn = document.getElementById('results-grid-btn');

        function renderMultiSearchResults() {
            const q = (resSearchInput?.value || '').trim().toLowerCase();
            const checkedFormats = Array.from(document.querySelectorAll('.res-format-cb:checked')).map(c => c.value);
            const verifiedOnly = document.getElementById('res-verified-only')?.checked;

            let filtered = multiCourseResults.filter(item => {
                const matchCourse = activeCourseChip === 'ALL' || item.course === activeCourseChip;
                const matchText = !q || item.title.toLowerCase().includes(q) || item.course.toLowerCase().includes(q) || item.tip.toLowerCase().includes(q);
                const matchFormat = checkedFormats.includes(item.format);
                const matchVerified = !verifiedOnly || item.votes >= 100;
                return matchCourse && matchText && matchFormat && matchVerified;
            });

            if (resSortSelect?.value === 'votes-desc') {
                filtered.sort((a, b) => b.votes - a.votes);
            }

            searchResultsContainer.innerHTML = filtered.map(item => `
        <article class="Publication-card">
          <div class="vote-column">
            <button type="button" class="vote-btn res-upvote ${item.userVoted ? 'active-up' : ''}" data-id="${item.id}" aria-label="Dar voto positivo" aria-pressed="${item.userVoted}">
              <span class="material-symbols-outlined" aria-hidden="true">arrow_upward</span>
            </button>
            <span class="vote-score">+${item.votes}</span>
          </div>
          <div class="pub-body">
            <div>
              <div class="pub-chips" style="justify-content: space-between;">
                <div style="display: flex; gap: 0.45rem; flex-wrap: wrap;">
                  <span class="chip chip-youtube">${item.course}</span>
                  <span class="chip chip-course">${item.typeLabel}</span>
                </div>
                <span style="font-size: 0.76rem; color: var(--text-muted);">⏱ ${item.readTime}</span>
              </div>
              <h2 class="pub-title">${item.title}</h2>
              <div class="resource-note-box">
                <strong>Tip del autor:</strong> "${item.tip}"
              </div>
            </div>
            <div class="pub-footer">
              <span style="font-size: 0.82rem; font-weight: 700;">Por ${item.author}</span>
              <a href="visor.html" class="btn-primary res-open-link" data-id="${item.id}">
                <span>Consultar Recurso</span>
                <span class="material-symbols-outlined" style="font-size: 1rem;" aria-hidden="true">open_in_new</span>
              </a>
            </div>
          </div>
        </article>
      `).join('');

            searchResultsContainer.querySelectorAll('.res-upvote').forEach(btn => {
                btn.addEventListener('click', () => {
                    const item = multiCourseResults.find(r => r.id === btn.dataset.id);
                    if (!item) return;
                    item.userVoted = !item.userVoted;
                    const delta = item.userVoted ? 5 : -5;
                    item.votes += item.userVoted ? 1 : -1;
                    addKarmaPoints(delta, {
                        category: 'VOTE',
                        badge: item.userVoted ? 'UPVOTE (+5 KARMA)' : 'VOTO RETIRADO (-5 KARMA)',
                        courseCode: item.courseCode,
                        faculty: 'Facultad de Ingeniería',
                        title: `${item.userVoted ? 'Upvote' : 'Voto retirado'} en: ${item.title}`,
                        subtitle: `${item.course} • Resultados de Búsqueda`,
                        votes: item.votes,
                        targetUrl: 'visor.html'
                    });
                    notifyUser(item.userVoted ? '¡Upvote registrado! +5 Karma' : 'Voto retirado', 'thumb_up');
                    renderMultiSearchResults();
                });
            });

            searchResultsContainer.querySelectorAll('.res-open-link').forEach(link => {
                link.addEventListener('click', () => {
                    const item = multiCourseResults.find(r => r.id === link.dataset.id);
                    if (item) {
                        Store?.recordActivity({
                            category: 'VIEW_RESOURCE',
                            badge: 'RECURSO VISTO',
                            courseCode: item.courseCode,
                            faculty: 'Facultad de Ingeniería',
                            title: item.title,
                            subtitle: `${item.course} • ${item.typeLabel}`,
                            votes: item.votes,
                            targetUrl: 'visor.html'
                        });
                    }
                });
            });
        }

        resSearchInput?.addEventListener('input', () => {
            resClearBtn?.classList.toggle('visible', resSearchInput.value.length > 0);
            renderMultiSearchResults();
        });

        resClearBtn?.addEventListener('click', () => {
            resSearchInput.value = '';
            resClearBtn.classList.remove('visible');
            renderMultiSearchResults();
            resSearchInput.focus();
        });

        document.getElementById('global-search-form')?.addEventListener('submit', e => {
            e.preventDefault();
            const term = resSearchInput.value.trim() || 'Todos los recursos';
            const breadcrumbTerm = document.getElementById('search-breadcrumb-term');
            if (breadcrumbTerm) breadcrumbTerm.textContent = `"${term}"`;
            Store?.recordActivity({
                category: 'SEARCH',
                badge: 'BÚSQUEDA GLOBAL',
                courseCode: 'MA263',
                faculty: 'Buscador Semántico',
                title: `Búsqueda de recursos: "${term}"`,
                subtitle: 'Consulta en Resultados Multi-Asignatura',
                targetUrl: 'resultados.html'
            });
            renderMultiSearchResults();
            notifyUser(`Resultados actualizados para "${term}"`, 'search');
        });

        document.querySelectorAll('.result-course-chip').forEach(chip => {
            chip.addEventListener('click', () => {
                document.querySelectorAll('.result-course-chip').forEach(c => c.classList.remove('active'));
                chip.classList.add('active');
                activeCourseChip = chip.dataset.course;
                renderMultiSearchResults();
            });
        });

        resSortSelect?.addEventListener('change', renderMultiSearchResults);
        document.querySelectorAll('.res-format-cb, #res-verified-only').forEach(el => {
            el.addEventListener('change', renderMultiSearchResults);
        });

        // Alternar vista Lista / Cuadrícula en Resultados (HU-09)
        resListBtn?.addEventListener('click', () => {
            searchResultsContainer.className = 'feed-list';
            resListBtn.classList.add('active');
            resListBtn.setAttribute('aria-pressed', 'true');
            resGridBtn?.classList.remove('active');
            resGridBtn?.setAttribute('aria-pressed', 'false');
        });

        resGridBtn?.addEventListener('click', () => {
            searchResultsContainer.className = 'course-resources-grid';
            resGridBtn.classList.add('active');
            resGridBtn.setAttribute('aria-pressed', 'true');
            resListBtn?.classList.remove('active');
            resListBtn?.setAttribute('aria-pressed', 'false');
        });

        const loadMoreBtn = document.getElementById('load-more-results-btn');
        loadMoreBtn?.addEventListener('click', () => {
            multiCourseResults.push({
                id: 'sr-4',
                courseCode: 'CC18',
                course: 'CC18 Álgebra Lineal',
                typeLabel: 'Solucionario Final',
                format: 'PDF',
                readTime: '12 min lectura',
                votes: 74,
                userVoted: false,
                title: 'Transformaciones Ortogonales, Autovalores y Diagonalización de Formas Cuadráticas',
                tip: 'Incluye comprobación rápida con determinante jacobiano para cambios de base en R² y R³.',
                author: 'Diego Salazar'
            });
            renderMultiSearchResults();
            loadMoreBtn.textContent = 'No hay más recursos para mostrar';
            loadMoreBtn.disabled = true;
            notifyUser('Se cargaron los últimos recursos disponibles', 'done_all');
        });

        renderMultiSearchResults();
    }

    /* C. VISOR.HTML (HU-21 a HU-30) */
    const viewerVoteScore = document.getElementById('viewer-vote-score');
    if (viewerVoteScore) {
        const VISOR_RESOURCE_ID = 'visor-ma263-pc3-2024-1';
        let baseVotes = 142;
        let currentVote = 0;
        const upBtn = document.getElementById('viewer-upvote-btn');
        const downBtn = document.getElementById('viewer-downvote-btn');

        function updateViewerVotes(dir) {
            if (currentVote === dir) {
                const revertDelta = -dir * 5;
                baseVotes -= dir;
                currentVote = 0;
                addKarmaPoints(revertDelta, {
                    category: 'VOTE',
                    badge: `VOTO RETIRADO (${revertDelta > 0 ? '+' : ''}${revertDelta} KARMA)`,
                    courseCode: 'MA263',
                    faculty: 'Facultad de Ingeniería',
                    title: 'Voto retirado en: Solucionario Detallado PC3 2024-1',
                    subtitle: 'Visor de Recursos • MA263 Cálculo II',
                    votes: baseVotes,
                    targetUrl: 'visor.html'
                });
                notifyUser('Voto retirado del recurso', 'undo');
            } else {
                const netStep = dir - currentVote;
                const karmaDelta = netStep * 5;
                baseVotes += netStep;
                currentVote = dir;
                addKarmaPoints(karmaDelta, {
                    category: 'VOTE',
                    badge: dir === 1 ? `UPVOTE (+${karmaDelta} KARMA)` : `DOWNVOTE (${karmaDelta} KARMA)`,
                    courseCode: 'MA263',
                    faculty: 'Facultad de Ingeniería',
                    title: `${dir === 1 ? 'Upvote' : 'Downvote'} en: Solucionario Detallado PC3 2024-1`,
                    subtitle: 'Visor de Recursos • MA263 Cálculo II',
                    votes: baseVotes,
                    targetUrl: 'visor.html'
                });
                notifyUser(dir === 1 ? `¡Upvote registrado! +${karmaDelta} Karma` : 'Downvote registrado', 'local_fire_department');
            }
            viewerVoteScore.textContent = `+${baseVotes}`;
            upBtn?.classList.toggle('active-up', currentVote === 1);
            upBtn?.setAttribute('aria-pressed', String(currentVote === 1));
            downBtn?.classList.toggle('active-down', currentVote === -1);
            downBtn?.setAttribute('aria-pressed', String(currentVote === -1));
        }

        upBtn?.addEventListener('click', () => updateViewerVotes(1));
        downBtn?.addEventListener('click', () => updateViewerVotes(-1));

        const saveBtn = document.getElementById('viewer-save-btn');
        const saveLabel = document.getElementById('viewer-save-label');

        function syncViewerSaveUI() {
            if (!saveBtn || !Store) return;
            const isSaved = Store.isResourceSaved(VISOR_RESOURCE_ID);
            saveBtn.classList.toggle('active', isSaved);
            saveBtn.setAttribute('aria-pressed', String(isSaved));
            if (saveLabel) saveLabel.textContent = isSaved ? 'Guardado' : 'Guardar';
        }

        syncViewerSaveUI();
        window.syncViewerSaveUI = syncViewerSaveUI;

        saveBtn?.addEventListener('click', () => {
            if (!Store) return;
            const isNowSaved = Store.toggleSavedResource({
                id: VISOR_RESOURCE_ID,
                type: 'EXAMEN PASADO',
                courseCode: 'MA263',
                faculty: 'Facultad de Ingeniería',
                title: 'Solucionario Detallado PC3 2024–1 con Gráficos Tridimensionales en Geogebra y Rúbrica Oficial',
                subtitle: 'Cálculo II • Parametrización en coordenadas cilíndricas y rúbrica oficial',
                votes: baseVotes,
                dateLabel: 'Guardado desde el Visor',
                collection: 'Fórmulas & Resúmenes Rápidos',
                fileMeta: 'PDF • 18 Páginas',
                note: ''
            });
            syncViewerSaveUI();
            notifyUser(isNowSaved ? 'Añadido a tu biblioteca personal' : 'Removido de Guardados', 'bookmark');
        });

        let zoomPercent = 100;
        let currentPage = 1;
        const zoomText = document.getElementById('zoom-level-text');
        const docCanvas = document.getElementById('document-sheet-canvas');
        const pageText = document.getElementById('pdf-current-page');

        function applyZoom() {
            if (zoomText) zoomText.textContent = `${zoomPercent}%`;
            if (docCanvas) docCanvas.style.transform = `scale(${zoomPercent / 100})`;
        }

        document.getElementById('zoom-in-btn')?.addEventListener('click', () => { if (zoomPercent < 140) { zoomPercent += 10; applyZoom(); } });
        document.getElementById('zoom-out-btn')?.addEventListener('click', () => { if (zoomPercent > 70) { zoomPercent -= 10; applyZoom(); } });
        document.getElementById('zoom-reset-btn')?.addEventListener('click', () => { zoomPercent = 100; applyZoom(); });
        document.getElementById('pdf-next-page')?.addEventListener('click', () => { if (currentPage < 18) { currentPage++; if (pageText) pageText.textContent = String(currentPage); } });
        document.getElementById('pdf-prev-page')?.addEventListener('click', () => { if (currentPage > 1) { currentPage--; if (pageText) pageText.textContent = String(currentPage); } });

        const modalBackdrop = document.getElementById('resources-modal-backdrop');
        const openModalBtn = document.getElementById('open-resources-modal-btn');
        const closeXBtn = document.getElementById('close-modal-x-btn');
        const closeCancelBtn = document.getElementById('close-modal-cancel-btn');

        function closeResourcesModal() {
            if (modalBackdrop) modalBackdrop.style.display = 'none';
            openModalBtn?.focus();
        }

        openModalBtn?.addEventListener('click', () => { if (modalBackdrop) modalBackdrop.style.display = 'flex'; closeXBtn?.focus(); });
        closeXBtn?.addEventListener('click', closeResourcesModal);
        closeCancelBtn?.addEventListener('click', closeResourcesModal);
        modalBackdrop?.addEventListener('click', e => { if (e.target === modalBackdrop) closeResourcesModal(); });

        const followBtn = document.getElementById('follow-author-btn');
        followBtn?.addEventListener('click', () => {
            const following = followBtn.classList.toggle('active');
            followBtn.setAttribute('aria-pressed', String(following));
            followBtn.textContent = following ? '✓ Siguiendo' : '+ Seguir';
            notifyUser(following ? 'Ahora sigues a Valeria Mendoza' : 'Dejaste de seguir a Valeria Mendoza', 'person_add');
        });

        const commentsData = [
            {
                id: 'c-1',
                author: 'Lucas Peñaloza',
                handle: '@lucas_upc',
                time: 'Hace 2 días',
                text: 'En la parte b de la pregunta 2, ¿por qué se tomó la raíz positiva al despejar z en el cono? ¿No debería considerarse ambas hojas si no especifican que z ≥ 0?',
                likes: 12,
                liked: false,
                showReplies: false,
                replies: [
                    {
                        author: 'Valeria Mendoza',
                        isAuthor: true,
                        time: 'Hace 1 día',
                        text: '¡Buena observación Lucas! En el enunciado dicen que el sólido está limitado inferiormente por el plano z = 0, por eso descartamos la hoja negativa del cono.'
                    }
                ]
            },
            {
                id: 'c-2',
                author: 'Mateo Barandiarán',
                handle: '@mateo_b',
                time: 'Hace 2 días',
                text: '¿Alguien tiene el link directo de la vista interactiva de GeoGebra para rotar el sólido en 3D? No me carga en el navegador móvil.',
                likes: 8,
                liked: false,
                showReplies: true,
                replies: [
                    {
                        author: 'Valeria Mendoza',
                        isAuthor: true,
                        time: 'Hace 1 día',
                        text: 'Hola Mateo, puedes abrirlo directamente desde el botón rojo "Consultar Recursos" en la parte superior.'
                    }
                ]
            }
        ];

        const commentTextarea = document.getElementById('comment-textarea');
        const submitCommentBtn = document.getElementById('submit-comment-btn');
        const commentsContainer = document.getElementById('comments-list-container');
        const commentsCountSpan = document.getElementById('total-comments-count');

        commentTextarea?.addEventListener('input', () => {
            const hasText = commentTextarea.value.trim().length > 0;
            if (submitCommentBtn) {
                submitCommentBtn.disabled = !hasText;
                submitCommentBtn.style.opacity = hasText ? '1' : '0.5';
                submitCommentBtn.style.cursor = hasText ? 'pointer' : 'not-allowed';
            }
        });

        function renderComments() {
            const esc = Store ? Store.escapeHTML : (s => String(s));
            if (commentsCountSpan) commentsCountSpan.textContent = String(commentsData.length);
            if (!commentsContainer) return;

            commentsContainer.innerHTML = commentsData.map(c => `
        <article style="border: 1px solid var(--border-color); border-radius: var(--radius-sm); padding: 1rem;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.45rem;">
            <div>
              <strong style="font-size: 0.88rem;">${esc(c.author)}</strong>
              <span style="font-size: 0.76rem; color: var(--text-muted); margin-left: 0.35rem;">${esc(c.handle)} • ${esc(c.time)}</span>
            </div>
            <button type="button" class="frequent-chip comment-like-btn ${c.liked ? 'active' : ''}" data-id="${esc(c.id)}" aria-label="Dar voto útil al comentario" aria-pressed="${c.liked}">
              👍 Útil (+${c.likes})
            </button>
          </div>
          <p style="font-size: 0.88rem; color: var(--text-secondary); margin-bottom: 0.75rem;">${esc(c.text)}</p>
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <span style="font-size: 0.76rem; color: var(--text-muted);">Hilo de discusión</span>
            <button type="button" class="text-action-btn toggle-replies-btn" data-id="${esc(c.id)}">
              ${c.showReplies ? 'Ocultar respuestas' : `Ver respuestas (${c.replies.length})`}
            </button>
          </div>
          ${c.showReplies ? `
            <div style="margin-top: 0.85rem; margin-left: 1.5rem; padding-left: 1rem; border-left: 3px solid var(--color-primary);">
              ${c.replies.map(r => `
                <div style="background: var(--bg-muted); padding: 0.75rem; border-radius: 6px; margin-bottom: 0.5rem;">
                  <div style="font-size: 0.8rem; margin-bottom: 0.25rem;">
                    <strong>${esc(r.author)}</strong>
                    ${r.isAuthor ? `<span class="code-badge" style="font-size: 0.68rem; margin-left: 0.35rem;">Autor</span>` : ''}
                    <span style="color: var(--text-muted); margin-left: 0.35rem;">• ${esc(r.time)}</span>
                  </div>
                  <p style="font-size: 0.84rem; color: var(--text-secondary);">${esc(r.text)}</p>
                </div>
              `).join('')}
            </div>
          ` : ''}
        </article>
      `).join('');

            commentsContainer.querySelectorAll('.comment-like-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    const item = commentsData.find(x => x.id === btn.dataset.id);
                    if (!item) return;
                    item.liked = !item.liked;
                    item.likes += item.liked ? 1 : -1;
                    addKarmaPoints(item.liked ? 2 : -2, {
                        category: 'VOTE',
                        badge: item.liked ? 'VOTO COMENTARIO (+2 KARMA)' : 'VOTO RETIRADO (-2 KARMA)',
                        courseCode: 'MA263',
                        faculty: 'Facultad de Ingeniería',
                        title: `Voto en comentario de ${item.author}`,
                        subtitle: 'Discusión en Solucionario PC3 2024-1',
                        votes: item.likes,
                        targetUrl: 'visor.html'
                    });
                    renderComments();
                });
            });

            commentsContainer.querySelectorAll('.toggle-replies-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    const item = commentsData.find(x => x.id === btn.dataset.id);
                    if (!item) return;
                    item.showReplies = !item.showReplies;
                    renderComments();
                });
            });
        }

        document.getElementById('new-comment-form')?.addEventListener('submit', e => {
            e.preventDefault();
            const text = commentTextarea.value.trim();
            if (!text) return;
            commentsData.unshift({
                id: `c-${Date.now()}`,
                author: 'Valeria C.',
                handle: '@valeria.upc',
                time: 'Hace un momento',
                text,
                likes: 1,
                liked: true,
                showReplies: false,
                replies: []
            });
            commentTextarea.value = '';
            if (submitCommentBtn) {
                submitCommentBtn.disabled = true;
                submitCommentBtn.style.opacity = '0.5';
            }
            addKarmaPoints(5, {
                category: 'PUBLISH_QUESTION',
                badge: 'COMENTARIO (+5 KARMA)',
                courseCode: 'MA263',
                faculty: 'Facultad de Ingeniería',
                title: `Consulta publicada en Visor: "${text.slice(0, 60)}"`,
                subtitle: 'Solucionario Detallado PC3 2024-1 • MA263',
                votes: 1,
                targetUrl: 'visor.html'
            });
            renderComments();
            notifyUser('¡Comentario publicado en la discusión! +5 Karma', 'forum');
        });

        renderComments();
    }
});


/* 5. MÓDULO 3: COMUNIDAD.HTML, FORO-CURSO.HTML Y DISCUSION.HTML */
document.addEventListener('DOMContentLoaded', () => {
    const Store = window.DataColaboratheStore;
    const triggerCommunityToast = (msg, icon) => Store?.showGlobalToast(msg, icon);
    const addCommunityKarma = (delta, meta) => Store?.addKarma(delta, meta);

    /* A. COMUNIDAD.HTML (REDISEÑO UNIFICADO CON INICIO + HU-41, HU-42) */
    const hubQuestionsGrid = document.getElementById('hub-questions-grid');
    const hubCommunitiesGrid = document.getElementById('hub-communities-grid');

    if (hubQuestionsGrid && hubCommunitiesGrid) {
        const myCommunities = [
            {
                code: 'MA263',
                title: 'Cálculo II',
                accentClass: 'card-accent-burgundy',
                tags: ['Resúmenes', 'Exámenes', 'Guías'],
                members: '1,420 Miembros'
            },
            {
                code: 'CC302',
                title: 'Bases de Datos Avanzadas',
                accentClass: 'card-accent-emerald',
                tags: ['Laboratorios', 'SQL/NoSQL', 'Diagramas'],
                members: '980 Miembros'
            },
            {
                code: 'CC215',
                title: 'Sistemas Operativos',
                accentClass: 'card-accent-dark',
                tags: ['POSIX Threads', 'Memoria Virtual'],
                members: '1,150 Miembros'
            },
            {
                code: 'MA205',
                title: 'Estadística Aplicada I',
                accentClass: 'card-accent-amber',
                tags: ['Modelos R', 'Distribuciones', 'Solucionarios'],
                members: '870 Miembros'
            }
        ];

        const featuredQuestions = [
            {
                id: 'comm-q-1',
                courseCode: 'MA263',
                weekTag: 'Semana 4 • Integrales Impropias',
                weekClass: 'chip-youtube',
                courseLabel: 'MA263 - Cálculo II • Facultad de Ingeniería',
                status: 'Respuesta Docente',
                statusClass: 'chip-drive',
                title: '¿Cómo justificar la convergencia en la integral impropia de la PC3?',
                excerpt: 'Al aplicar el criterio de comparación con 1/x^p en el intervalo [1, ∞), el docente indicó que no basta con calcular el límite L, sino que se debe verificar explícitamente la positividad estricta y continuidad de f(x) antes de invocar la equivalencia de convergencia...',
                votes: 184,
                userVote: 0,
                authorInitial: 'L',
                authorHandle: '@lucas.upc',
                authorCareer: 'Ciencias de la Computación',
                timeAgo: 'Hace 2 horas',
                comments: 18,
                views: '1.4k vistas',
                saved: false
            },
            {
                id: 'comm-q-2',
                courseCode: 'MA263',
                weekTag: 'Semana 5 • Coordenadas Esféricas',
                weekClass: 'chip-pdf',
                courseLabel: 'MA263 - Cálculo II',
                status: 'Solucionario Oficial',
                statusClass: 'chip-drive',
                title: 'Duda en cálculo de volumen con coordenadas esféricas – Examen Parcial MA263',
                excerpt: 'Comparando con el solucionario oficial de la UPC, mi límite de integración de φ va de 0 a π/3 pero el solucionario pone π/6. Adjunto captura del enunciado y el gráfico oficial para ver en qué parte mi cono está rotado erróneamente...',
                votes: 142,
                userVote: 0,
                authorInitial: 'C',
                authorHandle: '@camila.v',
                authorCareer: 'Ingeniería Industrial',
                timeAgo: 'Hace 2 días',
                comments: 12,
                views: '980 vistas',
                saved: false
            },
            {
                id: 'comm-q-3',
                courseCode: 'CC204',
                weekTag: 'Semana 6 • Algoritmos',
                weekClass: 'chip-course',
                courseLabel: 'CC204 - Algoritmos y Estructuras',
                status: 'Sin respuesta',
                statusClass: 'chip-youtube',
                title: 'Rotaciones dobles en inserción de Árboles AVL con factor de equilibrio -2 y +1',
                excerpt: '¿En qué casos exactos se aplica rotación Derecha-Izquierda (RL) frente a una rotación simple a la derecha? No me queda claro cómo se recalculan los factores tras balancear el subárbol...',
                votes: 98,
                userVote: 0,
                authorInitial: 'M',
                authorHandle: '@martin_upc',
                authorCareer: 'Ingeniería de Software',
                timeAgo: 'Hace 3 días',
                comments: 9,
                views: '820 vistas',
                saved: false
            }
        ];

        let activeHubStatus = 'ALL';
        const hubSearchInput = document.getElementById('community-hub-search');
        const hubClearBtn = document.getElementById('community-hub-clear');
        const hubFrequentChips = document.querySelectorAll('.hub-frequent-chip');

        function renderHubCommunities() {
            hubCommunitiesGrid.innerHTML = myCommunities.map(comm => `
        <article class="course-mini-card ${comm.accentClass}">
          <div>
            <div class="course-mini-top">
              <span class="course-code-text">${comm.code}</span>
              <span class="new-resources-badge">Foro Activo</span>
            </div>
            <h3 class="course-mini-title">${comm.title}</h3>
            <div class="course-mini-tags">
              ${comm.tags.map(tag => `<span class="mini-tag">${tag}</span>`).join('')}
            </div>
          </div>
          <div class="course-mini-footer">
            <span class="resource-count">${comm.members}</span>
            <a href="foro-curso.html" class="view-course-btn enter-community-link" data-code="${comm.code}" data-title="${comm.title}">
              Entrar al foro
              <span class="material-symbols-outlined" style="font-size: 1rem;" aria-hidden="true">arrow_forward</span>
            </a>
          </div>
        </article>
      `).join('');

            hubCommunitiesGrid.querySelectorAll('.enter-community-link').forEach(link => {
                link.addEventListener('click', () => {
                    Store?.recordActivity({
                        category: 'VISIT_COURSE',
                        badge: 'COMUNIDAD VISITADA',
                        courseCode: link.dataset.code,
                        faculty: 'Comunidad UPC',
                        title: `Ingreso al foro de comunidad: ${link.dataset.code} • ${link.dataset.title}`,
                        subtitle: 'Acceso desde Mis Comunidades por Curso',
                        targetUrl: 'foro-curso.html'
                    });
                });
            });
        }

        function renderHubQuestions() {
            const esc = Store ? Store.escapeHTML : (s => String(s));
            const q = (hubSearchInput?.value || '').trim().toLowerCase();

            featuredQuestions.forEach(item => {
                if (Store) item.saved = Store.isResourceSaved(item.id);
            });

            const filtered = featuredQuestions.filter(item => {
                const matchStatus = activeHubStatus === 'ALL' || item.status === activeHubStatus;
                const matchQuery = !q ||
                    item.title.toLowerCase().includes(q) ||
                    item.courseLabel.toLowerCase().includes(q) ||
                    item.weekTag.toLowerCase().includes(q) ||
                    item.excerpt.toLowerCase().includes(q);
                return matchStatus && matchQuery;
            });

            if (filtered.length === 0) {
                hubQuestionsGrid.innerHTML = `
          <div class="Publication-card" style="padding: 2rem; justify-content: center; text-align: center;">
            <p>No se encontraron discusiones para este filtro. Prueba seleccionando "Todas" o limpiando el buscador.</p>
          </div>
        `;
                return;
            }

            hubQuestionsGrid.innerHTML = filtered.map(item => `
        <article class="Publication-card">
          <div class="vote-column" aria-label="Votación de pregunta">
            <button type="button" class="vote-btn hub-vote-btn ${item.userVote === 1 ? 'active-up' : ''}" data-id="${esc(item.id)}" data-dir="up" aria-label="Votar positivamente" aria-pressed="${item.userVote === 1}">
              <span class="material-symbols-outlined" aria-hidden="true">arrow_upward</span>
            </button>
            <span class="vote-score">+${item.votes}</span>
            <button type="button" class="vote-btn hub-vote-btn ${item.userVote === -1 ? 'active-down' : ''}" data-id="${esc(item.id)}" data-dir="down" aria-label="Votar negativamente" aria-pressed="${item.userVote === -1}">
              <span class="material-symbols-outlined" aria-hidden="true">arrow_downward</span>
            </button>
          </div>

          <div class="pub-body">
            <div>
              <div class="pub-chips">
                <span class="chip ${item.weekClass}">${esc(item.weekTag)}</span>
                <span class="chip chip-course">${esc(item.courseLabel)}</span>
                <span class="chip ${item.statusClass}">${item.status === 'Sin respuesta' ? item.status : `✓ ${esc(item.status)}`}</span>
              </div>
              <h3 class="pub-title">
                <a href="discusion.html">${esc(item.title)}</a>
              </h3>
              <p class="pub-desc">${esc(item.excerpt)}</p>
            </div>

            <div class="pub-footer">
              <div class="author-info">
                <span class="author-badge" aria-hidden="true">${esc(item.authorInitial)}</span>
                <div class="author-text">
                  <strong>${esc(item.authorHandle)}</strong>
                  <span>${esc(item.authorCareer)}</span>
                </div>
              </div>
              <div class="pub-metrics">
                <span>${esc(item.timeAgo)}</span>
                <span>•</span>
                <span>${item.comments} comentarios</span>
                <span>•</span>
                <span>${esc(item.views)}</span>
              </div>
              <div class="pub-actions">
                <button type="button" class="bookmark-btn hub-save-btn ${item.saved ? 'saved' : ''}" data-id="${esc(item.id)}" aria-label="${item.saved ? 'Quitar duda de guardados' : 'Guardar duda'}" aria-pressed="${item.saved}">
                  <span class="material-symbols-outlined" aria-hidden="true">bookmark</span>
                </button>
                <a href="discusion.html" class="btn-primary">
                  <span>Responder</span>
                  <span class="material-symbols-outlined" style="font-size: 1rem;" aria-hidden="true">reply</span>
                </a>
              </div>
            </div>
          </div>
        </article>
      `).join('');

            hubQuestionsGrid.querySelectorAll('.hub-vote-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    const item = featuredQuestions.find(qItem => qItem.id === btn.dataset.id);
                    if (!item) return;
                    const dir = btn.dataset.dir === 'up' ? 1 : -1;

                    if (item.userVote === dir) {
                        const revertDelta = -dir * 5;
                        item.votes -= dir;
                        item.userVote = 0;
                        addCommunityKarma(revertDelta, {
                            category: 'VOTE',
                            badge: `VOTO RETIRADO (${revertDelta > 0 ? '+' : ''}${revertDelta} KARMA)`,
                            courseCode: item.courseCode,
                            faculty: 'Comunidad Académica',
                            title: `Voto retirado en pregunta: ${item.title}`,
                            subtitle: item.courseLabel,
                            votes: item.votes,
                            targetUrl: 'discusion.html'
                        });
                        triggerCommunityToast('Voto retirado de la pregunta', 'undo');
                    } else {
                        const netStep = dir - item.userVote;
                        const karmaDelta = netStep * 5;
                        item.votes += netStep;
                        item.userVote = dir;
                        addCommunityKarma(karmaDelta, {
                            category: 'VOTE',
                            badge: dir === 1 ? `UPVOTE (+${karmaDelta} KARMA)` : `DOWNVOTE (${karmaDelta} KARMA)`,
                            courseCode: item.courseCode,
                            faculty: 'Comunidad Académica',
                            title: `${dir === 1 ? 'Voto positivo' : 'Voto negativo'} en pregunta: ${item.title}`,
                            subtitle: item.courseLabel,
                            votes: item.votes,
                            targetUrl: 'discusion.html'
                        });
                        triggerCommunityToast(dir === 1 ? `¡Voto positivo registrado! +${karmaDelta} Karma` : 'Voto negativo registrado', 'local_fire_department');
                    }
                    renderHubQuestions();
                });
            });

            hubQuestionsGrid.querySelectorAll('.hub-save-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    const item = featuredQuestions.find(qItem => qItem.id === btn.dataset.id);
                    if (!item || !Store) return;
                    const isNowSaved = Store.toggleSavedResource({
                        id: item.id,
                        type: 'APUNTES',
                        courseCode: item.courseCode,
                        faculty: 'Comunidad Académica',
                        title: item.title,
                        subtitle: item.excerpt,
                        votes: item.votes,
                        dateLabel: 'Guardado desde Comunidad',
                        collection: 'Fórmulas & Resúmenes Rápidos',
                        fileMeta: `Hilo • ${item.comments} comentarios`,
                        note: ''
                    });
                    item.saved = isNowSaved;
                    renderHubQuestions();
                    triggerCommunityToast(isNowSaved ? 'Duda añadida a Mis Guardados' : 'Duda retirada de Guardados', 'bookmark');
                });
            });
        }

        window.refreshCommunityHubUI = renderHubQuestions;

        hubSearchInput?.addEventListener('input', () => {
            hubClearBtn?.classList.toggle('visible', hubSearchInput.value.length > 0);
            renderHubQuestions();
        });

        hubSearchInput?.addEventListener('keydown', e => {
            if (e.key === 'Enter' && hubSearchInput.value.trim()) {
                Store?.recordActivity({
                    category: 'SEARCH',
                    badge: 'BÚSQUEDA FORO',
                    courseCode: 'MA263',
                    faculty: 'Comunidad Académica',
                    title: `Búsqueda de dudas: "${hubSearchInput.value.trim()}"`,
                    subtitle: 'Consulta en Preguntas Destacadas',
                    targetUrl: 'comunidad.html'
                });
            }
        });

        hubClearBtn?.addEventListener('click', () => {
            hubSearchInput.value = '';
            hubClearBtn.classList.remove('visible');
            hubFrequentChips.forEach(c => c.classList.remove('active'));
            renderHubQuestions();
            hubSearchInput.focus();
        });

        hubFrequentChips.forEach(chip => {
            chip.addEventListener('click', () => {
                hubFrequentChips.forEach(c => c.classList.remove('active'));
                chip.classList.add('active');
                const q = chip.dataset.query || '';
                if (hubSearchInput) hubSearchInput.value = q;
                hubClearBtn?.classList.toggle('visible', q.length > 0);
                renderHubQuestions();
            });
        });

        document.querySelectorAll('.hub-status-filter').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.hub-status-filter').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                activeHubStatus = btn.dataset.status;
                renderHubQuestions();
            });
        });

        // Botón flotante "+ Nueva Duda" en comunidad.html (crea el modal unificado si no existe)
        const hubFabDoubtBtn = document.getElementById('fab-community-doubt-btn');
        if (hubFabDoubtBtn && !document.getElementById('new-doubt-modal-backdrop')) {
            const hubModal = document.createElement('div');
            hubModal.id = 'hub-doubt-modal-backdrop';
            hubModal.className = 'unified-modal-backdrop';
            hubModal.setAttribute('role', 'dialog');
            hubModal.setAttribute('aria-modal', 'true');
            hubModal.setAttribute('aria-labelledby', 'hub-doubt-modal-title');
            hubModal.innerHTML = `
        <div class="unified-modal-card">
          <div style="display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 0.35rem;">
            <h2 id="hub-doubt-modal-title" style="font-size: 1.25rem; font-weight: 800;">Publicar Nueva Duda en la Comunidad</h2>
            <button type="button" id="close-hub-doubt-x" class="icon-action-btn" aria-label="Cerrar ventana modal">
              <span class="material-symbols-outlined" aria-hidden="true">close</span>
            </button>
          </div>
          <p style="font-size: 0.83rem; color: var(--text-secondary); margin-bottom: 1.25rem;">
            Comparte tu pregunta académica para recibir apoyo de delegados y compañeros.
          </p>
          <form id="hub-doubt-form" novalidate>
            <div style="margin-bottom: 1rem;">
              <label for="hub-doubt-title" style="display: block; font-size: 0.78rem; font-weight: 800; margin-bottom: 0.35rem;">1. Título o resumen de la duda <span style="color: var(--color-primary);">*</span></label>
              <input type="text" id="hub-doubt-title" maxlength="120" required placeholder="Ej. ¿Cómo acotar el ángulo φ en coordenadas esféricas?" style="width: 100%; padding: 0.65rem 0.85rem; border: 1px solid var(--border-color); border-radius: var(--radius-sm); background: var(--bg-page); font-size: 0.86rem; font-weight: 600;" />
            </div>
            <div style="margin-bottom: 1rem;">
              <label for="hub-doubt-course" style="display: block; font-size: 0.78rem; font-weight: 800; margin-bottom: 0.35rem;">2. Curso asociado <span style="color: var(--color-primary);">*</span></label>
              <select id="hub-doubt-course" class="sort-select" style="width: 100%; padding: 0.65rem 0.85rem; background: var(--bg-page);">
                <option value="MA263">MA263 - Cálculo II</option>
                <option value="CC204">CC204 - Algoritmos y Estructuras</option>
                <option value="CC302">CC302 - Bases de Datos Avanzadas</option>
                <option value="CC215">CC215 - Sistemas Operativos</option>
              </select>
            </div>
            <div style="margin-bottom: 1rem;">
              <label for="hub-doubt-desc" style="display: block; font-size: 0.78rem; font-weight: 800; margin-bottom: 0.35rem;">3. Descripción detallada <span style="color: var(--color-primary);">*</span></label>
              <textarea id="hub-doubt-desc" rows="3" required placeholder="Describe tu duda paso a paso..." style="width: 100%; padding: 0.65rem 0.85rem; border: 1px solid var(--border-color); border-radius: var(--radius-sm); background: var(--bg-page); font-size: 0.84rem;"></textarea>
            </div>
            <div style="background: var(--color-primary-light); border: 1px solid var(--border-color); border-radius: var(--radius-sm); padding: 0.8rem 0.95rem; margin-bottom: 1.25rem;">
              <label class="checkbox-label" style="align-items: flex-start; font-size: 0.76rem; color: var(--text-secondary);">
                <input type="checkbox" id="hub-doubt-integrity" style="margin-top: 0.2rem;" />
                <span>Confirmo que esta consulta cumple con el <strong>Código de Integridad Académica UPC</strong> y tiene fines estrictamente formativos.</span>
              </label>
            </div>
            <div style="display: flex; justify-content: flex-end; gap: 0.65rem;">
              <button type="button" id="cancel-hub-doubt-btn" class="frequent-chip" style="padding: 0.6rem 1.1rem;">Descartar</button>
              <button type="submit" id="submit-hub-doubt-btn" class="btn-primary" disabled style="opacity: 0.45; cursor: not-allowed;">Publicar Duda (+5 Karma)</button>
            </div>
          </form>
        </div>
      `;
            document.body.appendChild(hubModal);

            const hTitle = document.getElementById('hub-doubt-title');
            const hDesc = document.getElementById('hub-doubt-desc');
            const hCourse = document.getElementById('hub-doubt-course');
            const hInt = document.getElementById('hub-doubt-integrity');
            const hSubmit = document.getElementById('submit-hub-doubt-btn');

            function validateHubDoubt() {
                const ok = hTitle.value.trim().length > 0 && hDesc.value.trim().length > 0 && hInt.checked;
                hSubmit.disabled = !ok;
                hSubmit.style.opacity = ok ? '1' : '0.45';
                hSubmit.style.cursor = ok ? 'pointer' : 'not-allowed';
            }

            function closeHubDoubtModal() {
                hubModal.style.display = 'none';
                hubFabDoubtBtn.focus();
            }

            hubFabDoubtBtn.addEventListener('click', () => {
                hubModal.style.display = 'flex';
                validateHubDoubt();
                hTitle.focus();
            });
            document.getElementById('close-hub-doubt-x')?.addEventListener('click', closeHubDoubtModal);
            document.getElementById('cancel-hub-doubt-btn')?.addEventListener('click', closeHubDoubtModal);
            hubModal.addEventListener('click', e => { if (e.target === hubModal) closeHubDoubtModal(); });
            [hTitle, hDesc, hInt].forEach(el => {
                el.addEventListener('input', validateHubDoubt);
                el.addEventListener('change', validateHubDoubt);
            });

            document.getElementById('hub-doubt-form')?.addEventListener('submit', e => {
                e.preventDefault();
                if (hSubmit.disabled) return;
                const title = hTitle.value.trim();
                const excerpt = hDesc.value.trim();
                const code = hCourse.value;
                const courseText = hCourse.options[hCourse.selectedIndex].text;

                featuredQuestions.unshift({
                    id: `comm-q-${Date.now()}`,
                    courseCode: code,
                    weekTag: 'Nueva Consulta',
                    weekClass: 'chip-youtube',
                    courseLabel: courseText,
                    status: 'Sin respuesta',
                    statusClass: 'chip-youtube',
                    title,
                    excerpt,
                    votes: 1,
                    userVote: 1,
                    authorInitial: 'VC',
                    authorHandle: '@valeria.upc',
                    authorCareer: 'Ingeniería de Software',
                    timeAgo: 'Hace un momento',
                    comments: 0,
                    views: '1 vista',
                    saved: false
                });

                document.getElementById('hub-doubt-form').reset();
                closeHubDoubtModal();
                addCommunityKarma(5, {
                    category: 'PUBLISH_QUESTION',
                    badge: 'PREGUNTA PUBLICADA (+5 KARMA)',
                    courseCode: code,
                    faculty: 'Comunidad Académica',
                    title: `Nueva duda publicada: ${title}`,
                    subtitle: courseText,
                    votes: 1,
                    targetUrl: 'comunidad.html'
                });
                renderHubQuestions();
                triggerCommunityToast('¡Duda publicada en la comunidad! Ganaste +5 Karma', 'local_fire_department');
            });
        }

        renderHubCommunities();
        renderHubQuestions();
    }

    /* B. FORO-CURSO.HTML (HU-45, HU-47 CON MODAL UNIFICADO) */
    const forumThreadsList = document.getElementById('course-forum-threads-list');
    if (forumThreadsList) {
        const courseThreads = [
            {
                id: 'th-1',
                week: 'Semana 4',
                topic: 'Integrales Impropias y Convergencia',
                author: '@lucas.upc',
                time: 'Hace 2 horas',
                badge: 'Respuesta Docente',
                votes: 45,
                userVote: 0,
                title: '¿Cómo justificar adecuadamente el criterio del paso al límite para la integral impropia de la PC3?',
                desc: 'Al aplicar el criterio de comparación con 1/x^p en el intervalo [1, ∞), el docente indicó que no basta con calcular el valor del límite L, sino que se debe verificar explícitamente la positividad estricta y continuidad...',
                replies: 3,
                views: 184
            },
            {
                id: 'th-2',
                week: 'Semana 5',
                topic: 'Coordenadas Cilíndricas y Esféricas',
                author: '@valeria.m',
                time: 'Hace 5 horas',
                badge: '',
                votes: 38,
                userVote: 0,
                title: 'Duda con los límites de integración del ángulo θ en la intersección del paraboloide y cono',
                desc: 'En el ejercicio 4 del taller guiado, el cono z = √(x² + y²) corta al paraboloide z = 2 - x² - y². Al proyectar sobre el plano xy la circunferencia tiene radio 1, pero al parametrizar con coordenadas cilíndricas no me queda...',
                replies: 7,
                views: 241
            },
            {
                id: 'th-3',
                week: 'Semana 3',
                topic: 'Longitud de Arco y Curvatura',
                author: '@mateo.b',
                time: 'Ayer',
                badge: '',
                votes: 29,
                userVote: 0,
                title: '¿Cuándo es conveniente parametrizar por longitud de arco en vez de la variable t estándar?',
                desc: 'En las aplicaciones de física del movimiento sobre curvas en R³, se nos pide derivar el vector tangente unitario T(s) y el vector normal N(s). Sin embargo, calcular s(t) e invertir la función casi siempre resulta en...',
                replies: 2,
                views: 112
            }
        ];

        let activeForumFilter = 'ALL';
        const forumSearchInput = document.getElementById('forum-search-input');
        const forumSortSelect = document.getElementById('forum-sort-select');

        function renderForumThreads() {
            const esc = Store ? Store.escapeHTML : (s => String(s));
            const q = (forumSearchInput?.value || '').trim().toLowerCase();

            let filtered = courseThreads.filter(th => {
                const matchFilter = activeForumFilter === 'ALL' || th.week === activeForumFilter || th.badge === activeForumFilter;
                const matchText = !q || th.title.toLowerCase().includes(q) || th.topic.toLowerCase().includes(q) || th.author.toLowerCase().includes(q);
                return matchFilter && matchText;
            });

            const sortMode = forumSortSelect?.value || 'votes-desc';
            filtered.sort((a, b) => {
                if (sortMode === 'votes-desc') return b.votes - a.votes;
                if (sortMode === 'replies-desc') return b.replies - a.replies;
                return 0;
            });

            forumThreadsList.innerHTML = filtered.map(th => `
        <article class="Publication-card">
          <div class="vote-column" aria-label="Votación de discusión">
            <button type="button" class="vote-btn forum-vote-btn ${th.userVote === 1 ? 'active-up' : ''}" data-id="${esc(th.id)}" data-dir="up" aria-label="Votar positivamente" aria-pressed="${th.userVote === 1}">
              <span class="material-symbols-outlined" aria-hidden="true">arrow_upward</span>
            </button>
            <span class="vote-score">+${th.votes}</span>
            <button type="button" class="vote-btn forum-vote-btn ${th.userVote === -1 ? 'active-down' : ''}" data-id="${esc(th.id)}" data-dir="down" aria-label="Votar negativamente" aria-pressed="${th.userVote === -1}">
              <span class="material-symbols-outlined" aria-hidden="true">arrow_downward</span>
            </button>
          </div>
          <div class="pub-body">
            <div>
              <div class="pub-chips" style="justify-content: space-between;">
                <div style="display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
                  <span class="chip chip-youtube">${esc(th.week)}</span>
                  <span style="font-size: 0.78rem; font-weight: 600; color: var(--text-secondary);">${esc(th.topic)}</span>
                  <span style="font-size: 0.78rem; color: var(--text-muted);">• <strong>${esc(th.author)}</strong> • ${esc(th.time)}</span>
                </div>
                ${th.badge ? `<span class="chip chip-drive">✓ ${esc(th.badge)}</span>` : ''}
              </div>
              <h2 class="pub-title" style="margin-top: 0.35rem;">
                <a href="discusion.html">${esc(th.title)}</a>
              </h2>
              <p class="pub-desc">${esc(th.desc)}</p>
            </div>
            <div class="pub-footer">
              <div style="display: flex; align-items: center; gap: 1.25rem; font-size: 0.8rem; color: var(--text-secondary);">
                <a href="discusion.html" style="font-weight: 700; display: inline-flex; align-items: center; gap: 0.35rem;">
                  <span class="material-symbols-outlined" style="font-size: 1rem;" aria-hidden="true">chat_bubble_outline</span>
                  <span>Responder (${th.replies} respuestas)</span>
                </a>
                <span>👁 ${th.views} vistas</span>
              </div>
              <a href="discusion.html" class="btn-primary">
                <span>Responder</span>
                <span class="material-symbols-outlined" style="font-size: 1rem;" aria-hidden="true">reply</span>
              </a>
            </div>
          </div>
        </article>
      `).join('');

            forumThreadsList.querySelectorAll('.forum-vote-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    const item = courseThreads.find(t => t.id === btn.dataset.id);
                    if (!item) return;
                    const dir = btn.dataset.dir === 'up' ? 1 : -1;
                    if (item.userVote === dir) {
                        const revertDelta = -dir * 5;
                        item.votes -= dir;
                        item.userVote = 0;
                        addCommunityKarma(revertDelta, {
                            category: 'VOTE',
                            badge: `VOTO RETIRADO (${revertDelta > 0 ? '+' : ''}${revertDelta} KARMA)`,
                            courseCode: 'MA263',
                            faculty: 'Foro de Cálculo II',
                            title: `Voto retirado en hilo: ${item.title}`,
                            subtitle: `${item.week} • ${item.topic}`,
                            votes: item.votes,
                            targetUrl: 'foro-curso.html'
                        });
                    } else {
                        const netStep = dir - item.userVote;
                        const karmaDelta = netStep * 5;
                        item.votes += netStep;
                        item.userVote = dir;
                        addCommunityKarma(karmaDelta, {
                            category: 'VOTE',
                            badge: dir === 1 ? `UPVOTE (+${karmaDelta} KARMA)` : `DOWNVOTE (${karmaDelta} KARMA)`,
                            courseCode: 'MA263',
                            faculty: 'Foro de Cálculo II',
                            title: `${dir === 1 ? 'Voto positivo' : 'Voto negativo'} en hilo: ${item.title}`,
                            subtitle: `${item.week} • ${item.topic}`,
                            votes: item.votes,
                            targetUrl: 'discusion.html'
                        });
                        triggerCommunityToast(dir === 1 ? `¡Voto positivo en el hilo! +${karmaDelta} Karma` : 'Voto negativo registrado', 'local_fire_department');
                    }
                    renderForumThreads();
                });
            });
        }

        forumSearchInput?.addEventListener('input', renderForumThreads);
        forumSortSelect?.addEventListener('change', renderForumThreads);

        document.querySelectorAll('.forum-filter-pill').forEach(pill => {
            pill.addEventListener('click', () => {
                document.querySelectorAll('.forum-filter-pill').forEach(p => p.classList.remove('active'));
                pill.classList.add('active');
                activeForumFilter = pill.dataset.filter;
                renderForumThreads();
            });
        });

        // Modal Unificado de Nueva Duda / Aporte (HU-47)
        const doubtModal = document.getElementById('new-doubt-modal-backdrop');
        const openDoubtBtn = document.getElementById('open-new-doubt-modal-btn');
        const fabDoubtBtn = document.getElementById('fab-community-doubt-btn');
        const closeDoubtX = document.getElementById('close-doubt-modal-x');
        const cancelDoubtBtn = document.getElementById('cancel-doubt-modal-btn');
        const doubtForm = document.getElementById('new-doubt-form');
        const doubtTitleInput = document.getElementById('doubt-title-input');
        const doubtTitleCounter = document.getElementById('doubt-title-counter');
        const doubtDescInput = document.getElementById('doubt-desc-textarea');
        const doubtIntegrityCb = document.getElementById('doubt-integrity-checkbox');
        const doubtErrorMsg = document.getElementById('doubt-form-error');
        const doubtFileInput = document.getElementById('doubt-file-input');
        const doubtFileLabel = document.getElementById('doubt-file-label-text');
        const submitDoubtBtn = document.getElementById('submit-doubt-btn');

        function validateDoubtModal() {
            const len = doubtTitleInput ? doubtTitleInput.value.trim().length : 0;
            if (doubtTitleCounter) doubtTitleCounter.textContent = `${len} / 120 chars`;
            const isValid = len > 0 && doubtDescInput?.value.trim().length > 0 && doubtIntegrityCb?.checked;
            if (submitDoubtBtn) {
                submitDoubtBtn.disabled = !isValid;
                submitDoubtBtn.style.opacity = isValid ? '1' : '0.45';
                submitDoubtBtn.style.cursor = isValid ? 'pointer' : 'not-allowed';
            }
            if (isValid && doubtErrorMsg) doubtErrorMsg.style.display = 'none';
        }

        function openDoubtModal() {
            if (doubtModal) doubtModal.style.display = 'flex';
            validateDoubtModal();
            doubtTitleInput?.focus();
        }

        function closeDoubtModal() {
            if (doubtModal) doubtModal.style.display = 'none';
            if (doubtErrorMsg) doubtErrorMsg.style.display = 'none';
            openDoubtBtn?.focus();
        }

        openDoubtBtn?.addEventListener('click', openDoubtModal);
        fabDoubtBtn?.addEventListener('click', openDoubtModal);
        closeDoubtX?.addEventListener('click', closeDoubtModal);
        cancelDoubtBtn?.addEventListener('click', closeDoubtModal);
        doubtModal?.addEventListener('click', e => { if (e.target === doubtModal) closeDoubtModal(); });

        [doubtTitleInput, doubtDescInput, doubtIntegrityCb].forEach(el => {
            el?.addEventListener('input', validateDoubtModal);
            el?.addEventListener('change', validateDoubtModal);
        });

        doubtFileInput?.addEventListener('change', () => {
            const file = doubtFileInput.files?.[0];
            if (!file) return;
            if (file.size > 25 * 1024 * 1024) {
                doubtErrorMsg.textContent = 'El archivo supera el límite máximo permitido de 25 MB.';
                doubtErrorMsg.style.display = 'block';
                doubtFileInput.value = '';
                return;
            }
            if (doubtFileLabel) doubtFileLabel.textContent = `✓ Archivo adjunto: ${file.name} (${Math.max(1, Math.round(file.size / 1024))} KB)`;
        });

        doubtForm?.addEventListener('submit', e => {
            e.preventDefault();
            const title = doubtTitleInput.value.trim();
            const desc = doubtDescInput.value.trim();

            if (!title || !desc || !doubtIntegrityCb.checked) {
                doubtErrorMsg.textContent = 'Completa título, descripción y marca el Código de Integridad Académica UPC.';
                doubtErrorMsg.style.display = 'block';
                return;
            }

            const selectedWeek = document.getElementById('doubt-eval-select')?.value || 'Semana 4';
            const selectedTopic = document.getElementById('doubt-topic-select')?.value || 'Cambio de Variable';

            courseThreads.unshift({
                id: `th-${Date.now()}`,
                week: selectedWeek,
                topic: selectedTopic,
                author: '@valeria.upc',
                time: 'Hace un momento',
                badge: '',
                votes: 1,
                userVote: 1,
                title,
                desc,
                replies: 0,
                views: 1
            });

            const badgeCount = document.getElementById('forum-threads-badge-count');
            if (badgeCount) badgeCount.textContent = String(parseInt(badgeCount.textContent, 10) + 1);

            doubtForm.reset();
            if (doubtFileLabel) doubtFileLabel.textContent = '📎 Haz clic o arrastra tu foto de cuaderno, PDF o captura...';
            closeDoubtModal();

            addCommunityKarma(5, {
                category: 'PUBLISH_QUESTION',
                badge: 'PREGUNTA PUBLICADA (+5 KARMA)',
                courseCode: 'MA263',
                faculty: 'Foro de Cálculo II',
                title: `Nueva duda publicada: ${title}`,
                subtitle: `${selectedWeek} • ${selectedTopic}`,
                votes: 1,
                targetUrl: 'foro-curso.html'
            });

            renderForumThreads();
            triggerCommunityToast('¡Duda publicada en Cálculo II! Ganaste +5 Karma', 'local_fire_department');
        });

        renderForumThreads();
    }

    /* C. DISCUSION.HTML (REDISEÑO LIMPIO, GALERÍA LIGHTBOX, RESPUESTAS - HU-43) */
    const answersListContainer = document.getElementById('discussion-answers-list');
    if (answersListContainer) {
        const DISCUSION_RESOURCE_ID = 'disc-ma263-pc3-rivas-q4';

        const discussionAnswers = [
            {
                id: 'ans-1',
                initials: 'VM',
                author: 'Valeria Mendoza',
                handle: '@valeria.m',
                time: 'Hace 15 min',
                roleBadge: 'Respuesta Validada / Ayudante de Cátedra',
                isAccepted: true,
                isDelegate: true,
                votes: 24,
                userVoted: false,
                text: 'El detalle está en que en el cono z = √(x² + y²) el ángulo φ se mide desde el eje z positivo hacia abajo, por lo que el cono corresponde exactamente a φ = π/4. El Jacobiano en esféricas siempre debe tomarse en valor absoluto positivo |J| = ρ² sen(φ). Si te sale negativo es porque invertiste los límites en la integral de φ (debe ser de 0 a π/4, no al revés). Revisa que ρ vaya de 0 a 2 cos(φ).',
                showReplyForm: false,
                comments: [
                    {
                        author: 'Joaquín Saldaña',
                        time: 'Hace 10 min',
                        text: '¡Exacto Valeria! Había invertido el límite de φ. Al ponerlo de 0 a π/4 el volumen me cuadró con la clave.'
                    }
                ]
            },
            {
                id: 'ans-2',
                initials: 'MB',
                author: 'Mateo Barandiarán',
                handle: '@mateo_b',
                time: 'Hace 10 min',
                roleBadge: '',
                isAccepted: false,
                isDelegate: false,
                votes: 9,
                userVoted: false,
                text: 'Confirmo lo que dice Valeria. Además ten cuidado con la proyección en el plano xy: al estar restringido al primer octante, θ debe variar únicamente entre 0 y π/2.',
                showReplyForm: false,
                comments: []
            }
        ];

        let answerFilterMode = 'votes';

        function renderDiscussionAnswers() {
            const esc = Store ? Store.escapeHTML : (s => String(s));
            let list = [...discussionAnswers];

            if (answerFilterMode === 'delegate') {
                list = list.filter(a => a.isDelegate);
            } else if (answerFilterMode === 'votes') {
                list.sort((a, b) => (Number(b.isAccepted) - Number(a.isAccepted)) || (b.votes - a.votes));
            }

            const totalCountEl = document.getElementById('answers-total-count');
            if (totalCountEl) totalCountEl.textContent = String(list.length);

            answersListContainer.innerHTML = list.map(ans => `
        <article class="catalog-course-card ${ans.isAccepted ? 'answer-card-validated' : ''}" style="padding: 1.35rem;">
          <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 0.75rem;">
            <div style="display: flex; align-items: center; gap: 0.7rem; flex-wrap: wrap;">
              <span class="user-avatar" style="width: 36px; height: 36px; font-size: 0.8rem; background: ${ans.isAccepted ? 'var(--color-secondary)' : 'var(--bg-muted)'}; color: ${ans.isAccepted ? '#FFF' : 'var(--text-main)'};" aria-hidden="true">${esc(ans.initials)}</span>
              <div>
                <div style="display: flex; align-items: center; gap: 0.45rem; flex-wrap: wrap;">
                  <strong style="font-size: 0.92rem;">${esc(ans.author)}</strong>
                  <span style="font-size: 0.76rem; color: var(--text-muted);">${esc(ans.handle)}</span>
                  ${ans.isAccepted ? `<span class="chip chip-drive" style="font-size: 0.7rem;">✓ ${esc(ans.roleBadge)}</span>` : ''}
                </div>
                <span style="font-size: 0.74rem; color: var(--text-muted);">${esc(ans.time)}</span>
              </div>
            </div>
          </div>

          <p style="font-size: 0.9rem; color: var(--text-main); line-height: 1.65; margin-bottom: 1rem;">
            ${esc(ans.text)}
          </p>

          <div style="display: flex; align-items: center; gap: 0.6rem; flex-wrap: wrap;">
            <button type="button" class="frequent-chip ans-vote-btn ${ans.userVoted ? 'active' : ''}" data-id="${esc(ans.id)}" aria-label="Votar respuesta como útil" aria-pressed="${ans.userVoted}">
              👍 Útil (+${ans.votes})
            </button>
            <button type="button" class="frequent-chip ans-comment-toggle-btn" data-id="${esc(ans.id)}" style="border-color: transparent;">
              💬 Comentar ${ans.comments.length > 0 ? `(${ans.comments.length})` : ''}
            </button>
          </div>

          ${ans.comments.length > 0 ? `
            <div style="margin-top: 0.85rem; margin-left: 1rem; padding-left: 0.85rem; border-left: 2px solid var(--border-color); display: flex; flex-direction: column; gap: 0.5rem;">
              ${ans.comments.map(c => `
                <div style="background: var(--bg-page); padding: 0.6rem 0.8rem; border-radius: 6px; font-size: 0.82rem;">
                  <strong>${esc(c.author)}</strong> <span style="color: var(--text-muted); font-size: 0.74rem;">• ${esc(c.time)}</span>
                  <p style="color: var(--text-secondary); margin-top: 0.2rem;">${esc(c.text)}</p>
                </div>
              `).join('')}
            </div>
          ` : ''}

          ${ans.showReplyForm ? `
            <form class="inline-reply-form" data-id="${esc(ans.id)}" style="display: flex; gap: 0.5rem; margin-top: 0.75rem;">
              <input type="text" required placeholder="Añade un comentario breve a esta respuesta..." style="flex: 1; padding: 0.5rem 0.75rem; border: 1px solid var(--border-color); border-radius: 6px; background: var(--bg-page); font-size: 0.82rem;" />
              <button type="submit" class="btn-primary" style="padding: 0.45rem 0.9rem; font-size: 0.8rem;">Enviar</button>
            </form>
          ` : ''}
        </article>
      `).join('');

            answersListContainer.querySelectorAll('.ans-vote-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    const target = discussionAnswers.find(a => a.id === btn.dataset.id);
                    if (!target) return;
                    target.userVoted = !target.userVoted;
                    const delta = target.userVoted ? 5 : -5;
                    target.votes += target.userVoted ? 1 : -1;
                    addCommunityKarma(delta, {
                        category: 'VOTE',
                        badge: target.userVoted ? 'VOTO RESPUESTA (+5 KARMA)' : 'VOTO RETIRADO (-5 KARMA)',
                        courseCode: 'MA263',
                        faculty: 'Comunidad Cálculo II',
                        title: `${target.userVoted ? 'Voto útil' : 'Voto retirado'} a la respuesta de ${target.author}`,
                        subtitle: 'Pregunta 4 • PC3 Rivas (Coordenadas Esféricas)',
                        votes: target.votes,
                        targetUrl: 'discusion.html'
                    });
                    triggerCommunityToast(target.userVoted ? '¡Voto útil registrado! +5 Karma' : 'Voto retirado', 'thumb_up');
                    renderDiscussionAnswers();
                });
            });

            answersListContainer.querySelectorAll('.ans-comment-toggle-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    const target = discussionAnswers.find(a => a.id === btn.dataset.id);
                    if (!target) return;
                    target.showReplyForm = !target.showReplyForm;
                    renderDiscussionAnswers();
                });
            });

            answersListContainer.querySelectorAll('.inline-reply-form').forEach(form => {
                form.addEventListener('submit', e => {
                    e.preventDefault();
                    const target = discussionAnswers.find(a => a.id === form.dataset.id);
                    const input = form.querySelector('input');
                    const txt = input?.value.trim();
                    if (!target || !txt) return;
                    target.comments.push({ author: 'Valeria C.', time: 'Hace un momento', text: txt });
                    target.showReplyForm = false;
                    renderDiscussionAnswers();
                    triggerCommunityToast('Comentario añadido a la respuesta', 'chat');
                });
            });
        }

        // Copiar LaTeX desde data-latex limpio (HU-43 CA01)
        document.getElementById('copy-latex-btn')?.addEventListener('click', async () => {
            const codeEl = document.getElementById('latex-formula-code');
            const latex = codeEl?.dataset.latex || codeEl?.textContent.trim() || '';
            try {
                await navigator.clipboard.writeText(latex);
                triggerCommunityToast('Fórmula LaTeX copiada al portapapeles', 'content_copy');
            } catch (err) {
                triggerCommunityToast('Fórmula lista para copiar', 'info');
            }
        });

        // Galería de 2 miniaturas ampliables en Lightbox (Sólido 3D y Apuntes PC3)
        const lightbox = document.getElementById('image-lightbox-modal');
        const lightboxTitle = document.getElementById('lightbox-title');
        const lightboxBody = document.getElementById('lightbox-body');
        const closeLightboxBtn = document.getElementById('close-lightbox-btn');
        let lastThumbBtn = null;

        document.querySelectorAll('.evidence-thumb-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                lastThumbBtn = btn;
                const type = btn.dataset.evidence;
                if (type === 'solido') {
                    if (lightboxTitle) lightboxTitle.textContent = 'Sólido 3D — Cono y Casquete Esférico (Vista ampliada)';
                    if (lightboxBody) {
                        lightboxBody.innerHTML = `
              <svg viewBox="0 0 360 210" width="100%" style="max-width: 440px;" role="img" aria-label="Gráfico ampliado del sólido acotado por esfera y cono">
                <rect width="360" height="210" fill="#F4F1F8" rx="8" />
                <line x1="180" y1="15" x2="180" y2="195" stroke="#574142" stroke-dasharray="4 3" />
                <line x1="50" y1="170" x2="310" y2="170" stroke="#574142" />
                <path d="M100 80 Q180 18 260 80" fill="rgba(139,30,45,0.16)" stroke="#8B1E2D" stroke-width="2.5" />
                <ellipse cx="180" cy="80" rx="80" ry="22" fill="rgba(139,30,45,0.08)" stroke="#8B1E2D" stroke-width="2" />
                <path d="M100 80 L180 170 L260 80" fill="rgba(0,108,78,0.12)" stroke="#006C4E" stroke-width="2.5" />
                <text x="195" y="135" fill="#006C4E" font-family="monospace" font-size="13" font-weight="bold">φ = π/4</text>
              </svg>
              <p style="font-size: 0.84rem; color: var(--text-secondary); margin-top: 0.75rem;">
                Frontera superior: esfera ρ = 2 · Frontera cónica: z = √(x² + y²) ⇒ φ = π/4.
              </p>
            `;
                    }
                } else {
                    if (lightboxTitle) lightboxTitle.textContent = 'Apuntes PC3 — Desarrollo en Cuaderno (Vista ampliada)';
                    if (lightboxBody) {
                        lightboxBody.innerHTML = `
              <div style="background: #F6F2E9; padding: 1.5rem; border-radius: 8px; text-align: left; font-family: monospace; line-height: 1.8;">
                <p><strong>Paso 1:</strong> x² + y² + z² = ρ²  ⇒  Jacobiano |J| = ρ² sen(φ)</p>
                <p><strong>Paso 2:</strong> Intersección cono-esfera: ρ cos(φ) = ρ sen(φ)  ⇒  tan(φ) = 1  ⇒  φ = π/4</p>
                <p style="color: var(--color-primary); font-weight: 700;"><strong>Integral:</strong> ∫₀²π ∫₀^(π/4) ∫₀² ρ⁴ sen(φ) dρ dφ dθ</p>
              </div>
            `;
                    }
                }
                if (lightbox) lightbox.style.display = 'flex';
                closeLightboxBtn?.focus();
            });
        });

        function closeLightbox() {
            if (lightbox) lightbox.style.display = 'none';
            lastThumbBtn?.focus();
        }

        closeLightboxBtn?.addEventListener('click', closeLightbox);
        lightbox?.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });

        // Guardar, Seguir y Compartir discusión (HU-43 CA02)
        const saveDiscBtn = document.getElementById('save-discussion-btn');
        function syncDiscussionSaveUI() {
            if (!saveDiscBtn || !Store) return;
            const isSaved = Store.isResourceSaved(DISCUSION_RESOURCE_ID);
            saveDiscBtn.classList.toggle('active', isSaved);
            saveDiscBtn.setAttribute('aria-pressed', String(isSaved));
            const labelSpan = saveDiscBtn.querySelector('span:last-child');
            if (labelSpan) labelSpan.textContent = isSaved ? 'Duda guardada' : 'Guardar duda';
        }

        syncDiscussionSaveUI();
        window.syncDiscussionSaveUI = syncDiscussionSaveUI;

        saveDiscBtn?.addEventListener('click', () => {
            if (!Store) return;
            const isNowSaved = Store.toggleSavedResource({
                id: DISCUSION_RESOURCE_ID,
                type: 'APUNTES',
                courseCode: 'MA263',
                faculty: 'Facultad de Ingeniería',
                title: '¿Cómo plantear el cambio de variables en la pregunta 4 de la PC3 del profe Rivas?',
                subtitle: 'Discusión verificada con solución paso a paso en coordenadas esféricas',
                votes: 24,
                dateLabel: 'Guardado desde Comunidad',
                collection: 'Fórmulas & Resúmenes Rápidos',
                fileMeta: 'Hilo • 2 respuestas',
                note: 'Revisar límites de φ = π/4 explicados por la ayudante.'
            });
            syncDiscussionSaveUI();
            triggerCommunityToast(isNowSaved ? 'Duda añadida a Mis Guardados' : 'Duda retirada de Guardados', 'bookmark');
        });

        document.getElementById('follow-discussion-btn')?.addEventListener('click', e => {
            const btn = e.currentTarget;
            const following = btn.classList.toggle('active');
            btn.setAttribute('aria-pressed', String(following));
            triggerCommunityToast(following ? 'Recibirás alertas de nuevas respuestas' : 'Notificaciones desactivadas para este hilo', 'notifications');
        });

        document.getElementById('share-discussion-btn')?.addEventListener('click', async () => {
            try {
                await navigator.clipboard.writeText(window.location.href);
                triggerCommunityToast('Enlace de la discusión copiado al portapapeles', 'link');
            } catch (err) {
                triggerCommunityToast('Copia la dirección desde la barra del navegador.', 'info');
            }
        });

        const answerTextarea = document.getElementById('answer-editor-textarea');
        document.querySelectorAll('.format-insert-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                if (!answerTextarea) return;
                answerTextarea.value += btn.dataset.snippet;
                answerTextarea.focus();
            });
        });

        document.getElementById('discussion-answer-form')?.addEventListener('submit', e => {
            e.preventDefault();
            const content = answerTextarea.value.trim();
            if (!content) return;

            discussionAnswers.push({
                id: `ans-${Date.now()}`,
                initials: 'VC',
                author: 'Valeria C.',
                handle: '@valeria.upc',
                time: 'Hace un momento',
                roleBadge: '',
                isAccepted: false,
                isDelegate: true,
                votes: 1,
                userVoted: true,
                text: content,
                showReplyForm: false,
                comments: []
            });

            answerTextarea.value = '';
            addCommunityKarma(5, {
                category: 'PUBLISH_ANSWER',
                badge: 'RESPUESTA (+5 KARMA)',
                courseCode: 'MA263',
                faculty: 'Comunidad Cálculo II',
                title: 'Respuesta publicada en: ¿Cómo plantear el cambio de variables en la pregunta 4 de la PC3?',
                subtitle: `Extracto: "${content.slice(0, 70)}"`,
                votes: 1,
                targetUrl: 'discusion.html'
            });

            renderDiscussionAnswers();
            triggerCommunityToast('¡Respuesta publicada con éxito! Ganaste +5 Karma', 'local_fire_department');
        });

        document.querySelectorAll('.answer-filter-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.answer-filter-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                answerFilterMode = btn.dataset.mode;
                renderDiscussionAnswers();
            });
        });

        renderDiscussionAnswers();
    }
});


/* 6. MÓDULO 4: PERFIL (DESBLOQUEO POR RANGO), GUARDADOS, HISTORIAL Y SYNC */
document.addEventListener('DOMContentLoaded', () => {
    const Store = window.DataColaboratheStore;
    if (!Store) return;

    const {
        WARDROBE_FRAMES,
        escapeHTML,
        showGlobalToast,
        isFrameUnlocked,
        computeDateGroupLabel,
        formatHourHHMM,
        formatRelativeAgo
    } = Store;

    let refreshProfileWardrobe = null;
    let refreshSavedView = null;
    let refreshHistoryView = null;

    /* A. PERFIL.HTML (ARMARIO DE DESBLOQUEO POR RANGO SIN COMPRAS - HU-40) */
    const wardrobeGrid = document.getElementById('wardrobe-frames-grid');
    if (wardrobeGrid) {
        function renderWardrobe() {
            const state = Store.getState();

            wardrobeGrid.innerHTML = WARDROBE_FRAMES.map(frame => {
                const unlocked = isFrameUnlocked(frame.id, state.karma);
                const isEquipped = state.equippedFrame === frame.id;

                let cardClass = '';
                let statusTag = '';
                let actionBtn = '';

                if (isEquipped) {
                    cardClass = 'frame-card-equipped';
                    statusTag = `<span class="chip chip-youtube" style="font-size: 0.68rem;">ACTIVO</span>`;
                    actionBtn = `
            <button type="button" class="btn-primary" disabled style="width: 100%; justify-content: center; background: var(--text-main);">
              ✓ EQUIPADO
            </button>
          `;
                } else if (unlocked) {
                    statusTag = `<span class="chip chip-drive" style="font-size: 0.68rem;">DESBLOQUEADO</span>`;
                    actionBtn = `
            <button type="button" class="frequent-chip wardrobe-equip-btn" data-frame-id="${escapeHTML(frame.id)}" style="width: 100%; padding: 0.55rem; font-weight: 700;">
              Equipar marco
            </button>
          `;
                } else {
                    cardClass = 'frame-card-locked';
                    statusTag = `<span class="rank-requirement-pill">🔒 Rango ${escapeHTML(frame.reqRankRoman)}</span>`;
                    actionBtn = `
            <button type="button" class="frequent-chip" disabled style="width: 100%; padding: 0.55rem; opacity: 0.65; cursor: not-allowed;">
              🔒 Bloqueado (${frame.minKarma} pts)
            </button>
          `;
                }

                return `
          <article class="catalog-course-card ${cardClass}" style="padding: 1.15rem;">
            <div>
              <div style="display: flex; align-items: center; justify-content: space-between; gap: 0.4rem; margin-bottom: 0.75rem;">
                <strong style="font-size: 0.88rem;">${escapeHTML(frame.name)}</strong>
                ${statusTag}
              </div>

              <div style="background: ${frame.previewBg}; border-radius: var(--radius-sm); height: 84px; display: flex; align-items: center; justify-content: center; margin-bottom: 0.75rem;">
                <span class="user-avatar" style="width: 48px; height: 48px; box-shadow: ${frame.boxShadow}; ${unlocked ? '' : 'filter: grayscale(1); opacity: 0.55;'}" aria-hidden="true">
                  ${unlocked ? escapeHTML(frame.badgeIcon) : '🔒'}
                </span>
              </div>

              <p style="font-size: 0.78rem; color: var(--text-secondary); margin-bottom: 1rem;">
                ${escapeHTML(frame.desc)}
              </p>
            </div>
            ${actionBtn}
          </article>
        `;
            }).join('');

            wardrobeGrid.querySelectorAll('.wardrobe-equip-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    const result = Store.equipFrame(btn.dataset.frameId);
                    showGlobalToast(result.msg, result.ok ? 'auto_awesome' : 'lock');
                    renderWardrobe();
                });
            });
        }

        refreshProfileWardrobe = renderWardrobe;

        // Botón DEMO para probar el desbloqueo progresivo de rangos (+60 Karma)
        document.getElementById('simulate-karma-btn')?.addEventListener('click', () => {
            Store.addKarma(60, {
                category: 'VOTE',
                badge: 'DEMO (+60 KARMA)',
                courseCode: 'PERFIL',
                faculty: 'Modo Demostración',
                title: 'Simulación de prueba: +60 pts para validar subida de rango',
                subtitle: 'Demostración de desbloqueo automático en el Armario Estético',
                targetUrl: 'perfil.html'
            });
            renderWardrobe();
            showGlobalToast('[DEMO] +60 Karma sumados a tu reputación acumulada', 'science');
        });

        let bannerToggle = false;
        document.getElementById('change-banner-btn')?.addEventListener('click', () => {
            bannerToggle = !bannerToggle;
            const banner = document.getElementById('profile-cover-banner');
            if (banner) {
                banner.style.background = bannerToggle
                    ? 'linear-gradient(120deg, #006C4E 0%, #1B1B21 100%)'
                    : 'linear-gradient(120deg, #8B1E2D 0%, #6B0119 100%)';
            }
            showGlobalToast('Portada de perfil actualizada', 'palette');
        });

        // Ordenamiento funcional de Aportes Publicados en Perfil
        document.getElementById('profile-posts-sort')?.addEventListener('change', e => {
            const list = document.getElementById('profile-published-list');
            if (!list) return;
            const cards = Array.from(list.children);
            cards.reverse().forEach(card => list.appendChild(card));
            showGlobalToast(e.target.value === 'recent' ? 'Aportes ordenados por fecha reciente' : 'Aportes ordenados por más votados', 'sort');
        });

        renderWardrobe();
    }

    /* B. GUARDADOS.HTML (HU-35, HU-36, HU-37) */
    const savedItemsContainer = document.getElementById('saved-items-container');
    const savedCollectionsList = document.getElementById('saved-collections-list');

    if (savedItemsContainer && savedCollectionsList) {
        let activeCollection = 'ALL';
        let activeDocType = 'ALL';
        const savedSearchInput = document.getElementById('saved-search-input');
        const savedClearBtn = document.getElementById('saved-clear-search-btn');
        const savedSortSelect = document.getElementById('saved-sort-select');
        const savedGridBtn = document.getElementById('saved-grid-btn');
        const savedListBtn = document.getElementById('saved-list-btn');

        function renderCollectionsSidebar() {
            const state = Store.getState();
            if (!state.collections.some(c => c.id === activeCollection)) activeCollection = 'ALL';

            savedCollectionsList.innerHTML = state.collections.map(col => {
                const count = col.id === 'ALL'
                    ? state.savedResources.length
                    : state.savedResources.filter(r => r.collection === col.id).length;
                return `
          <button type="button" class="area-pill-btn saved-collection-btn ${activeCollection === col.id ? 'active' : ''}" data-collection="${escapeHTML(col.id)}" style="display: flex; align-items: center; justify-content: space-between;">
            <span>📁 ${escapeHTML(col.name)}</span>
            <span class="facet-count">${count}</span>
          </button>
        `;
            }).join('');

            savedCollectionsList.querySelectorAll('.saved-collection-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    activeCollection = btn.dataset.collection;
                    renderCollectionsSidebar();
                    renderSavedResources();
                });
            });
        }

        const savedCoursesList = document.getElementById('saved-courses-list');

        function renderSavedCoursesSidebar() {
            if (!savedCoursesList) return;
            const { savedCourses } = Store.getState();

            if (savedCourses.length === 0) {
                savedCoursesList.innerHTML = `<p style="font-size: 0.78rem; color: var(--text-muted); padding: 0.25rem 0;">Aún no guardas cursos del catálogo.</p>`;
                return;
            }

            savedCoursesList.innerHTML = savedCourses.map(c => `
            <div style="display: flex; align-items: center; justify-content: space-between; gap: 0.4rem; padding: 0.45rem 0.65rem; border-radius: var(--radius-sm); background: var(--bg-page); font-size: 0.8rem;">
                <a href="${c.code === 'MA263' ? 'curso.html' : 'index.html#view-catalog'}" style="font-weight: 600; color: var(--text-main); flex: 1;">
                <strong>${escapeHTML(c.code)}</strong> · ${escapeHTML(c.title)}
                </a>
                <button type="button" class="remove-saved-course-btn" data-code="${escapeHTML(c.code)}" aria-label="Quitar curso guardado" style="color: var(--text-muted); font-weight: 800; padding: 0 0.25rem;">✕</button>
            </div>
            `).join('');

            savedCoursesList.querySelectorAll('.remove-saved-course-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    Store.toggleSavedCourse({ code: btn.dataset.code });
                    renderSavedCoursesSidebar();
                    showGlobalToast(`${btn.dataset.code} quitado de Cursos Guardados`, 'bookmark_remove');
                });
            });
        }

        function renderSavedResources() {
            const state = Store.getState();
            const q = (savedSearchInput?.value || '').trim().toLowerCase();
            const allCourseCbs = Array.from(document.querySelectorAll('.saved-course-cb'));
            const checkedCourses = allCourseCbs.filter(c => c.checked).map(c => c.value);
            const allCoursesChecked = checkedCourses.length === allCourseCbs.length;

            const totalBadge = document.getElementById('saved-total-badge');
            if (totalBadge) totalBadge.textContent = String(state.savedResources.length);

            allCourseCbs.forEach(cb => {
                const countEl = cb.closest('label')?.querySelector('.facet-count');
                if (countEl) {
                    const count = state.savedResources.filter(r => r.courseCode === cb.value).length;
                    countEl.textContent = String(count);
                }
            });

            let filtered = state.savedResources.filter(item => {
                const matchCollection = activeCollection === 'ALL' || item.collection === activeCollection;
                const matchType = activeDocType === 'ALL' || item.type === activeDocType;
                const matchCourse = allCoursesChecked || checkedCourses.includes(item.courseCode);
                const matchText = !q || item.title.toLowerCase().includes(q) || item.courseCode.toLowerCase().includes(q) || item.subtitle.toLowerCase().includes(q);
                return matchCollection && matchType && matchCourse && matchText;
            });

            const sortBy = savedSortSelect?.value || 'recent';
            if (sortBy === 'votes') filtered.sort((a, b) => b.votes - a.votes);
            else if (sortBy === 'alpha') filtered.sort((a, b) => a.title.localeCompare(b.title));

            if (filtered.length === 0) {
                savedItemsContainer.innerHTML = `
          <div class="catalog-course-card" style="grid-column: 1 / -1; text-align: center; padding: 2.5rem;">
            <h3>No se encontraron recursos guardados con estos filtros</h3>
            <p style="color: var(--text-secondary); margin-top: 0.4rem;">Prueba seleccionando "Todos los guardados" o limpiando el buscador.</p>
          </div>
        `;
                return;
            }

            savedItemsContainer.innerHTML = filtered.map(item => `
        <article class="catalog-course-card">
          <div>
            <div class="course-card-header">
              <div class="pub-chips" style="margin-bottom: 0;">
                <span class="chip chip-youtube">${escapeHTML(item.type)}</span>
                <span class="chip chip-course">${escapeHTML(item.courseCode)}</span>
                <span class="chip chip-faculty">${escapeHTML(item.faculty)}</span>
              </div>
              <button type="button" class="bookmark-btn saved remove-saved-btn" data-id="${escapeHTML(item.id)}" aria-label="Quitar recurso de mis guardados" title="Quitar de Mis Guardados">
                <span class="material-symbols-outlined" aria-hidden="true">bookmark_remove</span>
              </button>
            </div>
            <h2 class="course-card-title" style="margin: 0.65rem 0 0.35rem;">${escapeHTML(item.title)}</h2>
            <p class="course-card-desc" style="margin-bottom: 0.75rem;">${escapeHTML(item.subtitle)}</p>
            <div style="display: flex; align-items: center; justify-content: space-between; background: var(--bg-muted); padding: 0.45rem 0.75rem; border-radius: var(--radius-sm); font-size: 0.78rem; margin-bottom: 0.75rem;">
              <strong style="color: var(--color-primary);">↑ +${Number(item.votes) || 0} upvotes</strong>
              <span style="color: var(--text-muted);">🕒 ${escapeHTML(item.dateLabel)}</span>
            </div>
            <div style="display: flex; align-items: center; justify-content: space-between; font-size: 0.76rem; color: var(--text-secondary); margin-bottom: 0.85rem;">
              <span class="mini-tag">📁 ${escapeHTML(item.collection)}</span>
              <span>${escapeHTML(item.fileMeta)}</span>
            </div>
            ${item.note ? `<div class="resource-note-box"><strong>Nota guardada:</strong> ${escapeHTML(item.note)}</div>` : ''}
          </div>
          <div class="course-card-footer" style="justify-content: space-between; gap: 0.5rem;">
            <a href="${item.id.startsWith('disc-') || item.id.startsWith('comm-') ? 'discusion.html' : 'visor.html'}" class="btn-primary saved-open-link" data-id="${escapeHTML(item.id)}" style="flex: 1; justify-content: center;">
              <span class="material-symbols-outlined" style="font-size: 1rem;" aria-hidden="true">visibility</span>
              <span>Abrir Publicación</span>
            </a>
          </div>
        </article>
      `).join('');

            savedItemsContainer.querySelectorAll('.remove-saved-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    Store.removeSavedById(btn.dataset.id);
                    renderCollectionsSidebar();
                    renderSavedResources();
                    showGlobalToast('Recurso removido de tu biblioteca personal', 'delete');
                });
            });

            savedItemsContainer.querySelectorAll('.saved-open-link').forEach(link => {
                link.addEventListener('click', () => {
                    const target = state.savedResources.find(r => r.id === link.dataset.id);
                    if (target) {
                        Store.recordActivity({
                            category: 'VIEW_RESOURCE',
                            badge: 'RECURSO VISTO',
                            courseCode: target.courseCode,
                            faculty: target.faculty,
                            title: target.title,
                            subtitle: `Abierto desde Mis Guardados (${target.collection})`,
                            votes: target.votes,
                            targetUrl: target.id.startsWith('disc-') || target.id.startsWith('comm-') ? 'discusion.html' : 'visor.html'
                        });
                    }
                });
            });
        }

        refreshSavedView = () => { renderCollectionsSidebar(); renderSavedCoursesSidebar(); renderSavedResources(); };

        savedSearchInput?.addEventListener('input', () => {
            savedClearBtn?.classList.toggle('visible', savedSearchInput.value.length > 0);
            renderSavedResources();
        });
        savedClearBtn?.addEventListener('click', () => {
            savedSearchInput.value = '';
            savedClearBtn.classList.remove('visible');
            renderSavedResources();
            savedSearchInput.focus();
        });
        savedSortSelect?.addEventListener('change', renderSavedResources);
        document.querySelectorAll('.saved-course-cb').forEach(cb => cb.addEventListener('change', renderSavedResources));
        document.querySelectorAll('.saved-type-pill').forEach(pill => {
            pill.addEventListener('click', () => {
                document.querySelectorAll('.saved-type-pill').forEach(p => p.classList.remove('active'));
                pill.classList.add('active');
                activeDocType = pill.dataset.type;
                renderSavedResources();
            });
        });

        savedGridBtn?.addEventListener('click', () => {
            savedItemsContainer.classList.add('grid-view');
            savedItemsContainer.classList.remove('list-view');
            savedGridBtn.classList.add('active');
            savedListBtn?.classList.remove('active');
        });
        savedListBtn?.addEventListener('click', () => {
            savedItemsContainer.classList.add('list-view');
            savedItemsContainer.classList.remove('grid-view');
            savedListBtn.classList.add('active');
            savedGridBtn?.classList.remove('active');
        });

        const colModal = document.getElementById('new-collection-modal');
        const openColBtn = document.getElementById('open-collection-modal-btn');
        const colNameInput = document.getElementById('collection-name-input');
        function closeCollectionModal() { if (colModal) colModal.style.display = 'none'; openColBtn?.focus(); }

        openColBtn?.addEventListener('click', () => { if (colModal) colModal.style.display = 'flex'; colNameInput?.focus(); });
        document.getElementById('close-collection-modal-x')?.addEventListener('click', closeCollectionModal);
        document.getElementById('cancel-collection-modal-btn')?.addEventListener('click', closeCollectionModal);
        document.getElementById('create-collection-form')?.addEventListener('submit', e => {
            e.preventDefault();
            const name = colNameInput.value.trim();
            if (!name) return;
            Store.addCollection(name);
            colNameInput.value = '';
            activeCollection = name;
            closeCollectionModal();
            renderCollectionsSidebar();
            renderSavedResources();
            showGlobalToast(`Colección "${name}" creada en tu biblioteca`, 'folder');
        });

        renderCollectionsSidebar();
        renderSavedCoursesSidebar();
        renderSavedResources();
    }

    /* C. HISTORIAL.HTML (LÍNEA DE TIEMPO ISO + RANGOS Y ARMARIO - HU-38, HU-39) */
    const historyTimelineContainer = document.getElementById('history-timeline-container');
    if (historyTimelineContainer) {
        // Actualizar texto del 3er filtro para reflejar el modelo de Rangos (sin compras)
        const shopTabBtn = document.querySelector('.history-tab-filter[data-filter="SHOP"]');
        if (shopTabBtn) shopTabBtn.textContent = '🏆 Rangos y Armario';

        let activeHistoryTab = 'ALL';
        const historySearchInput = document.getElementById('history-search-input');

        function matchesHistoryTab(itemCategory, tabFilter) {
            if (tabFilter === 'ALL') return true;
            if (tabFilter === 'VOTE') return ['VOTE', 'PUBLISH_QUESTION', 'PUBLISH_ANSWER'].includes(itemCategory);
            if (tabFilter === 'SHOP') return ['RANK_UP', 'EQUIP_FRAME', 'SHOP_PURCHASE'].includes(itemCategory);
            return itemCategory === tabFilter;
        }

        function getCategoryIcon(category) {
            switch (category) {
                case 'RANK_UP': return 'emoji_events';
                case 'EQUIP_FRAME':
                case 'SHOP_PURCHASE': return 'auto_awesome';
                case 'VOTE': return 'thumb_up';
                case 'PUBLISH_QUESTION': return 'help';
                case 'PUBLISH_ANSWER': return 'forum';
                case 'SAVE_RESOURCE': return 'bookmark_added';
                case 'REMOVE_SAVED': return 'bookmark_remove';
                case 'SEARCH': return 'search';
                case 'VISIT_COURSE': return 'school';
                default: return 'visibility';
            }
        }

        function renderHistoryTimeline() {
            const state = Store.getState();
            const q = (historySearchInput?.value || '').trim().toLowerCase();
            const allCourseCbs = Array.from(document.querySelectorAll('.history-course-cb'));
            const checkedCourses = allCourseCbs.filter(c => c.checked).map(c => c.value);
            const allCoursesChecked = checkedCourses.length === allCourseCbs.length;

            const totalCountSpan = document.getElementById('history-total-count');
            if (totalCountSpan) totalCountSpan.textContent = String(state.historyItems.length);

            const filtered = state.historyItems.filter(item => {
                const matchTab = matchesHistoryTab(item.category, activeHistoryTab);
                const matchCourse = allCoursesChecked || checkedCourses.includes(item.courseCode);
                const matchText = !q ||
                    item.title.toLowerCase().includes(q) ||
                    item.courseCode.toLowerCase().includes(q) ||
                    item.subtitle.toLowerCase().includes(q) ||
                    item.badge.toLowerCase().includes(q);
                return matchTab && matchCourse && matchText;
            });

            if (filtered.length === 0) {
                historyTimelineContainer.innerHTML = `
          <div class="catalog-course-card" style="text-align: center; padding: 2.5rem;">
            <h3>No hay registros en tu historial con estos filtros</h3>
            <p style="color: var(--text-secondary); margin-top: 0.4rem;">Tu actividad de lectura, búsquedas, guardados, votos y ascensos de rango aparecerá aquí.</p>
          </div>
        `;
                return;
            }

            const groups = {};
            filtered.forEach(item => {
                const groupLabel = computeDateGroupLabel(item.createdAt);
                if (!groups[groupLabel]) groups[groupLabel] = [];
                groups[groupLabel].push(item);
            });

            historyTimelineContainer.innerHTML = Object.keys(groups).map(groupName => `
        <section aria-label="${escapeHTML(groupName)}">
          <div style="display: flex; align-items: center; gap: 0.6rem; margin-bottom: 0.9rem;">
            <span style="width: 10px; height: 10px; border-radius: 50%; background: var(--color-primary);"></span>
            <h2 style="font-size: 0.82rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em;">${escapeHTML(groupName)}</h2>
            <span style="font-size: 0.76rem; color: var(--text-muted);">${groups[groupName].length} registro${groups[groupName].length > 1 ? 's' : ''}</span>
          </div>
          <div style="display: flex; flex-direction: column; gap: 0.95rem;">
            ${groups[groupName].map(item => `
              <article class="Publication-card" style="align-items: center; padding: 1.15rem 1.35rem; gap: 1.15rem;">
                <div style="width: 52px; height: 52px; border-radius: var(--radius-sm); background: var(--color-primary-light); color: var(--color-primary); display: flex; flex-direction: column; align-items: center; justify-content: center; flex-shrink: 0; font-size: 0.72rem; font-weight: 800;">
                  <span class="material-symbols-outlined" style="font-size: 1.1rem;" aria-hidden="true">${getCategoryIcon(item.category)}</span>
                  <span>${escapeHTML(formatHourHHMM(item.createdAt))}</span>
                </div>
                <div style="flex: 1;">
                  <div class="pub-chips" style="margin-bottom: 0.35rem;">
                    <span class="chip chip-youtube">${escapeHTML(item.badge)}</span>
                    <span class="chip chip-course">${escapeHTML(item.courseCode)}</span>
                    <span class="chip chip-faculty">${escapeHTML(item.faculty)}</span>
                  </div>
                  <h3 style="font-size: 1.02rem; font-weight: 800; margin-bottom: 0.2rem;">${escapeHTML(item.title)}</h3>
                  <p style="font-size: 0.82rem; color: var(--text-secondary); margin-bottom: 0.5rem;">${escapeHTML(item.subtitle)}</p>
                  <div style="font-size: 0.76rem; color: var(--text-muted); display: flex; gap: 0.85rem;">
                    <strong style="color: var(--color-primary);">• ${Number(item.votes) || 0} pts ref.</strong>
                    <span>🕒 ${escapeHTML(formatRelativeAgo(item.createdAt))}</span>
                  </div>
                </div>
                <div style="display: flex; align-items: center; gap: 0.5rem;">
                  <button type="button" class="bookmark-btn delete-history-item-btn" data-id="${escapeHTML(item.id)}" aria-label="Eliminar registro del historial" title="Borrar del historial">
                    <span class="material-symbols-outlined" aria-hidden="true">delete</span>
                  </button>
                  <a href="${escapeHTML(item.targetUrl || 'visor.html')}" class="btn-primary">
                    <span>Abrir</span>
                    <span class="material-symbols-outlined" style="font-size: 1rem;" aria-hidden="true">open_in_new</span>
                  </a>
                </div>
              </article>
            `).join('')}
          </div>
        </section>
      `).join('');

            historyTimelineContainer.querySelectorAll('.delete-history-item-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    Store.removeHistoryById(btn.dataset.id);
                    renderHistoryTimeline();
                    showGlobalToast('Registro eliminado de tu línea de tiempo', 'delete');
                });
            });
        }

        refreshHistoryView = renderHistoryTimeline;

        historySearchInput?.addEventListener('input', renderHistoryTimeline);
        document.querySelectorAll('.history-tab-filter').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.history-tab-filter').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                activeHistoryTab = btn.dataset.filter;
                renderHistoryTimeline();
            });
        });
        document.querySelectorAll('.history-course-cb').forEach(cb => cb.addEventListener('change', renderHistoryTimeline));
        document.getElementById('reset-history-courses-btn')?.addEventListener('click', () => {
            document.querySelectorAll('.history-course-cb').forEach(cb => { cb.checked = true; });
            renderHistoryTimeline();
        });
        document.getElementById('clear-all-history-btn')?.addEventListener('click', () => {
            if (window.confirm('¿Estás seguro de que deseas limpiar todo tu historial de visualización?')) {
                Store.clearAllHistory();
                renderHistoryTimeline();
                showGlobalToast('Tu historial de visualización ha sido limpiado', 'delete_sweep');
            }
        });

        renderHistoryTimeline();
    }

    /* D. SINCRONIZACIÓN ENTRE PESTAÑAS (EVENTO STORAGE) */
    window.addEventListener('storage', event => {
        if (event.key === Store.STORAGE_KEY) {
            Store.syncGlobalUI();
            if (typeof refreshProfileWardrobe === 'function') refreshProfileWardrobe();
            if (typeof refreshSavedView === 'function') refreshSavedView();
            if (typeof refreshHistoryView === 'function') refreshHistoryView();
            if (typeof window.refreshHomeFeedUI === 'function') window.refreshHomeFeedUI();
            if (typeof window.refreshCommunityHubUI === 'function') window.refreshCommunityHubUI();
            if (typeof window.syncViewerSaveUI === 'function') window.syncViewerSaveUI();
            if (typeof window.syncDiscussionSaveUI === 'function') window.syncDiscussionSaveUI();
        }
    });
});


/* 7. MÓDULO 5: MODAL DE SUBIDA SIMPLE Y EDITOR AVANZADO (HU-31 a HU-34) */
document.addEventListener('DOMContentLoaded', () => {
    const Store = window.DataColaboratheStore;
    const showUploadToast = (msg, icon) => Store?.showGlobalToast(msg, icon);

    /* A. MODAL GLOBAL DE SUBIDA SIMPLE (#fab-upload-btn) */
    const fabUploadBtn = document.getElementById('fab-upload-btn');
    if (fabUploadBtn) {
        const modalBackdrop = document.createElement('div');
        modalBackdrop.id = 'simple-upload-modal-backdrop';
        modalBackdrop.className = 'unified-modal-backdrop';
        modalBackdrop.setAttribute('role', 'dialog');
        modalBackdrop.setAttribute('aria-modal', 'true');
        modalBackdrop.setAttribute('aria-labelledby', 'simple-upload-modal-title');

        modalBackdrop.innerHTML = `
      <div class="unified-modal-card">
        <div style="display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 0.35rem;">
          <h2 id="simple-upload-modal-title" style="font-size: 1.25rem; font-weight: 800;">Compartir Material con la Comunidad UPC</h2>
          <button type="button" id="close-simple-upload-x" class="icon-action-btn" aria-label="Cerrar ventana modal">
            <span class="material-symbols-outlined" aria-hidden="true">close</span>
          </button>
        </div>
        <p style="font-size: 0.83rem; color: var(--text-secondary); margin-bottom: 1.25rem;">
          Añadir enlaces directos a apuntes, soluciones y recursos útiles de manera inmediata.
        </p>

        <form id="simple-upload-form" novalidate>
          <div style="margin-bottom: 1rem;">
            <label for="simple-resource-link" style="display: block; font-size: 0.78rem; font-weight: 800; margin-bottom: 0.35rem;">
              1. Enlace o Archivo del Recurso <span style="color: var(--color-primary);">*</span>
            </label>
            <div style="display: flex; gap: 0.5rem;">
              <input type="text" id="simple-resource-link" required placeholder="Pega un enlace web o selecciona un archivo (PDF, Word, Imagen)..." style="flex: 1; padding: 0.65rem 0.85rem; border: 1px solid var(--border-color); border-radius: var(--radius-sm); background: var(--bg-page); font-size: 0.84rem;" />
              <label for="simple-file-picker" class="frequent-chip" style="cursor: pointer; display: inline-flex; align-items: center; gap: 0.3rem; white-space: nowrap;">
                <span class="material-symbols-outlined" style="font-size: 1rem;" aria-hidden="true">upload_file</span>
                <span>Subir archivo</span>
              </label>
              <input type="file" id="simple-file-picker" class="sr-only" />
            </div>
          </div>

          <div style="margin-bottom: 1rem;">
            <label for="simple-resource-title" style="display: block; font-size: 0.78rem; font-weight: 800; margin-bottom: 0.35rem;">
              2. Título claro y descriptivo del recurso <span style="color: var(--color-primary);">*</span>
            </label>
            <input type="text" id="simple-resource-title" required maxlength="120" value="Solucionario Completo PC2 2024-2 con Gráficas y Paso a Paso" style="width: 100%; padding: 0.65rem 0.85rem; border: 1px solid var(--border-color); border-radius: var(--radius-sm); background: var(--bg-page); font-size: 0.86rem; font-weight: 600;" />
          </div>

          <div style="margin-bottom: 1rem;">
            <label for="simple-resource-course" style="display: block; font-size: 0.78rem; font-weight: 800; margin-bottom: 0.35rem;">
              3. Curso <span style="color: var(--color-primary);">*</span>
            </label>
            <select id="simple-resource-course" class="sort-select" style="width: 100%; padding: 0.65rem 0.85rem; background: var(--bg-page);">
              <option value="MA263">MA263 · Cálculo II (Ingeniería)</option>
              <option value="CC204">CC204 · Algoritmos y Estructuras</option>
              <option value="CC302">CC302 · Bases de Datos Avanzadas</option>
              <option value="CC215">CC215 · Sistemas Operativos</option>
              <option value="FN22">FN22 · Finanzas de Empresa</option>
            </select>
          </div>

          <div style="margin-bottom: 0.75rem;">
            <div style="display: flex; justify-content: space-between; font-size: 0.78rem; margin-bottom: 0.35rem;">
              <label for="simple-resource-note"><strong>4. Anotación del recurso</strong> <span style="color: var(--text-muted);">(Opcional)</span></label>
              <span style="color: var(--text-muted); font-size: 0.72rem;">Máx. 140 chars</span>
            </div>
            <input type="text" id="simple-resource-note" maxlength="140" value="Revisar el ejercicio 3: contiene el cambio a coordenadas cilíndricas paso a paso." style="width: 100%; padding: 0.65rem 0.85rem; border: 1px solid var(--border-color); border-radius: var(--radius-sm); background: var(--bg-page); font-size: 0.84rem;" />
          </div>

          <div style="margin-bottom: 1rem;">
            <a href="subir-material.html" id="go-to-advanced-editor-link" class="text-action-btn" style="font-size: 0.8rem; font-weight: 800; display: inline-flex; align-items: center; gap: 0.35rem;">
              <span class="material-symbols-outlined" style="font-size: 1rem;" aria-hidden="true">tune</span>
              <span>¿Deseas agregar más especificaciones? Presiona Aquí</span>
            </a>
          </div>

          <div style="background: var(--color-primary-light); border: 1px solid var(--border-color); border-radius: var(--radius-sm); padding: 0.8rem 0.95rem; margin-bottom: 1.25rem;">
            <label class="checkbox-label" style="align-items: flex-start; font-size: 0.76rem; color: var(--text-secondary);">
              <input type="checkbox" id="simple-integrity-cb" style="margin-top: 0.2rem;" />
              <span>Confirmo que este material es de acceso libre y colaborativo para estudiantes de la UPC y no viola el código de integridad académica ni incluye contenido bajo muros de pago privados.</span>
            </label>
          </div>

          <div style="display: flex; justify-content: flex-end; gap: 0.75rem;">
            <button type="button" id="cancel-simple-upload-btn" class="frequent-chip" style="padding: 0.6rem 1.1rem;">Descartar</button>
            <button type="submit" id="submit-simple-upload-btn" class="btn-primary" disabled style="opacity: 0.45; cursor: not-allowed;">
              <span class="material-symbols-outlined" style="font-size: 1rem;" aria-hidden="true">upload</span>
              <span>Publicar (+10 Karma)</span>
            </button>
          </div>
        </form>
      </div>
    `;

        document.body.appendChild(modalBackdrop);

        const simpleLinkInput = document.getElementById('simple-resource-link');
        const simpleTitleInput = document.getElementById('simple-resource-title');
        const simpleCourseSelect = document.getElementById('simple-resource-course');
        const simpleFilePicker = document.getElementById('simple-file-picker');
        const simpleIntegrityCb = document.getElementById('simple-integrity-cb');
        const simpleSubmitBtn = document.getElementById('submit-simple-upload-btn');

        function validateSimpleModal() {
            const isValid = simpleTitleInput.value.trim().length > 0 &&
                simpleLinkInput.value.trim().length > 0 &&
                simpleIntegrityCb.checked;
            simpleSubmitBtn.disabled = !isValid;
            simpleSubmitBtn.style.opacity = isValid ? '1' : '0.45';
            simpleSubmitBtn.style.cursor = isValid ? 'pointer' : 'not-allowed';
        }

        function closeSimpleModal() {
            modalBackdrop.style.display = 'none';
            fabUploadBtn.focus();
        }

        fabUploadBtn.addEventListener('click', () => {
            modalBackdrop.style.display = 'flex';
            validateSimpleModal();
            simpleLinkInput.focus();
        });
        document.getElementById('close-simple-upload-x')?.addEventListener('click', closeSimpleModal);
        document.getElementById('cancel-simple-upload-btn')?.addEventListener('click', closeSimpleModal);
        modalBackdrop.addEventListener('click', e => { if (e.target === modalBackdrop) closeSimpleModal(); });

        simpleFilePicker?.addEventListener('change', () => {
            const file = simpleFilePicker.files?.[0];
            if (file) {
                simpleLinkInput.value = `Archivo local: ${file.name} (${Math.max(1, Math.round(file.size / 1024))} KB)`;
                validateSimpleModal();
            }
        });

        [simpleLinkInput, simpleTitleInput, simpleIntegrityCb].forEach(el => {
            el?.addEventListener('input', validateSimpleModal);
            el?.addEventListener('change', validateSimpleModal);
        });

        document.getElementById('go-to-advanced-editor-link')?.addEventListener('click', () => {
            try {
                sessionStorage.setItem('DataColaboratheDraftUpload', JSON.stringify({
                    title: simpleTitleInput.value.trim(),
                    course: simpleCourseSelect.value,
                    link: simpleLinkInput.value.trim(),
                    note: document.getElementById('simple-resource-note')?.value.trim() || ''
                }));
            } catch (err) { /* ignore */ }
        });

        document.getElementById('simple-upload-form')?.addEventListener('submit', e => {
            e.preventDefault();
            if (simpleSubmitBtn.disabled) return;
            const title = simpleTitleInput.value.trim();
            const courseCode = simpleCourseSelect.value;

            Store?.addKarma(10, {
                category: 'PUBLISH_QUESTION',
                badge: 'APORTE PUBLICADO (+10 KARMA)',
                courseCode,
                faculty: 'Repositorio Colaborativo UPC',
                title: `Nuevo material compartido: ${title}`,
                subtitle: `Publicado mediante subida rápida • Curso ${courseCode}`,
                votes: 1,
                targetUrl: 'visor.html'
            });

            closeSimpleModal();
            showUploadToast('¡Material publicado con éxito! Ganaste +10 Karma', 'local_fire_department');
        });
    }

    /* B. SUBIR-MATERIAL.HTML (EDITOR AVANZADO — HU-31 a HU-34) */
    const advancedForm = document.getElementById('advanced-upload-form');
    if (advancedForm) {
        const advTitleInput = document.getElementById('adv-title-input');
        const advTitleCounter = document.getElementById('adv-title-char-count');
        const advCourseSelect = document.getElementById('adv-course-select');
        const advTagsList = document.getElementById('adv-tags-list');
        const advTagInput = document.getElementById('adv-tag-input');
        const advAddTagBtn = document.getElementById('adv-add-tag-btn');
        const advIntegrityCb = document.getElementById('adv-integrity-checkbox');
        const advSubmitBtn = document.getElementById('adv-submit-publish-btn');
        const advHint = document.getElementById('adv-validation-hint');

        let tags = ['Coordenadas Cilíndricas', 'Jacobianos', 'Integrales Múltiples'];

        try {
            const draftRaw = sessionStorage.getItem('DataColaboratheDraftUpload');
            if (draftRaw) {
                const draft = JSON.parse(draftRaw);
                if (draft.title) advTitleInput.value = draft.title;
                if (draft.course) advCourseSelect.value = draft.course;
                if (draft.link) {
                    const firstUrl = document.getElementById('adv-url-input-1');
                    if (firstUrl) firstUrl.value = draft.link;
                }
                sessionStorage.removeItem('DataColaboratheDraftUpload');
            }
        } catch (err) { /* ignore */ }

        function renderTags() {
            const esc = Store ? Store.escapeHTML : (s => String(s));
            advTagsList.innerHTML = tags.map((tag, idx) => `
        <span class="active-filter-chip" style="background: var(--bg-surface); font-weight: 700;">
          <span>${esc(tag)}</span>
          <button type="button" class="remove-tag-chip-btn" data-index="${idx}" aria-label="Eliminar etiqueta ${esc(tag)}" style="margin-left: 0.25rem; color: var(--text-muted); font-weight: 800;">✕</button>
        </span>
      `).join('');

            advTagsList.querySelectorAll('.remove-tag-chip-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    tags.splice(Number(btn.dataset.index), 1);
                    renderTags();
                });
            });
        }

        function addTagFromInput() {
            const raw = advTagInput.value.replace(/,/g, '').trim();
            if (!raw) return;
            if (!tags.some(t => t.toLowerCase() === raw.toLowerCase())) {
                tags.push(raw);
                renderTags();
            }
            advTagInput.value = '';
            advTagInput.focus();
        }

        advTagInput?.addEventListener('keydown', e => {
            if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addTagFromInput(); }
        });
        advAddTagBtn?.addEventListener('click', addTagFromInput);

        const linksContainer = document.getElementById('adv-links-container');
        document.getElementById('add-web-link-row-btn')?.addEventListener('click', () => {
            const row = document.createElement('div');
            row.className = 'adv-link-row';
            row.style.cssText = 'padding: 0.9rem 1rem; border: 1px solid var(--border-color); border-radius: var(--radius-sm); background: var(--bg-page); display: flex; gap: 0.5rem; align-items: center;';
            row.innerHTML = `
        <input type="url" class="adv-url-input" placeholder="https://drive.google.com/... o https://youtu.be/..." style="flex: 1; padding: 0.6rem 0.85rem; border: 1px solid var(--border-color); border-radius: 6px; background: var(--bg-surface); font-family: monospace; font-size: 0.82rem;" />
        <button type="button" class="bookmark-btn remove-link-row-btn" aria-label="Eliminar fila de enlace">
          <span class="material-symbols-outlined" aria-hidden="true">delete</span>
        </button>
      `;
            row.querySelector('.remove-link-row-btn').addEventListener('click', () => row.remove());
            linksContainer.appendChild(row);
        });

        const MAX_FILES = 10;

        // --- Documentos múltiples (máx. 10) ---
        const uploadedDocs = [];
        const docInput = document.getElementById('adv-doc-file-input');
        const docDropzone = document.getElementById('adv-doc-dropzone');
        const docStatusText = document.getElementById('adv-doc-status-text');
        const docPreviewList = document.getElementById('adv-doc-preview-list');

        function renderDocsList() {
            const esc = Store ? Store.escapeHTML : (s => String(s));

            if (docStatusText) {
                docStatusText.textContent = uploadedDocs.length > 0
                    ? `✓ ${uploadedDocs.length} de ${MAX_FILES} documento(s) listo(s)`
                    : '📄 Ningún archivo seleccionado (Haz clic o arrastra tu PDF aquí)';
            }
            if (!docPreviewList) return;

            docPreviewList.innerHTML = uploadedDocs.map((file, idx) => {
                const kb = Math.max(1, Math.round(file.size / 1024));
                const sizeLabel = kb > 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`;
                return `
                  <div style="padding: 0.6rem 0.85rem; background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: 6px; display: flex; align-items: center; justify-content: space-between; gap: 0.5rem;">
                    <div style="font-size: 0.8rem;">
                      <strong>${esc(file.name)}</strong>
                      <span style="color: var(--text-muted); margin-left: 0.5rem;">${sizeLabel}</span>
                    </div>
                    <button type="button" class="text-action-btn adv-remove-doc-item" data-idx="${idx}" style="color: var(--color-primary);">
                      ✕ Eliminar
                    </button>
                  </div>
                `;
            }).join('');

            docPreviewList.querySelectorAll('.adv-remove-doc-item').forEach(btn => {
                btn.addEventListener('click', () => {
                    uploadedDocs.splice(Number(btn.dataset.idx), 1);
                    renderDocsList();
                });
            });
        }

        function addDocFiles(fileList) {
            for (const file of Array.from(fileList || [])) {
                if (uploadedDocs.length >= MAX_FILES) {
                    showUploadToast(`Máximo ${MAX_FILES} documentos permitidos`, 'warning');
                    break;
                }
                uploadedDocs.push(file);
            }
            renderDocsList();
        }

        docInput?.addEventListener('change', () => {
            addDocFiles(docInput.files);
            docInput.value = '';
        });
        docDropzone?.addEventListener('dragover', e => { e.preventDefault(); docDropzone.style.borderColor = 'var(--color-primary)'; });
        docDropzone?.addEventListener('dragleave', () => { docDropzone.style.borderColor = 'var(--border-color)'; });
        docDropzone?.addEventListener('drop', e => {
            e.preventDefault();
            docDropzone.style.borderColor = 'var(--border-color)';
            addDocFiles(e.dataTransfer?.files);
        });

        // --- Imágenes múltiples con vista previa (máx. 10) ---
        const uploadedImgs = [];
        const imgInput = document.getElementById('adv-img-file-input');
        const imgDropzone = document.getElementById('adv-img-dropzone');
        const imgStatusText = document.getElementById('adv-img-status-text');
        const imgPreviewList = document.getElementById('adv-img-preview-list');

        function renderImgsList() {
            const esc = Store ? Store.escapeHTML : (s => String(s));

            if (imgStatusText) {
                imgStatusText.textContent = uploadedImgs.length > 0
                    ? `✓ ${uploadedImgs.length} de ${MAX_FILES} imagen(es) cargada(s)`
                    : '🖼️ Ninguna imagen seleccionada (Arrastra aquí tus fotos de cuaderno o haz clic)';
            }
            if (!imgPreviewList) return;

            imgPreviewList.innerHTML = uploadedImgs.map((item, idx) => `
              <div style="padding: 0.75rem; background: var(--bg-surface); border: 1px solid var(--border-color); border-radius: 6px; display: flex; align-items: center; justify-content: space-between; gap: 1rem;">
                <div style="display: flex; align-items: center; gap: 0.75rem;">
                  <img src="${item.previewUrl}" alt="Vista previa de ${esc(item.name)}" style="width: 56px; height: 56px; object-fit: cover; border-radius: 6px; border: 1px solid var(--border-color);" />
                  <div style="font-size: 0.8rem;">
                    <strong style="display: block;">${esc(item.name)}</strong>
                    <span style="color: var(--color-secondary); font-weight: 700;">${item.sizeLabel}</span>
                  </div>
                </div>
                <button type="button" class="bookmark-btn adv-remove-img-item" data-idx="${idx}" aria-label="Eliminar imagen">
                  <span class="material-symbols-outlined" aria-hidden="true">delete</span>
                </button>
              </div>
            `).join('');

            imgPreviewList.querySelectorAll('.adv-remove-img-item').forEach(btn => {
                btn.addEventListener('click', () => {
                    uploadedImgs.splice(Number(btn.dataset.idx), 1);
                    renderImgsList();
                });
            });
        }

        function addImageFiles(fileList) {
            const images = Array.from(fileList || []).filter(f => f.type.startsWith('image/'));
            for (const file of images) {
                if (uploadedImgs.length >= MAX_FILES) {
                    showUploadToast(`Máximo ${MAX_FILES} imágenes permitidas`, 'warning');
                    break;
                }
                const kb = Math.max(1, Math.round(file.size / 1024));
                const entry = { name: file.name, sizeLabel: `${kb} KB`, previewUrl: '' };
                uploadedImgs.push(entry);

                const reader = new FileReader();
                reader.onload = e => {
                    entry.previewUrl = String(e.target?.result || '');
                    renderImgsList();
                };
                reader.readAsDataURL(file);
            }
            renderImgsList();
        }

        imgInput?.addEventListener('change', () => {
            addImageFiles(imgInput.files);
            imgInput.value = '';
        });
        imgDropzone?.addEventListener('dragover', e => { e.preventDefault(); imgDropzone.style.borderColor = 'var(--color-primary)'; });
        imgDropzone?.addEventListener('dragleave', () => { imgDropzone.style.borderColor = 'var(--border-color)'; });
        imgDropzone?.addEventListener('drop', e => {
            e.preventDefault();
            imgDropzone.style.borderColor = 'var(--border-color)';
            addImageFiles(e.dataTransfer?.files);
        });

        // --- Barra WYSIWYG con resaltado dinámico (HU-33) ---
        const wysiwygEditor = document.getElementById('adv-wysiwyg-editor');
        const wysiwygBtns = document.querySelectorAll('.wysiwyg-cmd-btn');

        function updateWysiwygToolbar() {
            const currentBlock = (document.queryCommandValue('formatBlock') || '').toLowerCase();
            wysiwygBtns.forEach(btn => {
                const cmd = btn.dataset.cmd;
                let isActive = false;

                if (cmd === 'formatBlock') {
                    isActive = currentBlock === (btn.dataset.val || '').toLowerCase();
                } else {
                    try {
                        isActive = document.queryCommandState(cmd);
                    } catch (err) {
                        isActive = false;
                    }
                }
                btn.classList.toggle('active', isActive);
            });
        }

        wysiwygBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                wysiwygEditor?.focus();
                const cmd = btn.dataset.cmd;
                const val = (cmd === 'formatBlock' && btn.classList.contains('active'))
                    ? 'P'
                    : (btn.dataset.val || null);
                document.execCommand(cmd, false, val);
                updateWysiwygToolbar();
            });
        });

        ['keyup', 'mouseup', 'focus'].forEach(evt => {
            wysiwygEditor?.addEventListener(evt, updateWysiwygToolbar);
        });

        document.getElementById('wysiwyg-latex-btn')?.addEventListener('click', () => {
            if (!wysiwygEditor) return;
            wysiwygEditor.innerHTML += ` <code>∫₀²π ∫₀² r dz dr dθ = 56π</code> `;
            wysiwygEditor.focus();
            updateWysiwygToolbar();
        });

        function validateAdvancedForm() {
            const titleLen = advTitleInput.value.trim().length;
            if (advTitleCounter) advTitleCounter.textContent = `${titleLen} / 120`;
            const isReady = titleLen > 0 && advIntegrityCb.checked;
            advSubmitBtn.disabled = !isReady;
            advSubmitBtn.style.opacity = isReady ? '1' : '0.45';
            advSubmitBtn.style.cursor = isReady ? 'pointer' : 'not-allowed';

            if (advHint) {
                advHint.textContent = isReady
                    ? '✓ Todos los requisitos de integridad están completos. Ya puedes publicar.'
                    : '* Completa el título obligatorio y marca la casilla de integridad académica para habilitar la publicación.';
                advHint.style.color = isReady ? 'var(--color-secondary)' : 'var(--color-primary)';
            }
        }

        advTitleInput?.addEventListener('input', validateAdvancedForm);
        advIntegrityCb?.addEventListener('change', validateAdvancedForm);

        advancedForm.addEventListener('submit', e => {
            e.preventDefault();
            if (advSubmitBtn.disabled) return;
            const title = advTitleInput.value.trim();
            const courseCode = advCourseSelect.value;

            Store?.addKarma(10, {
                category: 'PUBLISH_QUESTION',
                badge: 'MATERIAL PUBLICADO (+10 KARMA)',
                courseCode,
                faculty: 'Editor de Publicación Avanzada',
                title: `Publicación avanzada creada: ${title}`,
                subtitle: `Etiquetas: ${tags.join(', ') || 'General'} • Curso ${courseCode}`,
                votes: 1,
                targetUrl: 'visor.html'
            });

            showUploadToast('¡Material publicado exitosamente! Recibiste +10 Karma', 'local_fire_department');
            setTimeout(() => { window.location.href = 'visor.html'; }, 1300);
        });

        renderTags();
        validateAdvancedForm();
    }
});