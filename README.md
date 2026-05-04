# Micro Frontend con Vite y React

Proyecto de ejemplo de arquitectura **Micro Front-end** utilizando Vite , React y el plugin de federación de módulos.

## 📋 Estructura del Proyecto

```
.
├── button-app/          # Aplicación remota (módulo federal)
├── host-app/            # Aplicación host (consumidora)
└── README.md
```

### 🔷 Button App (Aplicación Remota)
- **Puerto:** 5173 (preview)
- **Rol:** Componente compartido como módulo federal
- **Expone:** Componente `App.tsx` como remota

### 🔶 Host App (Aplicación Host)
- **Puerto:** 5174
- **Rol:** Aplicación contenedora que consume módulos remotos
- **Consume:** `button_app` como remota

---

## 🚀 Pasos para Crear un Micro Frontend

### 1. **Instalación de Dependencias**

Instala las dependencias necesarias en ambas aplicaciones:

```bash
npm install @originjs/vite-plugin-federation react react-dom
npm install -D @vitejs/plugin-react vite typescript
```

**Dependencias principales:**
- `@originjs/vite-plugin-federation`: Plugin para module federation
- `react` y `react-dom`: Framework principal
- `@vitejs/plugin-react`: Plugin de Vite para React
- `vite`: Herramienta de build

### 2. **Configuración de Vite - Aplicación Remota (button-app)**

Crea `vite.config.ts` en la aplicación remota:

```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import federation from '@originjs/vite-plugin-federation'

export default defineConfig({
  plugins: [
    react(),
    federation({
      name: "button_app",
      filename: "remoteEntry.js",
      exposes: {
        "./App": "./src/App.tsx"
      },
      shared: ["react", "react-dom"]
    })
  ],
  build: {
    target: "esnext",
    minify: false,
  }
})
```

**Puntos clave:**
- `name`: Identificador único de la aplicación remota
- `filename`: Archivo de entrada para la federación
- `exposes`: Componentes que la aplicación expone como módulos
- `shared`: Dependencias compartidas con la host
- **⚠️ IMPORTANTE:** `build.target: "esnext"` y `minify: false` son necesarios

### 3. **Configuración de Vite - Aplicación Host (host-app)**

Crea `vite.config.ts` en la aplicación host:

```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import federation from '@originjs/vite-plugin-federation'

const buttonRemoteUrl =
  process.env.VITE_BUTTON_REMOTE_URL ?? 'http://localhost:4173/assets/remoteEntry.js'

export default defineConfig({
  server: {
    port: 5174,
  },
  plugins: [
    react(),
    federation({
      name: "host_app",
      remotes: {
        'button_app': buttonRemoteUrl
      },
      shared: ['react', 'react-dom']
    })
  ],
  build: {
    target: "esnext",
    minify: false,
  }
})
```

**Puntos clave:**
- `remotes`: Define las aplicaciones remotas a consumir
- `VITE_BUTTON_REMOTE_URL`: Variable de entorno para URL dinámica
- `shared`: Las mismas dependencias que en la remota
- **⚠️ IMPORTANTE:** Mismo `build` que en la remota: `target: "esnext"` y `minify: false`

### 4. **Declaraciones de Tipos (TypeScript)**

En `host-app/src/declarations.d.ts`, declara los módulos remotos:

```typescript
declare module 'button_app/App' {
  import { ComponentType } from 'react'
  const App: ComponentType
  export default App
}
```

### 5. **Consumir la Aplicación Remota**

En `host-app/src/App.tsx`:

```typescript
import { Suspense, lazy } from 'react'

const RemoteApp = lazy(() => import('button_app/App'))

function App() {
  return (
    <div className="app">
      <h1>Host Application</h1>
      <Suspense fallback={<div>Cargando componente remoto...</div>}>
        <RemoteApp />
      </Suspense>
    </div>
  )
}

export default App
```

### 6. **Scripts en package.json**

**Button App (`button-app/package.json`):**
```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview"
  }
}
```

**Host App (`host-app/package.json`):**
```json
{
  "scripts": {
    "dev": "vite",
    "dev:host": "vite --port 5174 --strictPort",
    "dev:remote": "npm --prefix ../button-app run build && npm --prefix ../button-app run preview -- --port 5173 --strictPort --host",
    "dev:all": "concurrently -k -n REMOTE,HOST -c cyan,green \"npm:dev:remote\" \"npm:dev:host\"",
    "build": "tsc -b && vite build"
  }
}
```

---

## 🎯 Cómo Ejecutar

### Opción 1: Ejecutar Todo Simultáneamente
```bash
cd host-app
npm install
npm run dev:all
```

Esto levanta:
- Button App (remota) en `http://localhost:5173`
- Host App en `http://localhost:5174`

### Opción 2: Ejecutar por Separado

**Terminal 1 - Aplicación Remota:**
```bash
cd button-app
npm install
npm run build
npm run preview
```

**Terminal 2 - Aplicación Host:**
```bash
cd host-app
npm install
npm run dev
```

---

## ⚙️ Configuración Crítica

### ⚠️ BUILD CONFIGURATION - MUY IMPORTANTE

**Tanto en `button-app/vite.config.ts` como en `host-app/vite.config.ts` debe estar:**

```typescript
build: {
  target: "esnext",
  minify: false,
}
```

Esto es **obligatorio** para que el Module Federation funcione correctamente. Sin esta configuración, los módulos federados no se cargarán adecuadamente en tiempo de ejecución.

### Variables de Entorno

**host-app/.env:**
```
VITE_BUTTON_REMOTE_URL=http://localhost:4173/assets/remoteEntry.js
```

Permite cambiar la URL de la remota sin modificar el código.

---

## 📦 Dependencias Compartidas

Las dependencias compartidas reducen el tamaño del bundle:

```typescript
shared: ['react', 'react-dom']
```

Ambas aplicaciones comparten la misma versión de React y React DOM, evitando duplicación.

---

## 🔗 Urls Importantes

- **Host App:** `http://localhost:5174`
- **Button App (Preview):** `http://localhost:5173`
- **Remote Entry:** `http://localhost:5173/assets/remoteEntry.js`

---

## 📚 Recursos Adicionales

- [Vite Documentation](https://vitejs.dev/)
- [Module Federation](https://webpack.js.org/concepts/module-federation/)
- [@originjs/vite-plugin-federation](https://github.com/originjs/vite-plugin-federation)
- [React Lazy Loading](https://react.dev/reference/react/lazy)

---

## ✅ Checklist de Implementación

- [ ] Instalar `@originjs/vite-plugin-federation` en ambas apps
- [ ] Configurar `vite.config.ts` en button-app con `exposes`
- [ ] Configurar `vite.config.ts` en host-app con `remotes`
- [ ] Ambas configs deben tener `build.target: "esnext"` y `minify: false`
- [ ] Crear `declarations.d.ts` en host-app para tipado
- [ ] Usar `React.lazy()` y `Suspense` para cargar componentes remotos
- [ ] Probar con `npm run dev:all` en host-app
- [ ] Validar que ambas aplicaciones se comuniquen correctamente

---

**Creado:** Mayo 2026  
**Versión:** 1.0
