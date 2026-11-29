import ReactDOM from "react-dom/client";
import App from "./App";
import "./styles.css";
import "leaflet/dist/leaflet.css";

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch((error) => {
      console.error("Mat3amkom service worker registration failed", error);
    });
  });
}

ReactDOM.createRoot(document.getElementById("root")!).render(<App />);
