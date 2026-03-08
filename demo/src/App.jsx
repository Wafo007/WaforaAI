import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LandingPage from './landingPAge';
import Chat from './Chat'; // Your existing chat component

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/chat" element={<Chat />} />
      </Routes>
    </Router>
  );
}

export default App;