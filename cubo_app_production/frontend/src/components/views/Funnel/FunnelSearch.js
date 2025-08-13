import { Utils } from '../../../utils/utils.js';

// Hook personalizado para el estado de búsqueda
const useSearchState = () => {
    const state = {
        searchData: [],
        searchTimeout: null
    };

    const setState = (updates) => {
        Object.assign(state, updates);
    };

    return { state, setState };
};

// Funciones de búsqueda
const calculateSimilarity = (str1, str2) => {
    const s1 = str1.toLowerCase();
    const s2 = str2.toLowerCase();
    
    // Coincidencia exacta
    if (s1 === s2) return 1;
    
    // Coincidencia parcial
    if (s1.includes(s2) || s2.includes(s1)) return 0.8;
    
    // Coincidencia de palabras
    const words1 = s1.split(' ');
    const words2 = s2.split(' ');
    const commonWords = words1.filter(word => words2.includes(word));
    
    if (commonWords.length > 0) {
        return 0.6 + (commonWords.length * 0.1);
    }
    
    // Coincidencia de caracteres
    let matches = 0;
    const minLength = Math.min(s1.length, s2.length);
    
    for (let i = 0; i < minLength; i++) {
        if (s1[i] === s2[i]) matches++;
    }
    
    return matches / Math.max(s1.length, s2.length);
};

const searchData = (searchData, query, filters = {}) => {
    if (!query.trim() && Object.keys(filters).length === 0) {
        return searchData;
    }
    
    const results = searchData.filter(item => {
        let matches = false;
        const searchFields = [
            item.termino,
            item.definicion,
            item.categoria,
            item.path
        ].filter(Boolean);
        
        // Búsqueda por texto
        if (query.trim()) {
            const queryLower = query.toLowerCase();
            matches = searchFields.some(field => {
                const similarity = calculateSimilarity(field, query);
                return similarity > 0.3 || field.toLowerCase().includes(queryLower);
            });
        } else {
            matches = true;
        }
        
        // Filtros adicionales
        if (filters.categoria && item.categoria !== filters.categoria) {
            matches = false;
        }
        if (filters.tipo_cartera && item.tipo_cartera !== filters.tipo_cartera) {
            matches = false;
        }
        
        return matches;
    });
    
    // Ordenar por relevancia
    if (query.trim()) {
        results.sort((a, b) => {
            const aScore = Math.max(
                calculateSimilarity(a.termino, query),
                calculateSimilarity(a.definicion, query),
                calculateSimilarity(a.categoria, query)
            );
            const bScore = Math.max(
                calculateSimilarity(b.termino, query),
                calculateSimilarity(b.definicion, query),
                calculateSimilarity(b.categoria, query)
            );
            return bScore - aScore;
        });
    }
    
    return results;
};

const generateRecommendations = (searchData, query, searchResults) => {
    if (searchResults.length > 0) return [];
    
    const recommendations = [];
    
    // Recomendaciones basadas en categorías
    const categorias = [...new Set(searchData.map(item => item.categoria))];
    recommendations.push(...categorias.slice(0, 3));
    
    // Recomendaciones basadas en términos populares
    const terminos = searchData.map(item => item.termino);
    const palabrasComunes = terminos
        .join(' ')
        .toLowerCase()
        .split(' ')
        .filter(word => word.length > 3)
        .filter((word, index, arr) => arr.indexOf(word) === index)
        .slice(0, 5);
    
    recommendations.push(...palabrasComunes);
    
    return [...new Set(recommendations)].slice(0, 6);
};

const renderSearchResults = (results, query, searchData) => {
    if (results.length === 0) {
        const recommendations = generateRecommendations(searchData, query, results);
        return `
            <div class="search-state no-results">
                <i class="fas fa-search fa-2x mb-3"></i>
                <h3>No se encontraron resultados</h3>
                <p>No se encontraron resultados para "${query}"</p>
                ${recommendations.length > 0 ? `
                    <div class="recommendations">
                        <h4>¿Quizás quisiste decir?</h4>
                        <div class="recommendation-tags">
                            ${recommendations.map(rec => `
                                <span class="recommendation-tag" onclick="handleRecommendationClick('${rec}')">
                                    ${rec}
                                </span>
                            `).join('')}
                        </div>
                    </div>
                ` : ''}
            </div>
        `;
    }

    return `
        <div class="search-results">
            ${results.map(item => `
                <div class="result-item" onclick="handleResultClick('${item.id}')">
                    <div class="result-header">
                        <h4 class="result-termino">${Utils.capitalize(item.termino)}</h4>
                        <span class="result-categoria">${item.categoria}</span>
                    </div>
                    <div class="result-details">
                        <div class="result-definicion">
                            <p><strong>Definición:</strong> ${item.definicion}</p>
                        </div>
                        ${item.calculo ? `
                            <div class="result-calculo">
                                <p><strong>Cálculo:</strong> ${item.calculo}</p>
                            </div>
                        ` : ''}
                        ${item.tipo_cartera ? `
                            <div class="result-tipo-cartera">
                                <p><strong>Tipo de Cartera:</strong> ${item.tipo_cartera}</p>
                            </div>
                        ` : ''}
                        <div class="result-path">
                            <small><i class="fas fa-folder"></i> ${item.path}</small>
                        </div>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
};

