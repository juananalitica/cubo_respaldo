import { Navbar } from '../../layout/Navbar.js';

// Vista SPA de Cartera Castigada
const getDefaultedContent = () => {
    return `
        <div class="content-card">
            ${Navbar('Cartera Castigada')}
            <div class="card-content">
                <img src="/assets/defaulted.png" alt="Cartera Castigada" style="width: 100%; height: auto;"/>
            </div>
        </div>
    `;
};

const initializeDefaultedView = () => {
    // Lógica de inicialización si es necesario
};

export const DefaultedView = {
    getContent: getDefaultedContent,
    initialize: initializeDefaultedView
};
