import { Routes, Route } from "react-router-dom";
import { Navbar } from "./components/Navbar";
import { Footer } from "./components/Footer";
import { Home } from "./pages/Home";
import { NagarVaani } from "./pages/NagarVaani";
import { Grievances } from "./pages/Grievances";
import { AquaSentinel } from "./pages/AquaSentinel";
import { WardDetail } from "./pages/WardDetail";
import { Coverage } from "./pages/Coverage";
import { Research } from "./pages/Research";
import { About } from "./pages/About";

export default function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main-content" className="skip-link">Skip to main content</a>
      <Navbar />
      <main id="main-content" className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/nagarvaani" element={<NagarVaani />} />
          <Route path="/grievances" element={<Grievances />} />
          <Route path="/aquasentinel" element={<AquaSentinel />} />
          <Route path="/aquasentinel/:id" element={<WardDetail />} />
          <Route path="/coverage" element={<Coverage />} />
          <Route path="/research" element={<Research />} />
          <Route path="/about" element={<About />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-5 py-24 text-center">
      <h1 className="font-display text-3xl font-bold text-indigo-900">Page not found</h1>
      <p className="mt-3 text-indigo-600">The page you're looking for doesn't exist. Try the navigation above.</p>
    </div>
  );
}
