
import { Routes, Route } from 'react-router-dom';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CreateExchange from './pages/CreateExchange';
import JoinExchange from './pages/JoinExchange';
import Dashboard from './pages/Dashboard';
import Participants from './pages/Participants';
import Wishlist from './pages/Wishlist';
import SecretDraw from './pages/SecretDraw';
import MyAssignment from './pages/MyAssignment';


import Home from './pages/Home';

function App() {
  return (
    <div className="app">
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/create-exchange" element={<CreateExchange />} />
        <Route path="/join-exchange" element={<JoinExchange />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/participants" element={<Participants />} />
        <Route path="/wishlist" element={<Wishlist />} />
        <Route path="/secret-draw" element={<SecretDraw />} />
        <Route path="/my-assignment" element={<MyAssignment />} />
      </Routes>

      <Footer />
    </div>
  );
}

export default App;
