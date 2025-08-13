import { Utils } from '../../utils/utils.js';
import { SECTION_TITLES } from '../../config/appConfig.js';
import {
    AlertsView,
    BalancesView,
    FunnelView,
    ChannelsView,
    ActiveView,
    DefaultedView,
    TacticalView,
    HistoricalView,
    BoardClosureView,
    DefaultView
} from './views.js';

// Hook personalizado para el estado del contenido
const useSectionContentState = () => {
    const state = {
        currentSection: null
    };

    const setState = (updates) => {
        Object.assign(state, updates);
    };

    return { state, setState };
};

// Mapa de vistas
const VIEWS = {
    alerts: AlertsView,
    balances: BalancesView,
    funnel: FunnelView,
    channels: ChannelsView,
    active: ActiveView,
    defaulted: DefaultedView,
    tactical: TacticalView,
    historical: HistoricalView,
    boardclosure: BoardClosureView
};

// Funciones de utilidad
const getSectionTitle = (sectionId) => {
    return SECTION_TITLES[sectionId] || sectionId;
};

const updateIndicatorArea = (content) => {
    const indicatorArea = document.getElementById('indicatorArea');
    if (indicatorArea) {
        indicatorArea.innerHTML = content;
    }
};

// Funciones de renderizado
const renderSectionContent = async (sectionId) => {
    const mainContent = document.getElementById('mainContent');
    if (!mainContent) return;

    let content = '';

    // Obtener la vista correspondiente
    const view = VIEWS[sectionId] || DefaultView;
    content = view.getContent(sectionId);

    mainContent.innerHTML = content;
};

// Funciones de inicialización de secciones
const initializeSectionFeatures = (sectionId) => {
    // Obtener la vista correspondiente y inicializarla
    const view = VIEWS[sectionId] || DefaultView;
    view.initialize(sectionId);
};

// Componente SectionContent - Estilo Funcional
export const createSectionContent = () => {
    const { state, setState } = useSectionContentState();

    // Funciones de acción
    const loadSection = async (sectionId) => {
        try {
            setState({ currentSection: sectionId });
            
            // Renderizar contenido de la sección
            await renderSectionContent(sectionId);
            
            // Inicializar funcionalidades específicas
            initializeSectionFeatures(sectionId);
            
        } catch (error) {
            Utils.handleError(error, `Cargar sección ${sectionId}`);
        }
    };

    // Inicialización
    const init = () => {
        // Eventos globales si es necesario
    };

    // Inicializar inmediatamente
    init();

    // Retornar API pública del componente
    return {
        // Estado
        getState: () => ({ ...state }),
        
        // Acciones
        loadSection,
        
        // Utilidades
        getSectionTitle,
        updateIndicatorArea,
        getCurrentSection: () => state.currentSection,
        isSectionLoaded: (sectionId) => state.currentSection === sectionId,
        
        // Funciones de inicialización
        initializeSectionFeatures,
        
        // Reinicialización
        reinit: init
    };
}; 