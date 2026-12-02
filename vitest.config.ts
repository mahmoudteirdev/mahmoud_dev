import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

export default defineConfig({
    plugins: [react()],
    test: {
        environment: 'jsdom',
        globals: true,
        setupFiles: './tests/setup.ts',
        exclude: ['node_modules/**', '.next/**', 'e2e/**'],
        alias: {
            '@': resolve(__dirname, './'),
        },
    },
})
