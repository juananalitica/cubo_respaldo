// Hook personalizado para el estado del usuario
const useUserState = () => {
    const state = {
        currentUser: ''
    };

    const setState = (updates) => {
        Object.assign(state, updates);
    };

    return { state, setState };
};

// Funciones de utilidad
const getSavedUser = () => {
    return localStorage.getItem('lider_activo') || sessionStorage.getItem('lider_activo');
};

const saveUser = (user) => {
    if (user) {
        localStorage.setItem('lider_activo', user);
        sessionStorage.setItem('lider_activo', user);
    } else {
        localStorage.removeItem('lider_activo');
        sessionStorage.removeItem('lider_activo');
    }
};

const isValidUser = (user, dropdownOptions) => {
    return Array.from(dropdownOptions).some(opt => opt.value === user);
};

// Componente UserManager - Estilo Funcional
export const createUserManager = () => {
    const { state, setState } = useUserState();

    // Inicializar el menú desplegable de usuario
    const initializeUserDropdown = () => {
        const userDropdown = document.getElementById('userDropdown');
        if (!userDropdown) return;

        // Cargar usuario guardado
        let savedUser = getSavedUser();
        if (savedUser && isValidUser(savedUser, userDropdown.options)) {
            userDropdown.value = savedUser;
            setState({ currentUser: savedUser });
            saveUser(savedUser);
        } else {
            userDropdown.value = '';
            setState({ currentUser: '' });
            saveUser('');
        }

        // Configurar evento de cambio
        userDropdown.addEventListener('change', (e) => {
            const selectedUser = e.target.value;
            setCurrentUser(selectedUser);
            
            // Disparar evento personalizado para notificar el cambio
            const event = new CustomEvent('userChanged', { 
                detail: { user: selectedUser } 
            });
            document.dispatchEvent(event);
        });
    };

    // Establecer usuario actual
    const setCurrentUser = (user) => {
        if (user) {
            setState({ currentUser: user });
            saveUser(user);
        } else {
            setState({ currentUser: '' });
            saveUser('');
        }
    };

    // Obtener usuario actual
    const getCurrentUser = () => {
        return state.currentUser;
    };

    // Verificar si hay usuario seleccionado
    const hasUser = () => {
        return state.currentUser !== '';
    };

    // Inicialización
    const init = () => {
        // El estado se inicializa automáticamente
    };

    // Inicializar inmediatamente
    init();

    // Retornar API pública del componente
    return {
        // Estado
        getState: () => ({ ...state }),
        
        // Acciones
        initializeUserDropdown,
        setCurrentUser,
        getCurrentUser,
        hasUser,
        
        // Utilidades
        getSavedUser,
        saveUser,
        isValidUser,
        
        // Reinicialización
        reinit: init
    };
}; 