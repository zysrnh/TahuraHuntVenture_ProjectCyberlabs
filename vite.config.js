import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
    plugins: [
        laravel({
            input: ['resources/css/app.css', 'resources/js/app.jsx'],
            refresh: true,
        }),
        tailwindcss(),
        react(),
    ],

    resolve: {
        alias: {
            "@": "/resources/js",
        },
    },

  server: {
    https: true,
    host: '0.0.0.0',
    port: 5173,
    hmr: {
        host: 'https://de5c747eade5.ngrok-free.app',
        protocol: 'wss',
    },
},

});
    