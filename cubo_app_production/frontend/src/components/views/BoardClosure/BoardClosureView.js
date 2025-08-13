import { Navbar } from '../../layout/Navbar.js';

// Vista SPA de Cierre de Juntas
const getBoardClosureContent = () => {
    return `
        <div class="content-card">
            ${Navbar('Cierre de Juntas')}
            <div class="card-content">
                <img src="/assets/board_closure.png" alt="Cierre de Juntas" style="width: 100%; height: auto;"/>
            </div>
        </div>
    `;
};

const initializeBoardClosureView = () => {
    // Lógica de inicialización si es necesario
};

export const BoardClosureView = {
    getContent: getBoardClosureContent,
    initialize: initializeBoardClosureView
};
