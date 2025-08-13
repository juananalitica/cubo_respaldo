import { Navbar } from '../../layout/Navbar.js';

// Vista SPA de Canales
const getChannelsContent = () => {
    return `
        <div class="content-card">
            ${Navbar('Canales')}
            <div class="card-content">
                <img src="/assets/channels.png" alt="Canales" style="width: 100%; height: auto;"/>
            </div>
        </div>
    `;
};

const initializeChannelsView = () => {
    // Lógica de inicialización si es necesario
};

export const ChannelsView = {
    getContent: getChannelsContent,
    initialize: initializeChannelsView
};
