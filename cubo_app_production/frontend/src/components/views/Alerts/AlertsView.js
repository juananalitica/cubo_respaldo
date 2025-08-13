import { Navbar } from '../../layout/Navbar.js';

// Vista SPA de Alertas
const getAlertsContent = () => {
    return `
        <div class="content-card">
            ${Navbar('Alertas')}
            <div class="card-content">
                <p>Contenido de la vista de alertas.</p>
            </div>
        </div>
    `;
};

const initializeAlertsView = () => {
    // Lógica de inicialización si es necesario
};

export const AlertsView = {
    getContent: getAlertsContent,
    initialize: initializeAlertsView
};
