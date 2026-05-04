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
