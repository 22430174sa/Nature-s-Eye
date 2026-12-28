import './App.css';
import NavBar from './component/NavBar';
import Home from './pages/Home';
import Contact from './pages/Contact';
import AboutUs from './pages/AboutUs';
import SavedPhotos from './component/SavedPhotos';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Beaches from './pages/Destinations/Beaches';
import Mountains from './pages/Destinations/Mountains';
import Islands from './pages/Destinations/Islands';
import Forests from './pages/Destinations/Forests';
import Oceans from './pages/Destinations/Oceans';
import ClubTrips from './pages/ClubTrips';
import Gallery from './pages/Gallery';
import Footer from './component/footer';
import Photographer from './pages/Photographer';
import AdminDashboard from './pages/AdminDashboard';
import EditHome from './pages/EditHome';

import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

function App() {
  return (
    <div className="App">
      <Router>
        <NavBar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/AboutUs" element={<AboutUs />} />
          <Route path="/Contact" element={<Contact />} />
          <Route path="/SavedPhotos" element={<SavedPhotos />} />
           <Route path="/admin"  element={<AdminDashboard />} />
          <Route path="/admin/edithomepage "  element={<EditHome />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/club-expeditions" element={<ClubTrips />} />
          <Route path="/photographer/:id" element={<Photographer />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/destinations/forests" element={<Forests />} />
          <Route path="/destinations/islands" element={<Islands />} />
          <Route path="/destinations/oceans" element={<Oceans />} />
          <Route path="/destinations/mountains" element={<Mountains />} />
          <Route path="/destinations/beaches" element={<Beaches />} />
        </Routes>
        <Footer />
      </Router>
    </div>
  );
}

export default App;
