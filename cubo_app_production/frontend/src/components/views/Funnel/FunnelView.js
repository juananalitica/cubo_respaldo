import './FunnelView.css';
import { createFunnelCards } from './FunnelCards.js';
import { createFunnelSearch } from './FunnelSearch.js';
import { createFunnelDataLoader } from './FunnelDataLoader.js';
import { createUserManager } from './UserManager.js';
import { Navbar } from '../../layout/Navbar.js';

import { Utils } from '../../../utils/utils.js';
import { uploadFunnelFile, loadFunnelData } from '../../../api/funnelService.js';

// Instancias de los componentes
const dataLoader = createFunnelDataLoader();
const userManager = createUserManager();
const funnelCards = createFunnelCards();
const funnelSearch = createFunnelSearch();

// Variable para rastrear el usuario actual
let currentUser = null;

// Funciones globales para eventos
window.handleRecommendationClick = (recommendation) => {
    const searchInput = document.getElementById('searchInput');
    const searchResults = document.getElementById('searchResults');
    
    searchInput.value = recommendation;
    
    // Asegurar que los resultados de búsqueda estén visibles
    if (searchResults) {
        searchResults.style.display = 'block';
    }
    
    funnelSearch.handleSearch(recommendation);
};

window.handleResultClick = (id) => {
    const item = dataLoader.getSearchData().find(item => item.id === id);
    const detailsContainer = document.getElementById('keywordDetailsContainer');
    const searchResults = document.getElementById('searchResults');
    
    if (item && detailsContainer) {
        // Ocultar los resultados de búsqueda
        if (searchResults) {
            searchResults.style.display = 'none';
        }
        
        detailsContainer.innerHTML = `
            <div class="keyword-details-card">
                <div class="keyword-details-header">
                    <div class="keyword-details-title">
                        <i class="fas fa-info-circle"></i>
                        <h4>Detalles del término</h4>
                    </div>
                    <button id="closeKeywordDetailsBtn" class="keyword-close-btn">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="keyword-details-content">
                    <div class="keyword-detail-row">
                        <div class="keyword-detail-label">
                            <i class="fas fa-tag"></i>
                            <span>Término</span>
                        </div>
                        <div class="keyword-detail-value">${Utils.capitalize(item.termino)}</div>
                    </div>
                    <div class="keyword-detail-row">
                        <div class="keyword-detail-label">
                            <i class="fas fa-folder"></i>
                            <span>Categoría</span>
                        </div>
                        <div class="keyword-detail-value">${item.categoria}</div>
                    </div>
                    <div class="keyword-detail-row">
                        <div class="keyword-detail-label">
                            <i class="fas fa-book"></i>
                            <span>Definición</span>
                        </div>
                        <div class="keyword-detail-value">${item.definicion}</div>
                    </div>
                    ${item.calculo ? `
                        <div class="keyword-detail-row">
                            <div class="keyword-detail-label">
                                <i class="fas fa-calculator"></i>
                                <span>Cálculo</span>
                            </div>
                            <div class="keyword-detail-value">${item.calculo}</div>
                        </div>
                    ` : ''}
                    ${item.tipo_cartera ? `
                        <div class="keyword-detail-row">
                            <div class="keyword-detail-label">
                                <i class="fas fa-chart-line"></i>
                                <span>Tipo de Cartera</span>
                            </div>
                            <div class="keyword-detail-value">${item.tipo_cartera}</div>
                        </div>
                    ` : ''}
                    <div class="keyword-detail-row">
                        <div class="keyword-detail-label">
                            <i class="fas fa-sitemap"></i>
                            <span>Ruta</span>
                        </div>
                        <div class="keyword-detail-value">${item.path}</div>
                    </div>
                </div>
            </div>
        `;
        
        // Evento para cerrar el detalle
        const closeBtn = document.getElementById('closeKeywordDetailsBtn');
        if (closeBtn) {
            closeBtn.onclick = () => {
                detailsContainer.innerHTML = '';
                // Mostrar nuevamente los resultados de búsqueda
                if (searchResults) {
                    searchResults.style.display = 'block';
                }
            };
        }
    }
};

const getFunnelHeader = () => {
    return `
    <div class="user-dropdown-container">
        <select id="userDropdown" class="user-dropdown">
            <option value="" disabled>Seleccionar usuario</option>
            <option value="Tatiana">Tatiana</option>
            <option value="Adriana">Adriana</option>
            <option value="Lina">Lina</option>
            <option value="Juan">Juan</option>
        </select>
    </div>
    `;
} 

