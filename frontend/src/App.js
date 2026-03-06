import { useState } from "react";
import "@/App.css";
import LandingPage from "@/components/LandingPage";
import LicensingSystem from "@/components/LicensingSystem";

function App() {
  const [currentView, setCurrentView] = useState('landing'); // 'landing' or 'system'

  return (
    <div className="App dark">
      {currentView === 'landing' ? (
        <LandingPage onAccessSystem={() => setCurrentView('system')} />
      ) : (
        <LicensingSystem onBack={() => setCurrentView('landing')} />
      )}
    </div>
  );
}

export default App;
