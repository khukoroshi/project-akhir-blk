import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import AuthProvider from "./context/AuthProvider";
import WatchlistProvider from "./features/watchlist/WatchlistProvider";
import "./utils/theme";
import "./assets/styles/index.css";
import FavoritesProvider from "./features/favorites/FavoritesProvider";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <AuthProvider>
      <WatchlistProvider>
        <FavoritesProvider>
          <App />
        </FavoritesProvider>
      </WatchlistProvider>
    </AuthProvider>
  </StrictMode>,
);
