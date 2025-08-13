import { getData, uploadFile } from './API.js';

// Constantes para endpoints
const ENDPOINTS = {
  TABLE: (user) => `df/${user}/funnel/table`,
  KEYWORDS: (user) => `df/${user}/funnel/keyword`,
  UPLOAD_FILE: (user) => `df/${user}/funnel/upload_file`
};

// Función helper para traducir errores técnicos a mensajes entendibles
const translateError = (error) => {
  const errorMessage = error.message || error.toString();

  // Errores de conexión
  if (error.name === 'TypeError' && errorMessage.includes('Failed to fetch')) {
    return {
      message: 'No se pudo conectar con el servidor.',
      details: 'Verifica que el servidor esté ejecutándose en http://localhost:8000',
      type: 'connection',
      userFriendly: true
    };
  }
  
  // Errores HTTP
  if (errorMessage.includes('HTTP 400')) {
    if (errorMessage.includes('invalid_file_name')) {
      return {
        message: "El nombre de archivo no es válido, verifica que contenga 'keyword' o 'table' al inicio del nombre.",
        details: 'Verifica que el nombre de archivo sea correcto',
        type: 'invalid_file_name',
        userFriendly: true
      };
    }
  }

  if (errorMessage.includes('HTTP 404')) {
    return {
      message: 'El servidor no encontró la página solicitada.',
      details: 'Verifica que la URL del servidor sea correcta',
      type: 'not_found',
      userFriendly: true
    };
  }
  
  if (errorMessage.includes('HTTP 500')) {
    return {
      message: 'Error interno del servidor.',
      details: 'El servidor tuvo un problema procesando tu archivo',
      type: 'server_error',
      userFriendly: true
    };
  }
  
  if (errorMessage.includes('HTTP 413')) {
    return {
      message: 'El archivo es demasiado grande.',
      details: 'Intenta con un archivo más pequeño (máximo 10MB)',
      type: 'file_too_large',
      userFriendly: true
    };
  }
  
  if (errorMessage.includes('HTTP 415')) {
    return {
      message: 'Tipo de archivo no soportado.',
      details: 'Solo se permiten archivos Excel (.xlsx, .xls) y CSV',
      type: 'unsupported_type',
      userFriendly: true
    };
  }
  
  // Errores de red
  if (errorMessage.includes('NetworkError')) {
    return {
      message: 'Error de conexión de red.',
      details: 'Verifica tu conexión a internet',
      type: 'network',
      userFriendly: true
    };
  }
  
  if (errorMessage.includes('timeout')) {
    return {
      message: 'La operación tardó demasiado tiempo.',
      details: 'El servidor está ocupado, intenta nuevamente en unos minutos',
      type: 'timeout',
      userFriendly: true
    };
  }
  
  if (errorMessage.includes('CORS')) {
    return {
      message: 'El servidor no permite conexiones desde esta página.',
      details: 'Contacta al administrador del sistema',
      type: 'cors',
      userFriendly: true
    };
  }
  
  // Errores de DOM
  if (errorMessage.includes('innerHTML') || errorMessage.includes('null')) {
    return {
      message: 'Error interno de la aplicación.',
      details: 'Recarga la página e intenta nuevamente',
      type: 'dom_error',
      userFriendly: true
    };
  }
  
  // Error genérico
  return {
    message: 'Ocurrió un error inesperado al procesar el archivo.',
    details: 'Error técnico: ' + errorMessage,
    type: 'unknown',
    userFriendly: false
  };
};

// Cargar datos de tabla para un usuario específico
const loadTableData = async (user) => {
  try {
    const endpoint = ENDPOINTS.TABLE(user);
    const data = await getData(endpoint);
    return { success: true, data };
  } catch (error) {
    console.warn(`No se pudo cargar datos de tabla para usuario ${user}:`, error);
    return { success: false, data: null, error };
  }
};

// Cargar datos de keywords para un usuario específico
const loadKeywordsData = async (user) => {
  try {
    const endpoint = ENDPOINTS.KEYWORDS(user);
    const data = await getData(endpoint);
    return { success: true, data };
  } catch (error) {
    console.warn(`No se pudo cargar datos de keywords para usuario ${user}:`, error);
    return { success: false, data: {}, error };
  }
};

// Cargar todos los datos del funnel para un usuario
const loadFunnelData = async (user) => {
  try {
    const [tableResult, keywordsResult] = await Promise.all([
      loadTableData(user),
      loadKeywordsData(user)
    ]);

    return {
      success: tableResult.success || keywordsResult.success,
      tableData: tableResult.data,
      keywordsData: keywordsResult.data,
      errors: {
        table: tableResult.error,
        keywords: keywordsResult.error
      }
    };
  } catch (error) {
    console.error(`Error cargando datos del funnel para usuario ${user}:`, error);
    return {
      success: false,
      tableData: null,
      keywordsData: {},
      errors: { general: error }
    };
  }
};

// Subir archivo al servidor
const uploadFunnelFile = async (user, file) => {
  try {
    // Validar tipo de archivo
    if (!file.name.toLowerCase().endsWith('.csv')) {
      throw new Error('Solo se permiten archivos CSV');
    }

    const endpoint = ENDPOINTS.UPLOAD_FILE(user);
    const data = await uploadFile(endpoint, file);
    
    return { success: true, data };
  } catch (error) {
    console.error('Error enviando archivo al backend:', error);
    const translatedError = translateError(error);
    return { 
      success: false, 
      error: translatedError,
      originalError: error 
    };
  }
};

// Validar archivo antes de subir
const validateFile = (file) => {
  const errors = [];
  
  if (!file) {
    errors.push('No se seleccionó ningún archivo');
    return { isValid: false, errors };
  }
  
  if (!file.name.toLowerCase().endsWith('.csv')) {
    errors.push('Solo se permiten archivos CSV');
  }
  
  if (file.size > 10 * 1024 * 1024) { // 10MB
    errors.push('El archivo es demasiado grande (máximo 10MB)');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

export {
  loadTableData,
  loadKeywordsData,
  loadFunnelData,
  uploadFunnelFile,
  validateFile,
  translateError,
  ENDPOINTS
}; 