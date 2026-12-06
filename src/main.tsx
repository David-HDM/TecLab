import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import App from "./App";
import "./index.css";
import { initAuth } from "./store/authStore";

//npx supabase secrets set "ALLOWED_ORIGINS=""

// Restaura la sesión antes de montar la aplicación React.
initAuth();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);