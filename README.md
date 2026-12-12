# FlowersApp

FlowersApp es una aplicación móvil para regalar o recibir flores. Incluye inicio, inventario, jardín, escáner y perfil, además de registro, inicio de sesión y ajustes.

## Stack

- Expo SDK 58, React Native 0.88 y React 19.
- Expo Router para rutas y navegación; React Navigation para las pestañas.
- NativeWind 4 y Tailwind CSS 3 para estilos.
- React Native SVG para iconografía e ilustraciones.

## Requisitos

- Node.js 20.19 o superior (se recomienda una versión LTS).
- npm.
- Expo Go compatible con Expo SDK 58 para probar en un dispositivo, o un emulador Android/iOS configurado.

> Expo Go debe ser compatible con el SDK del proyecto. Si la versión instalada no lo es, actualízala desde la tienda de aplicaciones. También puedes usar un development build.

## Clonar y ejecutar paso a paso

1. Clona el repositorio y entra en su carpeta:

   ```bash
   git clone https://github.com/xCr1s12/FlowersApp.git
   cd FlowersApp
   ```

2. Crea el archivo local de variables de entorno a partir de la plantilla:

   ```bash
   cp .env.example .env
   ```

   Abre `.env` y configura `EXPO_PUBLIC_API_URL` como se explica en la sección [Variables de entorno](#variables-de-entorno).

3. Instala las dependencias:

   ```bash
   npm install
   ```

4. Inicia el servidor de desarrollo:

   ```bash
   npx expo start
   ```

5. Escanea el código QR con Expo Go, o abre la aplicación en el emulador desde Expo CLI. Para iniciar directamente en una plataforma, también están disponibles:

   ```bash
   npm run android
   npm run ios
   npm run web
   ```

   Los comandos `android` e `ios` requieren tener configurado el entorno nativo correspondiente.

## Variables de entorno

La aplicación necesita una sola variable:

| Variable | Obligatoria | Descripción |
| --- | --- | --- |
| `EXPO_PUBLIC_API_URL` | Sí | URL base del backend de FlowersApp. La aplicación concatena esta URL con rutas como `/auth/login`, `/flowers` y `/keepsakes`. |

### Cómo obtener la URL

Esta URL no es una credencial generada por la aplicación: debe proporcionarla quien administra o despliega el backend. Si tienes acceso al backend, usa la URL base de su entorno de desarrollo o despliegue. Por ejemplo:

```dotenv
EXPO_PUBLIC_API_URL=https://tu-backend.example.com
```

Para desarrollo local, usa una dirección accesible desde el dispositivo o emulador:

- **Android Emulator:** normalmente `http://10.0.2.2:PUERTO`.
- **Simulador iOS:** normalmente `http://localhost:PUERTO`.
- **Dispositivo físico:** `http://IP_LOCAL_DE_TU_COMPUTADORA:PUERTO`; ambos dispositivos deben estar en la misma red Wi-Fi y el backend debe aceptar conexiones de la red local.

Reemplaza `PUERTO` por el puerto donde se ejecuta tu backend. No agregues una barra final a la URL. Si no tienes el backend o no conoces su URL, solicítala al equipo que lo mantiene; la app no incluye un backend local ni datos de demostración y las funciones de autenticación e inventario dependen de sus endpoints.

`EXPO_PUBLIC_API_URL` se incorpora al bundle de la aplicación, por lo que su valor es visible en el cliente. No pongas contraseñas, tokens privados ni otras credenciales en variables con prefijo `EXPO_PUBLIC_`. Después de editar `.env`, reinicia Expo para que tome el nuevo valor.

## Estructura del proyecto

```text
FlowersApp/
├── src/
│   ├── app/                 # Rutas y layouts de Expo Router
│   │   └── (tabs)/          # Pantallas con navegación por pestañas
│   ├── assets/              # Imágenes e iconos SVG
│   ├── components/          # Componentes reutilizables
│   ├── constants/           # Colores, tema y configuración del jardín
│   ├── context/             # Contextos (por ejemplo, idioma)
│   ├── data/                # Persistencia de la sesión
│   ├── hooks/               # Hooks de cuenta, inventario, likes y comunidad
│   ├── screens/             # Pantallas de la aplicación
│   ├── services/            # Cliente HTTP y servicios de autenticación y comunidad
│   └── global.css           # Estilos globales de NativeWind
├── scripts/                 # Scripts de post-instalación
├── app.json                 # Configuración de Expo
├── babel.config.js
├── index.js                 # Punto de entrada
├── metro.config.js
├── package.json
├── tailwind.config.js
└── README.md
```

Las pantallas consumen los hooks para cargar datos y ejecutar cambios en el backend. Los servicios encapsulan las rutas de la API; las vistas existentes conservan la navegación y presentación. `useConversations` carga la bandeja desde `GET /conversations` con paginación, y `usePublicUserStats` obtiene las estadísticas públicas del perfil mediante `GET /users/by-username/:username/stats`.

## Comandos útiles

```bash
npm start       # Inicia Expo
npm run android # Inicia/build para Android
npm run ios     # Inicia/build para iOS
npm run web     # Inicia la versión web
npm run lint    # Ejecuta Expo Lint
```
