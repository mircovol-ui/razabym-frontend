// src/App.jsx
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { LoadScript } from "@react-google-maps/api";
import "./styles/razabym.css";
import MyBazar from "./pages/MyBazar.jsx";
// Componenti comuni
import SiteHeader from "./components/SiteHeader.jsx";
import BottomNav from "./components/BottomNav.jsx";

// Pagine principali
import Landing from "./pages/Landing.jsx";
import Home from "./pages/Home.jsx";
import MapView from "./pages/MapView.jsx";
import Bazar from "./pages/Bazar.jsx";
import AddItemForm from "./pages/AddItemForm.jsx";
import ItemDetail from "./pages/ItemDetail.jsx";
import RequestView from "./pages/RequestView.jsx";
import BazarView from "./pages/BazarView.jsx";
import Inbox from "./pages/Inbox.jsx";   // ✅ ora esiste come placeholder
import ScambioView from "./pages/ScambioView.jsx";   // ✅ chat reale

// Radar interessi
import Radar from "./pages/Radar.jsx";

// ✅ Chiave API Google Maps presa dalla variabile di Vercel
const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
console.log(">>> CHIAVE MAPS USATA:", GOOGLE_MAPS_API_KEY);
export default function App() {
  return (
    <BrowserRouter>
      <LoadScript googleMapsApiKey={GOOGLE_MAPS_API_KEY}>
        <div className="min-h-screen flex flex-col">
          <SiteHeader />
          <main className="flex-1">
            <Routes>
              {/* Landing page iniziale */}
              <Route path="/" element={<Landing />} />

              {/* Home (dashboard vera e propria) */}
              <Route path="/home" element={<Home />} />

              {/* Pagine principali */}
              <Route path="/mappa" element={<MapView />} />
              <Route path="/bazar" element={<Bazar />} />
              <Route path="/aggiungi" element={<AddItemForm />} />
              <Route path="/item/:id" element={<ItemDetail />} />
              <Route path="/requests/:id" element={<RequestView />} />
              <Route path="/mio-bazar" element={<MyBazar />} />
              <Route path="/bazar/:ownerEmail" element={<BazarView />} />

              {/* Inbox (placeholder attivo) */}
              <Route path="/inbox" element={<Inbox />} />

              {/* Chat reale */}
              <Route path="/scambio/:id" element={<ScambioView />} />

              {/* Radar interessi */}
              <Route path="/radar" element={<Radar />} />

              {/* Redirect fallback */}
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </main>
          <BottomNav />
        </div>
      </LoadScript>
    </BrowserRouter>
  );
}
