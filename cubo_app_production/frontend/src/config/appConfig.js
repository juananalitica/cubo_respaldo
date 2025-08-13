// Archivo de Configuración Central de la Aplicación

// --- Navegación y Secciones ---

// Define la sección por defecto que se cargará al iniciar la aplicación.
export const DEFAULT_SECTION = 'funnel';

// Define la estructura de todas las secciones de navegación de la aplicación.
// Utilizado para construir el menú lateral (sidebar) y para validaciones de rutas.
export const SECTIONS = [
    {
        id: 'alerts',
        title: 'Alertas',
        icon: 'fas fa-exclamation-triangle',
        route: '/alerts'
    },
    {
        id: 'balances',
        title: 'Saldos',
        icon: 'fas fa-dollar-sign',
        route: '/balances'
    },
    {
        id: 'funnel',
        title: 'Embudo',
        icon: 'fas fa-filter',
        route: '/funnel'
    },
    {
        id: 'channels',
        title: 'Canales',
        icon: 'fas fa-user-friends',
        route: '/channels'
    },
    {
        id: 'active',
        title: 'Cartera Vigente',
        icon: 'fas fa-credit-card',
        route: '/active'
    },
    {
        id: 'defaulted',
        title: 'Cartera Castigada',
        icon: 'fas fa-times-circle',
        route: '/defaulted'
    },
    {
        id: 'tactical',
        title: 'Tácticos',
        icon: 'fas fa-chart-bar',
        route: '/tactical'
    },
    {
        id: 'historical',
        title: 'Histórico',
        icon: 'fas fa-history',
        route: '/historical'
    },
    {
        id: 'boardclosure',
        title: 'Cierre de Juntas',
        icon: 'fas fa-shield-alt',
        route: '/boardclosure'
    }
];

// --- Títulos y Etiquetas ---

// Mapeo de identificadores de sección a sus títulos para ser mostrados en la UI.
// Esto permite centralizar las etiquetas y facilita futuras traducciones o cambios.
export const SECTION_TITLES = SECTIONS.reduce((acc, section) => {
    acc[section.id] = section.title;
    return acc;
}, {});

// --- API y Endpoints ---

// URL base para todas las llamadas a la API del backend.
export const API_BASE_URL = 'http://localhost:8000/api/v1';

// --- Configuraciones Generales ---

// Timeout por defecto para las solicitudes de red (en milisegundos).
export const DEFAULT_REQUEST_TIMEOUT = 30000;

// Clave utilizada para guardar y recuperar el estado del sidebar del localStorage.
export const SIDEBAR_COLLAPSED_KEY = 'sidebarCollapsed';

// Clave utilizada para guardar y recuperar la sección actual del localStorage.
export const CURRENT_SECTION_KEY = 'currentSection';
