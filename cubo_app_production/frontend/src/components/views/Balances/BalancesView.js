import { Navbar } from '../../layout/Navbar.js';

// Vista SPA de Embudo
const getBalancesContent = () => {
    return `
        <div class="content-card">
            ${Navbar('Saldos')}
            <div class="card-content">
                <img src="/assets/balances.png" alt="Saldos" style="width: 100%; height: auto;"/>
            </div>
        </div>
    `;
};

const initializeBalancesView = () => {
    // Lógica de inicialización si es necesario
};

export const BalancesView = {
    getContent: getBalancesContent,
    initialize: initializeBalancesView
};
