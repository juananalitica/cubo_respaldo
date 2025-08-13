import { API_BASE_URL, DEFAULT_REQUEST_TIMEOUT } from '../config/appConfig.js';

// Configuración por defecto
const defaultConfig = {
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: DEFAULT_REQUEST_TIMEOUT // 30 segundos
};

// Validar respuesta HTTP
const validateResponse = (response) => {
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }
  return response;
};

// Manejar errores de red
const handleNetworkError = (error) => {
  if (error.name === 'TypeError' && error.message.includes('Failed to fetch')) {
    throw new Error('No se pudo conectar con el servidor. Verifica que el servidor esté ejecutándose.');
  }
  throw error;
};

// Función base para requests
const makeRequest = async (endpoint, options = {}) => {
  const config = {
    ...defaultConfig,
    ...options,
    headers: {
      ...defaultConfig.headers,
      ...options.headers
    }
  };

  try {
    const response = await fetch(`${API_BASE_URL}/${endpoint}`, config);
    const validatedResponse = validateResponse(response);
    return await validatedResponse.json();
  } catch (error) {
    handleNetworkError(error);
    throw error;
  }
};

// Métodos HTTP específicos
const getData = async (endpoint, options = {}) => {
  return makeRequest(endpoint, { ...options, method: 'GET' });
};

const postData = async (endpoint, data, options = {}) => {
  return makeRequest(endpoint, {
    ...options,
    method: 'POST',
    body: JSON.stringify(data)
  });
};

const putData = async (endpoint, data, options = {}) => {
  return makeRequest(endpoint, {
    ...options,
    method: 'PUT',
    body: JSON.stringify(data)
  });
};

const deleteData = async (endpoint, options = {}) => {
  return makeRequest(endpoint, { ...options, method: 'DELETE' });
};

// Método para upload de archivos
const uploadFile = async (endpoint, file, options = {}) => {
  const formData = new FormData();
  formData.append('file', file);

  const config = {
    ...defaultConfig,
    ...options,
    method: 'POST',
    body: formData,
    headers: {
      // No incluir Content-Type para que el navegador lo establezca automáticamente con el boundary
      ...options.headers
    }
  };

  // Remover Content-Type para upload de archivos
  delete config.headers['Content-Type'];

  try {
    const response = await fetch(`${API_BASE_URL}/${endpoint}`, config);
    const validatedResponse = validateResponse(response);
    return await validatedResponse.json();
  } catch (error) {
    handleNetworkError(error);
    throw error;
  }
};

// Método para requests con query parameters
const getDataWithParams = async (endpoint, params = {}, options = {}) => {
  const queryString = new URLSearchParams(params).toString();
  const fullEndpoint = queryString ? `${endpoint}?${queryString}` : endpoint;
  return getData(fullEndpoint, options);
};

// Método para requests con headers personalizados
const requestWithHeaders = async (endpoint, headers = {}, options = {}) => {
  return makeRequest(endpoint, {
    ...options,
    headers: {
      ...defaultConfig.headers,
      ...headers,
      ...options.headers
    }
  });
};

// Método para requests con timeout personalizado
const requestWithTimeout = async (endpoint, timeout = 30000, options = {}) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const result = await makeRequest(endpoint, {
      ...options,
      signal: controller.signal
    });
    clearTimeout(timeoutId);
    return result;
  } catch (error) {
    clearTimeout(timeoutId);
    if (error.name === 'AbortError') {
      throw new Error('La solicitud tardó demasiado tiempo en completarse.');
    }
    throw error;
  }
};

export { 
  getData, 
  postData, 
  putData, 
  deleteData, 
  uploadFile, 
  getDataWithParams, 
  requestWithHeaders, 
  requestWithTimeout,
  makeRequest 
};