// src/pages/Login.jsx
import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  // se c'è una pagina salvata nello state, usala come destinazione
  const from = location.state?.from?.pathname || "/bazar";

  function handleSuccess(credentialResponse) {
    try {
      const token = credentialResponse?.credential;
      if (!token) throw new Error("Token mancante");

      // decodifica base64 del token JWT di Google
      const payload = JSON.parse(atob(token.split(".")[1] || "{}"));
      const userId = payload?.sub;
      const email = payload?.email;

      if (!userId) throw new Error("ID Google non trovato");

      // salva utente su localStorage
      localStorage.setItem("rz_user_id", userId);
      if (email) localStorage.setItem("rz_email", email);

      // redirect intelligente
      navigate(from, { replace: true });
    } catch (err) {
      console.error("Errore login:", err);
      alert("Login non riuscito, riprova.");
    }
  }

  function handleError() {
    alert("Errore durante il login con Google");
  }

  // se già loggato, vai diretto alla pagina "from" oppure bazar
  useEffect(() => {
    const uid = localStorage.getItem("rz_user_id");
    if (uid) navigate(from, { replace: true });
  }, [navigate, from]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md text-center">
        <h1 className="text-2xl font-bold mb-6 text-purple-700">
          Accedi a Razabym
        </h1>
        <GoogleLogin onSuccess={handleSuccess} onError={handleError} />
      </div>
    </div>
  );
}
