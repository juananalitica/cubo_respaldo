import { Navbar } from '../../layout/Navbar.js';

// Vista SPA Default
const getDefaultContent = () => {
    return `
        <div class="content-card">
            ${Navbar('Bienvenido')}
            <div class="card-content">
                <p>Selecciona una sección del menú para comenzar.</p>
            </div>
        </div>
    `;
};

const initializeDefaultView = () => {
    // Lógica de inicialización si es necesario
};

export const DefaultView = {
    getContent: getDefaultContent,
    initialize: initializeDefaultView
};
