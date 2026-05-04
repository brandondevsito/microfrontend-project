import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import federation from '@originjs/vite-plugin-federation'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    federation({
      name:"button_app",
      filename:"remoteEntry.js",
      exposes:{
        "./App":"./src/App.tsx"
      },
      shared:["react","react-dom"]
    })
  ],
  build: {
  target: "esnext",
  minify: false,
}
})
