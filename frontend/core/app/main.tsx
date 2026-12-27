import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { AuthProvider } from "../identity/AuthProvider";
import "../../styles/global.css";
import "../../styles/tokens.css";
import "../../styles/public-site.css";
import "../../styles/auth-landing.css";
import "../../styles/shell.css";
import "../../styles/primitives.css";
import "../../styles/workspaces.css";

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Application root element was not found.");
}

ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </React.StrictMode>,
);
