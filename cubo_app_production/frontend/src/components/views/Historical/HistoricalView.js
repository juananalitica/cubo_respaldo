import { Navbar } from '../../layout/Navbar.js';

// Vista SPA de Histórico
const getHistoricalContent = () => {
    return `
        <div class="content-card">
            ${Navbar('Histórico')}
            <div class="card-content">
                <img src="/assets/historical.png" alt="Histórico" style="width: 100%; height: auto;"/>
            </div>
        </div>
    `;
};

const initializeHistoricalView = () => {
    // Lógica de inicialización si es necesario
};

export const HistoricalView = {
    getContent: getHistoricalContent,
    initialize: initializeHistoricalView
};