const getFunnelContent = () => {
    return `
        <div class="content-card">
            ${Navbar('Embudo', getFunnelHeader())}
            <div class="card-content">
                <!-- Tabla de Embudo -->
                <div id="funnelTableContainer">
                    <!-- La tabla se generará dinámicamente aquí -->
                </div>
                
                <!-- Barra de búsqueda y botón de upload en la misma fila -->
                <div class="search-container" id="searchContainer">
                    <div class="search-row">
                        <div class="search-input-wrapper">
                            <input 
                                type="text" 
                                id="searchInput" 
                                class="search-input" 
                                placeholder="Buscar en Keywords..."
                                autocomplete="off"
                            >
                            <i class="fas fa-search search-icon"></i>
                        </div>
                        <button class="upload-btn" id="uploadBtn" title="Subir archivo CSV">
                            <i class="fas fa-upload"></i>
                        </button>
                    </div>
                </div>
                
                <!-- Contenedor para detalles de keywords -->
                <div id="keywordDetailsContainer" style="margin-top:2em;"></div>
                
                <!-- Área de resultados -->
                <div id="searchResults">
                    <div class="search-state empty">
                        <i class="fas fa-search fa-2x mb-3"></i>
                        <h3>Busca en tus Keywords</h3>
                        <p>Escribe para buscar por término, definición, categoría, etc.</p>
                    </div>
                </div>
            </div>
        </div>
    `;
}

// Inicializar la vista de Funnel
const initializeFunnelView = async () => {
    try {
        // Mostrar pantalla de carga inicial
        showLoadingScreen();
        
        // Inicializar menú de usuario primero
        userManager.initializeUserDropdown();
        
        // Configurar eventos de búsqueda
        funnelSearch.setupSearchEvents();
        
        // Configurar eventos de upload simplificado
        setupSimpleUploadEvents();
        
        // Escuchar cambios de usuario
        document.addEventListener('userChanged', (e) => {
            const user = e.detail.user;
            handleUserChange(user);
        });
        
        // Verificar si hay un usuario válido seleccionado
        const currentUser = userManager.getCurrentUser();
        if (currentUser && currentUser.trim() !== '') {
            // Si hay usuario seleccionado, cargar datos
            await loadDataForUser(currentUser);
        } else {
            // Si no hay usuario seleccionado, mostrar pantalla de selección
            showUserSelectionScreen();
        }
        
        console.log('Vista de Funnel inicializada con componentes modulares');
        
    } catch (error) {
        console.error('Error inicializando vista de Funnel:', error);
        // Mostrar error al usuario
        Utils.showNotification('Error inicializando la vista', 'error');
        showErrorScreen();
    }
}

// Mostrar pantalla de carga
const showLoadingScreen = () => {
    const funnelTableContainer = document.getElementById('funnelTableContainer');
    if (funnelTableContainer) {
        funnelTableContainer.innerHTML = `
            <div class="loading-container">
                <div class="loading-content">
                    <div class="loading-spinner">
                        <div class="dots">
                            <div class="dot"></div>
                            <div class="dot"></div>
                            <div class="dot"></div>
                            <div class="dot"></div>
                            <div class="dot"></div>
                            <div class="dot"></div>
                            <div class="dot"></div>
                            <div class="dot"></div>
                        </div>
                    </div>
                    <h3>Cargando datos...</h3>
                    <p>Por favor espera mientras se cargan los datos del embudo.</p>
                </div>
            </div>
        `;
    }
};

// Mostrar pantalla de selección de usuario
const showUserSelectionScreen = () => {
    const funnelTableContainer = document.getElementById('funnelTableContainer');
    if (funnelTableContainer) {
        funnelTableContainer.innerHTML = `
            <div class="user-selection-container">
                <div class="user-selection-content">
                    <i class="fas fa-user-circle fa-3x mb-3"></i>
                    <h3>Selecciona un usuario</h3>
                    <p>Para ver los datos del embudo, por favor selecciona un usuario del menú desplegable.</p>
                </div>
            </div>
        `;
    }
};

// Mostrar pantalla de error
const showErrorScreen = () => {
    const funnelTableContainer = document.getElementById('funnelTableContainer');
    if (funnelTableContainer) {
        funnelTableContainer.innerHTML = `
            <div class="error-container">
                <div class="error-content">
                    <i class="fas fa-exclamation-triangle fa-3x mb-3"></i>
                    <h3>Error al cargar datos</h3>
                    <p>No se pudieron cargar los datos del embudo. Por favor intenta nuevamente.</p>
                    <button class="button is-primary" onclick="location.reload()">
                        <span class="icon">
                            <i class="fas fa-sync-alt"></i>
                        </span>
                        <span>Recargar página</span>
                    </button>
                </div>
            </div>
        `;
    }
};

// Cargar datos para un usuario específico
const loadDataForUser = async (user) => {
    try {
        // Mostrar pantalla de carga
        showLoadingScreen();
        
        // Usar el servicio de datos del funnel
        const result = await loadFunnelData(user);
        
        // Procesar datos de tabla
        if (result.tableData) {
            dataLoader.setTableData(result.tableData);
        } else {
            console.warn(`No se pudo cargar datos de tabla para usuario ${user}`);
            dataLoader.setTableData(null);
        }
        
        // Procesar datos de keywords
        if (result.keywordsData && Object.keys(result.keywordsData).length > 0) {
            dataLoader.setKeywordsData(result.keywordsData);
            dataLoader.processAndSetKeywords(result.keywordsData);
        } else {
            console.warn(`No se pudo cargar datos de keywords para usuario ${user}`);
            dataLoader.setKeywordsData({});
            dataLoader.setSearchableData([]);
        }
        
        // Actualizar la vista con los datos cargados
        updateViewForUser(user);
        
    } catch (error) {
        console.error(`Error cargando datos para usuario ${user}:`, error);
        Utils.showNotification(`Error cargando datos para ${user}`, 'error');
        showErrorScreen();
    }
};

