import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // Relative asset urls, so the same build runs at a domain root and under a
  // subpath such as a GitHub Pages project site. The site is one page with no
  // client-side routing, so nothing depends on knowing the deploy prefix.
  base: './',
  plugins: [react()],
  build: {
    target: 'es2020',
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (id.includes('node_modules')) {
            if (id.includes('three') || id.includes('@react-three')) return 'three'
            if (id.includes('gsap')) return 'gsap'
          }
          return undefined
        },
      },
    },
  },
})
