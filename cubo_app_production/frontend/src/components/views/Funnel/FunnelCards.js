import './FunnelCards.css';

// Hook personalizado para el estado de las tarjetas
const useCardsState = () => {
    const state = {
        data: null
    };

    const setState = (updates) => {
        Object.assign(state, updates);
    };

    return { state, setState };
};

// Funciones de renderizado
const generateMetric = (label, value, percentage, isPercentage = true) => `
    <div class="metric-row">
        <span class="metric-label">${label}:</span>
        <span class="metric-value ${percentage >= 50 ? 'positive' : 'negative'}">
            ${isPercentage ? `${percentage}%` : `${value} (${percentage}%)`}
        </span>
    </div>
`;

const generateDataItem = (label, value, percentage) => `
    <div class="data-item" data-percentage="${percentage}">
        <span class="data-label">${label}:</span>
        <span class="data-value">${value} (${percentage}%)</span>
    </div>
`;

const generateCard = (categoryData, title, cardClass) => {
    if (!categoryData) return '';

    return `
        <div class="funnel-card ${cardClass}">
            <div class="card-header">
                <h3 class="card-title">${title}</h3>
            </div>
            <div class="card-content">
                <div class="metrics-grid">
                    <div class="metric-section">
                        <h4 class="section-title">Mes Actual</h4>
                        ${generateMetric('Contacto Total', null, categoryData.mes_actual.contacto_total.porcentaje)}
                        ${generateMetric('Contacto Único Titular', null, categoryData.mes_actual.contacto_unico_titular.porcentaje)}
                        ${categoryData.mes_actual.contacto_unico_titular_auto ? 
                            generateMetric('Contacto Único Titular Auto', null, categoryData.mes_actual.contacto_unico_titular_auto.porcentaje) : ''}
                        ${generateMetric('Negociación', null, categoryData.mes_actual.negociacion.porcentaje)}
                        ${generateMetric('Cumplimiento', null, categoryData.mes_actual.cumplimiento.porcentaje)}
                    </div>
                    <div class="metric-section">
                        <h4 class="section-title">Mes Anterior</h4>
                        ${generateMetric('Contacto Total', null, categoryData.mes_anterior.contacto_total.porcentaje)}
                        ${generateMetric('Contacto Único Titular', null, categoryData.mes_anterior.contacto_unico_titular.porcentaje)}
                        ${categoryData.mes_anterior.contacto_unico_titular_auto ? 
                            generateMetric('Contacto Único Titular Auto', null, categoryData.mes_anterior.contacto_unico_titular_auto.porcentaje) : ''}
                        ${generateMetric('Negociación', null, categoryData.mes_anterior.negociacion.porcentaje)}
                        ${generateMetric('Cumplimiento', null, categoryData.mes_anterior.cumplimiento.porcentaje)}
                    </div>
                </div>
                <div class="funnel-data">
                    <h4 class="section-title">Datos del Embudo</h4>
                    <div class="data-grid">
                        ${generateDataItem('Asignados', categoryData.mes_actual.asignados.valor, categoryData.mes_actual.asignados.porcentaje)}
                        ${generateDataItem('Gestionados', categoryData.mes_actual.gestionados.valor, categoryData.mes_actual.gestionados.porcentaje)}
                        ${generateDataItem('Contactados', categoryData.mes_actual.contactados.valor, categoryData.mes_actual.contactados.porcentaje)}
                        ${generateDataItem('Efectivos', categoryData.mes_actual.efectivos.valor, categoryData.mes_actual.efectivos.porcentaje)}
                        ${generateDataItem('Cumplidos', categoryData.mes_actual.cumplidos.valor, categoryData.mes_actual.cumplidos.porcentaje)}
                    </div>
                </div>
            </div>
        </div>
    `;
};

const generateNoDataMessage = () => `
    <div class="no-data-container">
        <div class="no-data-content">
            <i class="fas fa-chart-line fa-3x mb-3"></i>
            <h3>No se ha cargado información de embudo</h3>
            <p>Los datos del embudo no están disponibles en este momento.</p>
            <button class="button is-primary" onclick="location.reload()">
                <span class="icon">
                    <i class="fas fa-sync-alt"></i>
                </span>
                <span>Recargar datos</span>
            </button>
        </div>
    </div>
`;

const generateCards = (data) => {
    if (!data) {
        return generateNoDataMessage();
    }

    const { administrativo, vigente, castigada } = data;

    return `
        <div class="funnel-cards-container">
            ${generateCard(administrativo, 'ADMINISTRATIVO', 'administrativo-card')}
            ${generateCard(vigente, 'VIGENTE', 'vigente-card')}
            ${generateCard(castigada, 'CASTIGADA', 'castigada-card')}
        </div>
    `;
};

// Aplicar barras azules dinámicamente
const applyBars = () => {
    setTimeout(() => {
        const dataItems = document.querySelectorAll('.data-item');
        dataItems.forEach(item => {
            const percentage = parseInt(item.getAttribute('data-percentage'));
            if (!isNaN(percentage)) {
                item.style.setProperty('--bar-width', `${percentage}%`);
            }
        });
    }, 100);
};

// Componente FunnelCards - Estilo Funcional
export const createFunnelCards = () => {
    const { state, setState } = useCardsState();

    // Establecer datos
    const setData = (data) => {
        setState({ data });
    };

    // Obtener datos
    const getData = () => {
        return state.data;
    };

    // Renderizar en un contenedor
    const render = (containerId) => {
        const container = document.getElementById(containerId);
        if (container) {
            container.innerHTML = generateCards(state.data);
            applyBars();
        }
    };

    // Generar HTML sin renderizar
    const generateHTML = () => {
        return generateCards(state.data);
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
        
        // Acciones
        setData,
        getData,
        render,
        generateHTML,
        
        // Utilidades
        generateCard,
        generateNoDataMessage,
        generateCards,
        applyBars,
        
        // Reinicialización
        reinit: init
    };
}; 