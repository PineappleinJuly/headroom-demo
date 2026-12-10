/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// GitHub Pages serves the site from /headroom-demo/
export default defineConfig({
  base: '/headroom-demo/',
  plugins: [react()],
  test: {
    include: ['src/**/*.test.ts'],
  },
})
