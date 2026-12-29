import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { startAnalytics } from "./config/analytics";

startAnalytics();

createRoot(document.getElementById("root")!).render(<App />);
