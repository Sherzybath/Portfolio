// App.js
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import Base from './components/Homepage/Base';
import Project from "./components/Projects/Project";
import Gallery from "./components/hobbies/Gallery";
import { AnimatePresence } from "framer-motion";
import Test from './components/Projects/Test'
import Fork from "./components/Projects/Fork/Fork";
import FaceScan from "./components/Trial/FaceScan";
function App() {
  const location = useLocation();
  return (
    <>
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route index element={<Base />} />
            <Route path="/project" element={<Project />} />
            <Route path="/gallery" element={<Gallery />} />
            {/* old address, kept so existing links still work */}
            <Route path="/hobbies" element={<Navigate to="/gallery" replace />} />
            <Route path="/test" element={<Test />} />
            <Route path="/List" element={<Fork />} />
            <Route path="/Face" element={<FaceScan />} />
            {/* Unknown URLs used to render a blank white page */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AnimatePresence>
    </>
  );
}

export default App;