// Componente FunnelSearch - Estilo Funcional
export const createFunnelSearch = () => {
    const { state, setState } = useSearchState();

    // Establecer datos
    const setData = (data) => {
        setState({ searchData: data || [] });
    };

    // Obtener datos
    const getData = () => {
        return state.searchData;
    };

    // Buscar en los datos
    const search = (query, filters = {}) => {
        return searchData(state.searchData, query, filters);
    };

    // Generar recomendaciones
    const generateRecommendationsForQuery = (query, searchResults) => {
        return generateRecommendations(state.searchData, query, searchResults);
    };

    // Renderizar resultados de búsqueda
    const renderSearchResultsForQuery = (results, query) => {
        return renderSearchResults(results, query, state.searchData);
    };

    // Manejar búsqueda
    const handleSearch = async (query, filters = {}) => {
        const searchContainer = document.getElementById('searchResults');
        
        // Asegurar que los resultados de búsqueda estén visibles
        if (searchContainer) {
            searchContainer.style.display = 'block';
        }
        
        if (!query.trim() && Object.keys(filters).length === 0) {
            searchContainer.innerHTML = `
                <div class="search-state empty">
                    <i class="fas fa-search fa-2x mb-3"></i>
                    <h3>Busca en tus Keywords</h3>
                    <p>Escribe para buscar por término, definición, categoría, etc.</p>
                </div>
            `;
            return;
        }
        
        // Mostrar estado de carga
        searchContainer.innerHTML = `
            <div class="search-state loading">
                <div class="loading-spinner mb-3"></div>
                <p>Buscando...</p>
            </div>
        `;
        
        // Simular delay para mejor UX
        await new Promise(resolve => setTimeout(resolve, 300));
        
        // Realizar búsqueda
        const results = search(query, filters);
        searchContainer.innerHTML = renderSearchResults(results, query, state.searchData);
    };

    // Configurar eventos de búsqueda
    const setupSearchEvents = () => {
        const searchInput = document.getElementById('searchInput');
        
        const performSearch = () => {
            const query = searchInput.value;
            handleSearch(query, {});
        };
        
        // Evento de búsqueda con debounce
        searchInput.addEventListener('input', () => {
            clearTimeout(state.searchTimeout);
            const timeout = setTimeout(performSearch, 300);
            setState({ searchTimeout: timeout });
        });
        
        // Evento de tecla Enter
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                performSearch();
            }
        });
        
        // Evento para detectar cuando se borra todo el texto del input
        searchInput.addEventListener('input', (e) => {
            if (e.target.value.trim() === '') {
                // Si el input está vacío, mostrar el estado vacío
                const searchContainer = document.getElementById('searchResults');
                if (searchContainer) {
                    searchContainer.style.display = 'block';
                    searchContainer.innerHTML = `
                        <div class="search-state empty">
                            <i class="fas fa-search fa-2x mb-3"></i>
                            <h3>Busca en tus Keywords</h3>
                            <p>Escribe para buscar por término, definición, categoría, etc.</p>
                        </div>
                    `;
                }
            }
        });
    };

    // Inicialización
    const init = () => {
        // El estado se inicializa automáticamente
    };

    // Inicializar inmediatamente
    init();

    // Retornar API pública del componente
    return {
        // Estado
        getState: () => ({ ...state }),
        
        // Acciones principales
        setData,
        getData,
        search,
        handleSearch,
        setupSearchEvents,
        
        // Utilidades
        calculateSimilarity,
        generateRecommendations: generateRecommendationsForQuery,
        renderSearchResults: renderSearchResultsForQuery,
        
        // Reinicialización
        reinit: init
    };
}; 