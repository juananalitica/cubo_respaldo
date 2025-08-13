import { Navbar } from '../../layout/Navbar.js';

// Vista SPA de Tácticos
const getTacticalContent = () => {
    return `
        <div class="content-card">
            ${Navbar('Tácticos')}
            <div class="card-content">
                <img src="/assets/tactical.png" alt="Tácticos" style="width: 100%; height: auto;"/>
            </div>
        </div>
    `;
};

const initializeTacticalView = () => {
    // Lógica de inicialización si es necesario
};

export const TacticalView = {
    getContent: getTacticalContent,
    initialize: initializeTacticalView
};
