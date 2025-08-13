# Cubo-Tuya: Panel de Visualización y Procesamiento de Datos

Esta aplicación es un panel de control (dashboard) completo, diseñado para la carga, procesamiento y visualización de datos. Cuenta con un backend robusto construido con FastAPI y un frontend interactivo y dinámico hecho con JavaScript puro (Vanilla JS), siguiendo una arquitectura de Single Page Application (SPA).

## 📋 Características Principales

- ✅ **Backend Potente con FastAPI**: Ofrece una API rápida y eficiente para la gestión de datos.
- ✅ **Procesamiento Avanzado con Pandas**: Transforma archivos CSV en estructuras JSON complejas y optimizadas para visualización.
- ✅ **Frontend Interactivo (Vanilla JS)**: Una SPA fluida y sin necesidad de frameworks pesados, que carga contenido dinámicamente.
- ✅ **Sistema de Caché Dual**: Implementa un caché a nivel de clase para DataFrames (con Pandas) y para respuestas JSON, garantizando un rendimiento excepcional en peticiones recurrentes.
- ✅ **Persistencia de Datos con Parquet**: Almacena los datos subidos en formato Parquet, optimizado para análisis y lecturas rápidas.
- ✅ **Carga de Archivos Dinámica**: Permite a los usuarios subir archivos CSV que son procesados y almacenados por el backend.
- ✅ **Componentes Modulares**: Tanto el backend como el frontend están organizados en módulos (servicios, controladores, vistas), facilitando su mantenimiento y escalabilidad.

## 🛠️ Stack Tecnológico

- **Backend**: 
  - **Python 3**
  - **FastAPI**: Para la creación de la API REST.
  - **Pandas**: Para la manipulación y procesamiento de datos.
  - **PyArrow**: Para trabajar con el formato de archivo Apache Parquet.
  - **Uvicorn**: Como servidor ASGI para FastAPI.
- **Frontend**:
  - **JavaScript (ES6+ Modules)**: Arquitectura de componentes sin frameworks.
  - **Bulma CSS**: Para un diseño limpio y responsivo.
  - **Font Awesome**: Para la iconografía.
  - **Vite**: Como herramienta de desarrollo y para el build de producción (configurado en `package.json`).

---

## 🧬 Dependencias Clave del Backend

Para un analista o desarrollador que trabaje en este proyecto, es útil entender el rol de cada dependencia principal en `backend/requirements.txt`:

- **`fastapi`**: Es el corazón del servicio web. Proporciona el framework para definir los endpoints de la API (`@app.post`, `@app.get`, etc.) de una manera moderna, con validación de datos automática y generación de documentación interactiva (Swagger UI).

- **`uvicorn`**: Es el motor que ejecuta la aplicación. Actúa como el servidor web que escucha las peticiones HTTP y las dirige a FastAPI para que las procese. Es el puente entre la aplicación y el mundo exterior.

- **`pandas`**: Es la navaja suiza para la manipulación de datos en Python. La usamos para leer los archivos CSV subidos, convertirlos a DataFrames, limpiar los datos y realizar las transformaciones necesarias antes de generar las estructuras JSON.

- **`pyarrow`**: Es el "traductor" que permite a Pandas hablar el idioma de Apache Parquet. Es una dependencia esencial para poder guardar y leer los DataFrames en este formato de archivo columnar, que es altamente eficiente para análisis.

- **`python-multipart`**: Un componente crucial que permite a FastAPI entender y manejar la subida de archivos (`multipart/form-data`). Sin él, el endpoint de `upload_file` no podría procesar los archivos enviados desde el frontend.

- **`aiofiles`**: Mejora el rendimiento de FastAPI al permitirle manejar los archivos subidos de forma asíncrona. Esto significa que el servidor no se bloquea mientras lee o escribe un archivo en el disco, permitiéndole atender otras peticiones simultáneamente.

## 🔎 Arquitectura y Funcionamiento

La aplicación está diseñada para desacoplar la lógica del backend de la presentación en el frontend.

### Backend

El corazón del backend reside en el `DataFrameService`. Este servicio gestiona todo el ciclo de vida de los datos:

1.  **Recepción**: El endpoint `upload_file` recibe un archivo CSV.
2.  **Persistencia**: El contenido del CSV se guarda como un DataFrame de Pandas en un archivo `.parquet` en la carpeta `backend/data/{user}/`. Esto asegura que los datos no se pierdan.
3.  **Caché de DataFrame**: El DataFrame se almacena en un diccionario de caché a nivel de clase (`DATA_CACHE`).
4.  **Procesamiento**: Dependiendo del nombre del archivo (`table_*` o `keyword_*`), se invoca a `handle_table_data` o `handle_keyword_data` para transformar el DataFrame en una estructura JSON anidada y optimizada.
5.  **Caché de JSON**: El resultado JSON procesado se guarda en un segundo caché (`JSON_CACHE`). Esto es crucial para el rendimiento, ya que evita tener que procesar el DataFrame en cada petición.
6.  **Respuesta**: La API devuelve la estructura JSON al frontend.

