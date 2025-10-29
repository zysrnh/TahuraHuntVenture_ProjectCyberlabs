import axios from 'axios';

window.axios = axios;

// 🧩 Set header dasar untuk semua request
window.axios.defaults.headers.common['X-Requested-With'] = 'XMLHttpRequest';
window.axios.defaults.withCredentials = true;

// 🛡️ Ambil token CSRF dari meta tag <head>
const token = document.head.querySelector('meta[name="csrf-token"]');

if (token) {
    window.axios.defaults.headers.common['X-CSRF-TOKEN'] = token.content;
    console.log("✅ CSRF token loaded:", token.content.substring(0, 10) + "...");
} else {
    console.error("❌ CSRF token not found. Please ensure <meta name='csrf-token'> is in your HTML head.");
}
