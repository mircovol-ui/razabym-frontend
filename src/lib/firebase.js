// src/lib/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

// ✅ Configurazione letta dalle variabili .env
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,       // 🔥 chiave Firebase
  authDomain: "razabym-1d9a5.firebaseapp.com",         // stesso nome progetto Firebase
  projectId: "razabym-1d9a5",
  storageBucket: "razabym-1d9a5.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",       // lo trovi nella console Firebase
  appId: "YOUR_APP_ID",                                // lo trovi nella console Firebase
};

// 🚀 Inizializza Firebase
const app = initializeApp(firebaseConfig);

// 🔐 Autenticazione + provider Google
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

// ✅ Esporta
export { auth, googleProvider };
