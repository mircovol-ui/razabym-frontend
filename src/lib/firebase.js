// src/lib/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

/* -------------------------------
   Configurazione Firebase
   ⚠️ ATTENZIONE: la chiave API 
   NON deve stare hardcoded.
   Prendiamola da .env
-------------------------------- */
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: "razabym-1d9a5.firebaseapp.com",
  projectId: "razabym-1d9a5",
  storageBucket: "razabym-1d9a5.appspot.com",
  messagingSenderId: "412299445195",
  appId: "1:412299445195:web:704a84bd5be1fe0949ec4e"
};

// Inizializza Firebase
const app = initializeApp(firebaseConfig);

// Esporta servizi Auth
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
