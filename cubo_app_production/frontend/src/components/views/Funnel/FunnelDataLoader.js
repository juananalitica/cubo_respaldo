// Hook personalizado para el estado de datos
const useDataState = () => {
    const state = {
        keywordsData: {},
        searchableData: [],
        funnelTableData: null
    };

    const setState = (updates) => {
        Object.assign(state, updates);
    };

    return { state, setState };
};

// Funciones de procesamiento de datos
const processKeywordsForSearch = (data) => {
    const searchableItems = [];
    
    // Recorrer toda la estructura anidada
    const processSection = (section, parentPath = '') => {
        for (const [key, value] of Object.entries(section)) {
            if (typeof value === 'object' && value !== null) {
                // Si tiene definición, es un elemento buscable
                if (value.definicion) {
                    const searchItem = {
                        id: `${parentPath}_${key}`.replace(/^_/, ''),
                        termino: key.replace(/_/g, ' '),
                        definicion: value.definicion,
                        calculo: value.calculo,
                        tipo_cartera: value.tipo_cartera,
                        categoria: parentPath || 'General',
                        path: parentPath ? `${parentPath} > ${key}` : key
                    };
                    searchableItems.push(searchItem);
                } else {
                    // Es una subsección, procesar recursivamente
                    const newPath = parentPath ? `${parentPath} > ${key}` : key;
                    processSection(value, newPath);
                }
            }
        }
    };
    
    processSection(data);
    return searchableItems;
};

// Funciones de utilidad
const getCategories = (searchableData) => {
    const categories = [...new Set(searchableData.map(item => item.categoria))];
    return categories.sort();
};

const getTipoCartera = (searchableData) => {
    const tipos = [...new Set(searchableData.map(item => item.tipo_cartera).filter(Boolean))];
    return tipos.sort();
};

// Componente FunnelDataLoader - Estilo Funcional
export const createFunnelDataLoader = () => {
    const { state, setState } = useDataState();

    // Cargar datos desde APIs
    const loadFunnelData = async () => {
        try {
            // Los datos se cargarán desde las APIs en FunnelView.js
            // Este método se mantiene por compatibilidad pero no hace nada
            console.log('FunnelDataLoader: Los datos se cargan desde APIs en FunnelView.js');
            
            return { 
                Keywords: state.keywordsData, 
                SearchableData: state.searchableData,
                TableData: state.funnelTableData 
            };
        } catch (error) {
            console.error('Error en FunnelDataLoader:', error);
            
            setState({
                keywordsData: {},
                searchableData: [],
                funnelTableData: null
            });
            
            return { 
                Keywords: {}, 
                SearchableData: [],
                TableData: null 
            };
        }
    };

    // Obtener datos de búsqueda
    const getSearchData = () => {
        return state.searchableData;
    };

    // Obtener datos de tabla
    const getTableData = () => {
        return state.funnelTableData;
    };

    // Obtener datos de keywords completos
    const getKeywordsData = () => {
        return state.keywordsData;
    };

    // Verificar si hay datos disponibles
    const hasData = () => {
        return state.funnelTableData !== null;
    };

    // Verificar si hay datos de búsqueda
    const hasSearchData = () => {
        return state.searchableData.length > 0;
    };

    // Obtener categorías disponibles
    const getCategoriesData = () => {
        return getCategories(state.searchableData);
    };

    // Obtener tipos de cartera disponibles
    const getTipoCarteraData = () => {
        return getTipoCartera(state.searchableData);
    };

    // Setters para actualizar datos desde APIs
    const setTableData = (data) => {
        setState({ funnelTableData: data });
    };

    const setKeywordsData = (data) => {
        setState({ keywordsData: data });
    };

    const setSearchableData = (data) => {
        setState({ searchableData: data });
    };

    // Procesar keywords y actualizar datos de búsqueda
    const processAndSetKeywords = (data) => {
        const processedData = processKeywordsForSearch(data);
        setState({ 
            keywordsData: data,
            searchableData: processedData 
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
        loadFunnelData,
        processKeywordsForSearch,
        
        // Getters
        getSearchData,
        getTableData,
        getKeywordsData,
        getCategoriesData,
        getTipoCarteraData,
        
        // Verificaciones
        hasData,
        hasSearchData,
        
        // Setters
        setTableData,
        setKeywordsData,
        setSearchableData,
        processAndSetKeywords,
        
        // Reinicialización
        reinit: init
    };
}; 