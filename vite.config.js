import { copyFileSync, mkdirSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Give every page its own index.html, so links and refreshes work on any static host.
const staticPages = {
  name: 'static-pages',
  apply: 'build',
  closeBundle() {
    for (const page of ['gallery', 'services', 'about', 'photographer', 'contact', 'cart', 'checkout', 'paid']) {
      mkdirSync(`dist/${page}`, { recursive: true })
      copyFileSync('dist/index.html', `dist/${page}/index.html`)
    }
    copyFileSync('dist/index.html', 'dist/404.html')
    // The payment server reads prices and opening times from here.
    copyFileSync('src/site.json', 'dist/site.json')
  },
}

export default defineConfig({ plugins: [react(), staticPages] })