Las peticiones posteriores para los mismos datos (`get_data`) son servidas directamente desde el `JSON_CACHE`, lo que las hace casi instantáneas.

### Frontend

El frontend funciona como una SPA (Single Page Application) sin recargar la página:

1.  **Inicialización**: `index.js` renderiza el layout principal y crea las instancias de los componentes principales (`Sidebar`, `Navbar`, `App`).
2.  **Navegación**: El `Sidebar` gestiona la navegación. Al hacer clic en una sección, se actualiza el hash de la URL (`#seccion`) y se dispara un evento.
3.  **Renderizado de Contenido**: El componente `SectionContent` escucha este evento y carga dinámicamente el contenido de la vista correspondiente (ej. `FunnelView`, `TestView`) en el área principal.
4.  **Interacción con la API**: Vistas como `TestView` interactúan directamente con el backend para subir archivos y mostrar la respuesta, incluyendo un manejo detallado de errores para facilitar el desarrollo y las pruebas.

## 📁 Estructura del Proyecto

```
cubo-tuya/
├── backend/
│   ├── app/                     # Lógica principal de la aplicación FastAPI
│   │   ├── controllers/         # Controladores (endpoints de la API)
│   │   │   └── dataframe_controller.py
│   │   ├── services/            # Lógica de negocio
│   │   │   └── dataframe_service.py
│   │   ├── utils.py             # Funciones de utilidad (ej. slugify)
│   │   ├── main.py              # Creación de la app FastAPI y CORS
│   │   └── router.py            # Enrutador principal de la API
│   ├── data/                    # Almacenamiento de archivos Parquet (ignorado por git)
│   └── requirements.txt         # Dependencias de Python
├── frontend/
│   ├── src/
│   │   ├── components/          # Componentes reutilizables y vistas
│   │   │   ├── views/           # Vistas principales de la SPA
│   │   │   └── app.js           # Lógica central del frontend
│   │   ├── layout/              # Componentes de layout (Navbar, Sidebar)
│   │   ├── utils/               # Funciones de utilidad de JS
│   │   └── index.js             # Punto de entrada del frontend
│   ├── index.html               # HTML principal de la SPA
│   └── package.json           # Dependencias y scripts de Node.js
├── run_app.py                   # Script principal para ejecutar la app
├── setup.sh                     # Script de instalación para Linux
├── config.py                    # Configuración de la aplicación
└── README.md                    # Esta documentación
```

## 🔧 API Endpoints

La API principal se encuentra bajo el prefijo `/api/v1/df`.

- **`POST /{name}/{view_name}/upload_file`**
  - Sube un archivo CSV para ser procesado.
  - `{name}`: Identificador de usuario o cliente (ej. `mateo`).
  - `{view_name}`: Nombre de la vista o tipo de dato (ej. `balance`).
  - El nombre del archivo debe empezar con `table_` o `keyword_` para determinar el tipo de procesamiento.
  - **Respuesta**: Devuelve la estructura JSON procesada.

- **`GET /{name}/{view_name}/{data_type}`**
  - Obtiene los datos procesados y cacheados.
  - `{data_type}`: Debe ser `table` o `keyword`.
  - **Respuesta**: Devuelve la estructura JSON correspondiente desde el caché o la procesa si es la primera vez.

## 🚀 Instalación y Uso

Sigue las instrucciones de los scripts de instalación para configurar el entorno.

1.  **Instalar dependencias**:
    ```bash
    # En Linux
    ./setup.sh

    # En Windows
    setup.bat
    ```
2.  **Ejecutar la aplicación**:
    ```bash
    # En Linux
    ./run_app.sh

    # En Windows
    run_app.bat
    ```
La aplicación iniciará el servidor de backend FastAPI y, si está en modo desarrollo, el servidor de Vite para el frontend con hot-reload.

## 🐛 Solución de Problemas

- **Error `externally-managed-environment` (Linux)**: Este error es común en versiones recientes de Linux. Los scripts `setup.sh` e `install.py` están diseñados para manejarlo creando un entorno virtual (`venv`). Asegúrate de ejecutar el setup antes de instalar dependencias.
- **Error de CORS**: El archivo `backend/main.py` ya incluye una configuración de CORS permisiva (`allow_origins=["*"]`). Si tienes problemas, verifica que no haya un firewall bloqueando las peticiones.
- **El puerto 8000 está en uso**: Puedes cambiar el puerto en el archivo `config.py` o `run_app.py`.
