import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import Admin from "./Admin.jsx";
import "./styles.css";
const isAdmin = location.pathname.replace(/\/$/, "") === "/manage";
createRoot(document.getElementById("root")).render(isAdmin ? <Admin /> : <App />);
