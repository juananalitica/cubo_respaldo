import { Navbar } from '../../layout/Navbar.js';

// Vista SPA de Cartera Vigente
const getActiveContent = () => {
    return `
        <div class="content-card">
            ${Navbar('Cartera Vigente')}
            <div class="card-content">
                <img src="/assets/active.png" alt="Cartera Vigente" style="width: 100%; height: auto;"/>
            </div>
        </div>
    `;
};

const initializeActiveView = () => {
    // Lógica de inicialización si es necesario
};

export const ActiveView = {
    getContent: getActiveContent,
    initialize: initializeActiveView
};
