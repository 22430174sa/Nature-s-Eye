import React, { useState, useEffect } from 'react';
import '../Style/NavBar.css';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';

const NavBar = () => {
  const navigate = useNavigate();
  const [savedCount, setSavedCount] = useState(0);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [photographers, setPhotographers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchPhotographers = () => {
    api.get('/photographers')
      .then(res => setPhotographers(res.data))
      .catch(err => console.error("Error fetching photographers:", err));
  };

  useEffect(() => {
   const updateCount = async () => {
  const saved = JSON.parse(localStorage.getItem("savedPhotos") || "[]");

  if (saved.length === 0) {
    setSavedCount(0);
    return;
  }

  try {
    const res = await api.get('/photos');

    const existingIds = new Set(
      res.data.map(photo => String(photo.id))
    );

    const validIds = saved.filter(id =>
      existingIds.has(String(id))
    );

    localStorage.setItem("savedPhotos", JSON.stringify(validIds));
    setSavedCount(validIds.length);
  } catch (err) {
    console.error("Failed to update saved photos count:", err);
  }
};

    const updateAuth = () => {
      setCurrentUser(JSON.parse(localStorage.getItem("currentUser")));
      fetchPhotographers();
    };

    updateCount();
    updateAuth();

    window.addEventListener("storage", updateCount);
    window.addEventListener("savedPhotosUpdated", updateCount);
    window.addEventListener("authUpdated", updateAuth);

    return () => {
      window.removeEventListener("storage", updateCount);
      window.removeEventListener("savedPhotosUpdated", updateCount);
      window.removeEventListener("authUpdated", updateAuth);
    };
  }, []);

  const handleLinkClick = () => {
    setIsMenuOpen(false);
    setActiveDropdown(null);
  };

  const handleDropdownToggle = (e, dropdownName) => {
    e.preventDefault();
    setActiveDropdown(activeDropdown === dropdownName ? null : dropdownName);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    navigate(`/gallery?search=${encodeURIComponent(searchTerm)}`);
    handleLinkClick();
  };

  const handleLogout = () => {
    localStorage.removeItem("currentUser");
    localStorage.removeItem("token");
    setCurrentUser(null);
    window.dispatchEvent(new Event("authUpdated"));
    navigate("/login");
  };

 const myPagePath =
  currentUser?.role === 'admin'
    ? "/admin"
    : currentUser?.role === 'photographer' && currentUser?.slug
    ? `/photographer/${currentUser.slug}`
    : "/club-expeditions";

  return (
    <>
      <header className="header-top">
        <div className="header-container">
          <div className="logo-area">
            <div className="logo-main">Nature's Eye</div>
            <div className="logo-sub">Capturing Earth's Hidden Wonders</div>
          </div>
          <div className="search-area">
            <form className="search-bar-group" onSubmit={handleSearchSubmit}>
              <input
                type="text"
                className="search-input"
                placeholder="Discover new place"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <button type="submit" className="search-submit-btn">search</button>
            </form>
          </div>
          <div className="actions-area">
            <Link to="/SavedPhotos" className="nav-saved-btn">
              <span className="nav-heart-icon">💚</span>
              <span className="nav-saved-text">Saved</span>
              <span className="nav-saved-badge">{savedCount}</span>
            </Link>

            {currentUser ? (
              <>
                <Link
                  to={myPagePath}
                  className="search-submit-btn nav-my-page-btn"
                  onClick={handleLinkClick}
                >
                  {currentUser.role === 'photographer' ? '📸 My Page' : '🗺️ My Club'}
                </Link>
                <button
                  onClick={handleLogout}
                  className="search-submit-btn nav-logout-btn"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link to="/login" className="search-submit-btn nav-login-btn">
                Login
              </Link>
            )}
          </div>
        </div>
      </header>

      <nav className="main-navigation-bar">
        <div className="nav-container">
          <button
            className={`menu-toggle ${isMenuOpen ? 'open' : ''}`}
            onClick={() => { setIsMenuOpen(!isMenuOpen); setActiveDropdown(null); }}
            aria-label="Toggle navigation menu"
          >
            <span></span>
            <span></span>
            <span></span>
          </button>

          <ul className={`nav-menu-list ${isMenuOpen ? 'mobile-open' : ''}`}>
            <li>
              <Link to="/" className="nav-menu-link" onClick={handleLinkClick}>HOME</Link>
            </li>

            <li className={`nav-menu-item item-has-dropdown ${activeDropdown === 'destination' ? 'dropdown-open' : ''}`}>
              <a href="/" className="nav-menu-link" onClick={(e) => handleDropdownToggle(e, 'destination')}>DESTINATION ▾</a>
              <ul className="nested-dropdown-menu">
                <li><Link to="/destinations/beaches" onClick={handleLinkClick}>Beaches</Link></li>
                <li><Link to="/destinations/islands" onClick={handleLinkClick}>Islands</Link></li>
                <li><Link to="/destinations/forests" onClick={handleLinkClick}>Forests</Link></li>
                <li><Link to="/destinations/mountains" onClick={handleLinkClick}>Mountains</Link></li>
                <li><Link to="/destinations/oceans" onClick={handleLinkClick}>Oceans</Link></li>
                <li className="dropdown-divider-line"></li>
                <li><Link to="/gallery" onClick={handleLinkClick}>Explore All</Link></li>
              </ul>
            </li>

            <li className={`nav-menu-item item-has-dropdown ${activeDropdown === 'photographers' ? 'dropdown-open' : ''}`}>
              <a href="/" className="nav-menu-link" onClick={(e) => handleDropdownToggle(e, 'photographers')}>PHOTOGRAPHERS ▾</a>
              <ul className="nested-dropdown-menu">
                {photographers.map((p) => (
                  <li key={p.id}>
                    <Link to={`/photographer/${p.id}`} onClick={handleLinkClick}>{p.name}</Link>
                  </li>
                ))}
                <li className="dropdown-divider-line"></li>
                <li><Link to="/gallery" onClick={handleLinkClick}>All Photographers</Link></li>
              </ul>
            </li>

            <li className="nav-menu-item">
              <Link to="/gallery" className="nav-menu-link" onClick={handleLinkClick}>GALLERY</Link>
            </li>
            <li className="nav-menu-item">
              <Link to="/club-expeditions" className="nav-menu-link" onClick={handleLinkClick}>♣ CLUB EXPEDITIONS</Link>
            </li>
            <li className="nav-menu-item">
              <Link to="/AboutUs" className="nav-menu-link" onClick={handleLinkClick}>ABOUT US</Link>
            </li>
            <li className="nav-menu-item">
              <Link to="/Contact" className="nav-menu-link" onClick={handleLinkClick}>CONTACT US</Link>
            </li>
            {currentUser && (
              <li className="nav-menu-item">
                <Link to={myPagePath} className="nav-menu-link" onClick={handleLinkClick}>
                  MY PAGE
                </Link>
              </li>
            )}
          </ul>
        </div>
      </nav>
    </>
  );
};

export default NavBar;
