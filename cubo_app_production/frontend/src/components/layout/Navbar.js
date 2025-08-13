// Componente Navbar - Estilo Funcional
export function Navbar(title = 'No title', content = '') {
    return`
        <div class="card-header" style="display: flex; align-items: center; justify-content: space-between;">
            <h2 class="card-title">${title}</h2>
            <div style="display: flex; align-items: center; gap: 1rem;">
                ${content}
            </div>
        </div>
    `;
} 