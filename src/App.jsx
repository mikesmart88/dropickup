import { BrowserRouter, Routes, Route } from "react-router";
import Home from "./pages/Home";
import Tracking from "./pages/Tracking";
import "./styles/global.scss";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/track/:code" element={<Tracking />} />
      </Routes>
    </BrowserRouter>
  );
}