// Cargar datos locales como fallback
const loadLocalData = async () => {
    try {
        // Cargar datos locales como respaldo
        const data = await dataLoader.loadFunnelData();
        console.log('Usando datos locales como fallback');
    } catch (error) {
        console.error('Error cargando datos locales:', error);
    }
}

// Manejar cambio de usuario
const handleUserChange = (user) => {
    currentUser = user;
    console.log(`Usuario cambiado a: ${user}`);
    
    if (user && user.trim() !== '') {
        // Si hay un usuario válido seleccionado, cargar datos
        loadDataForUser(user);
    } else {
        // Si no hay usuario seleccionado, mostrar pantalla de selección
        showUserSelectionScreen();
    }
}

// Actualizar vista según el usuario
const updateViewForUser = (user) => {
    const funnelTableContainer = document.getElementById('funnelTableContainer');
    
    if (!funnelTableContainer) return;
    
    try {
        if (user === 'Tatiana') {
            // Para Tatiana, mostrar los datos normales
            console.log('Mostrando datos para Tatiana');
            funnelCards.setData(dataLoader.getTableData());
            funnelCards.render('funnelTableContainer');
        } else {
            // Para otros usuarios, mostrar mensaje de no data
            console.log(`Mostrando mensaje de no data para usuario: ${user}`);
            funnelCards.setData(null);
            funnelCards.render('funnelTableContainer');
        }
        
        // Actualizar datos de búsqueda
        funnelSearch.setData(dataLoader.getSearchData());
        
    } catch (error) {
        console.error('Error actualizando vista para usuario:', error);
        // En caso de error, mostrar mensaje de no data
        funnelCards.setData(null);
        funnelCards.render('funnelTableContainer');
    }
}

// Configurar eventos de upload simplificado
const setupSimpleUploadEvents = () => {
    const uploadBtn = document.getElementById('uploadBtn');
    
    if (uploadBtn) {
        uploadBtn.addEventListener('click', () => {
            // Crear un input file oculto
            const fileInput = document.createElement('input');
            fileInput.type = 'file';
            fileInput.accept = '.csv';
            fileInput.style.display = 'none';
            
            // Evento cuando se selecciona un archivo
            fileInput.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (file && file.name) {
                    handleFileUpload(file);
                }
                
                // Limpiar el input
                fileInput.value = '';
            });
            
            // Agregar al DOM y abrir selector
            document.body.appendChild(fileInput);
            fileInput.click();
            
            // Remover del DOM después de un tiempo
            setTimeout(() => {
                if (document.body.contains(fileInput)) {
                    document.body.removeChild(fileInput);
                }
            }, 2000);
        });
    }
};

// Manejar la subida de archivo
const handleFileUpload = async (file) => {
    try {
        // Mostrar estado de carga
        const uploadBtn = document.getElementById('uploadBtn');
        if (uploadBtn) {
            uploadBtn.classList.add('is-loading');
            uploadBtn.disabled = true;
        }

        const currentUser = userManager.getCurrentUser() || 'mateo';
        
        // Usar el servicio de datos del funnel para subir el archivo
        const result = await uploadFunnelFile(currentUser, file);
        
        if (result.success) {
            // Mostrar notificación de éxito
            Utils.showNotification(`Archivo "${file.name}" cargado exitosamente`, 'success');
            
            // Recargar datos después de upload exitoso
            const selectedUser = userManager.getCurrentUser();
            if (selectedUser && selectedUser.trim() !== '') {
                await loadDataForUser(selectedUser);
            }
        } else {
            // Mostrar error al usuario
            Utils.showNotification(result.error.message, 'error');
        }
        
    } catch (error) {
        console.error('Error enviando archivo al backend:', error);
        Utils.showNotification('Error inesperado al procesar el archivo', 'error');
        
    } finally {
        // Restaurar estado del botón
        const uploadBtn = document.getElementById('uploadBtn');
        if (uploadBtn) {
            uploadBtn.classList.remove('is-loading');
            uploadBtn.disabled = false;
        }
    }
};



// Función para resetear la inicialización (útil para testing o reinicio)
const resetFunnelView = () => {
    isFunnelViewInitialized = false;
    isUploadEventsConfigured = false;
    document.removeEventListener('userChanged', handleUserChanged);
    
    // Limpiar eventos de upload
    const uploadBtn = document.getElementById('uploadBtn');
    if (uploadBtn) {
        uploadBtn.removeEventListener('click', handleUploadClick);
    }
    
    console.log('FunnelView reset completado');
};

export const FunnelView = {
    getContent: getFunnelContent,
    initialize: initializeFunnelView,
    reset: resetFunnelView
};