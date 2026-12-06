import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { ConversationProvider } from "./context/ConversationContext.jsx";
// import Login from './features/auth/login.jsx'

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ConversationProvider>
      <App />
    </ConversationProvider>
  </StrictMode>,
);
