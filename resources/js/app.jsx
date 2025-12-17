import "./bootstrap";
import axios from "axios"; // 🧩 Import axios agar bisa konfigurasi global
import { createInertiaApp } from "@inertiajs/react";
import { createRoot } from "react-dom/client";
import { Toaster } from "react-hot-toast";
import './Pages/Payment/ManualBca.jsx';


/*
|--------------------------------------------------------------------------
| 🧠 Konfigurasi Global Axios
|--------------------------------------------------------------------------
| Dengan pengaturan ini, setiap request dari React (Inertia) ke Laravel
| akan otomatis mengirim cookie session dan CSRF token.
| Ini wajib agar Laravel bisa menyimpan session antar request (misalnya
| saat prepare checkout -> payment checkout).
*/
axios.defaults.withCredentials = true;
axios.defaults.headers.common["X-Requested-With"] = "XMLHttpRequest";

/*
|--------------------------------------------------------------------------
| 🚀 Inertia App Setup
|--------------------------------------------------------------------------
| Menjalankan aplikasi utama React-Inertia.
| Jangan ubah struktur default ini kecuali untuk custom layout global.
*/
createInertiaApp({
  resolve: (name) => {
    const pages = import.meta.glob("./Pages/**/*.jsx", { eager: true });
    return pages[`./Pages/${name}.jsx`];
  },
  setup({ el, App, props }) {
    createRoot(el).render(
      <>
        <App {...props} />
        <Toaster
          position="top-right"
          toastOptions={{
            style: { fontFamily: "Lexend, sans-serif" },
          }}
        />
      </>
    );
  },
});
