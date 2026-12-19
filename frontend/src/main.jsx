import React from "react";
import { createRoot } from "react-dom/client";
import LiveApp from "./pages/LiveApp";
import "./styles/app.css";

createRoot(document.getElementById("root")).render(<LiveApp />);
