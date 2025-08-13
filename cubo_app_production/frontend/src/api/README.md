# API Services Structure

Esta carpeta contiene la estructura de servicios para manejar las comunicaciones con el backend de manera organizada y reutilizable.

## Estructura de Archivos

### `API.js`
Archivo central que proporciona métodos genéricos para realizar requests HTTP. Incluye:

- **Métodos HTTP básicos**: `getData`, `postData`, `putData`, `deleteData`
- **Upload de archivos**: `uploadFile`
- **Requests con parámetros**: `getDataWithParams`
- **Requests con headers personalizados**: `requestWithHeaders`
- **Requests con timeout**: `requestWithTimeout`
- **Manejo de errores**: Validación de respuestas y errores de red

### `funnelService.js`
Servicio específico para las operaciones del funnel. Incluye:

- **Carga de datos**: `loadTableData`, `loadKeywordsData`, `loadFunnelData`
- **Upload de archivos**: `uploadFunnelFile`
- **Validación**: `validateFile`
- **Traducción de errores**: `translateError`
- **Endpoints**: Constantes para los endpoints del funnel

### `dataService.js`
Capa de abstracción que combina servicios generales y específicos usando programación funcional:

- **dataService**: Objeto con funciones genéricas y cache
- **funnelDataService**: Objeto con funciones específicas del funnel
- **Cache global**: Implementado usando closure para mantener estado

## Uso

### En componentes (ejemplo: FunnelView.js)

```javascript
import { funnelDataService } from '../../../api/dataService.js';

// Cargar datos del funnel
const result = await funnelDataService.loadFunnelDataForUser(user);

// Subir archivo
const uploadResult = await funnelDataService.uploadFunnelFile(user, file);
```

### Para otros servicios

```javascript
import { dataService } from '../../../api/dataService.js';

// Usar métodos genéricos
const data = await dataService.getDataWithCache('endpoint');
```

## Beneficios de esta Estructura

1. **Separación de responsabilidades**: Cada archivo tiene una función específica
2. **Reutilización**: Los métodos pueden ser usados en diferentes componentes
3. **Mantenibilidad**: Cambios en la API se centralizan en un lugar
4. **Cache**: Implementación automática de cache para mejorar performance
5. **Manejo de errores**: Traducción automática de errores técnicos a mensajes entendibles
6. **Validación**: Validación automática de archivos y datos
7. **Escalabilidad**: Fácil agregar nuevos servicios siguiendo el mismo patrón

## Patrón para Nuevos Servicios

Para crear un nuevo servicio específico:

1. Crear archivo `[serviceName]Service.js`
2. Importar métodos de `API.js`
3. Definir endpoints específicos
4. Implementar funciones específicas del servicio
5. Agregar funciones al objeto correspondiente en `dataService.js`
6. Exportar el objeto del servicio

## Configuración

- **Base URL**: Configurada en `API.js`
- **Timeout**: 30 segundos por defecto
- **Cache**: 5 minutos por defecto
- **Headers**: Content-Type application/json por defecto 