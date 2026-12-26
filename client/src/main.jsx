import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import VotePage from "./VotePage.jsx";
import "./index.css";

const pollId = new URLSearchParams(window.location.search).get("poll");

createRoot(document.getElementById("root")).render(
  <StrictMode>{pollId ? <VotePage pollId={pollId} /> : <App />}</StrictMode>
);