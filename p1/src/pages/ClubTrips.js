import React, { useState, useEffect } from 'react';
import api from '../api';
import '../Style/ClubTrips.css';

export default function ClubTrips() {
  const [trips, setTrips] = useState([]);
  const [selectedCountry, setSelectedCountry] = useState("All");
  const [showTripForm, setShowTripForm] = useState(false);

  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  const isOrganizer = currentUser && currentUser.role === 'organizer';

  const [newTrip, setNewTrip] = useState({
    clubName: currentUser?.clubName || '',
    country: '',
    tripTitle: '',
    duration: '',
    groupSize: '',
    landscape: '',
    description: ''
  });

  const fetchTrips = async () => {
    try {
      const res = await api.get('/trips');
      setTrips(res.data);
    } catch (err) {
      console.error("Error fetching trips:", err);
    }
  };

  useEffect(() => {
    fetchTrips();
  }, []);

  const handleCreateTrip = async (e) => {
    e.preventDefault();
    try {
      await api.post('/trips', {
        ...newTrip,
        organizer_id: currentUser.id,
        registrationNo: currentUser.registrationNo || null,
        contactEmail: currentUser.email
      });
      alert("Expedition published!");
      setShowTripForm(false);
      setNewTrip({
        clubName: currentUser?.clubName || '',
        country: '',
        tripTitle: '',
        duration: '',
        groupSize: '',
        landscape: '',
        description: ''
      });
      fetchTrips();
    } catch (err) {
      alert(err.response?.data?.error || "Failed to publish trip.");
    }
  };

  const countries = ["All", ...new Set(trips.map(trip => trip.country))];

  const filteredTrips = selectedCountry === "All"
    ? trips
    : trips.filter(trip => trip.country === selectedCountry);

  return (
    <div className="club-trips-container">
      <header className="club-trips-header">
        <h1>Global Club Expeditions</h1>
        <p>Discover community-led hiking clubs and natural landscape excursions organized around the world.</p>

        {isOrganizer && (
          <button
            type="button"
            onClick={() => setShowTripForm(!showTripForm)}
            className="club-contact-btn trip-toggle-btn"
          >
            {showTripForm ? "Close Form" : "+ Post New Expedition"}
          </button>
        )}
      </header>

      {isOrganizer && showTripForm && (
        <section className="trip-studio-box">
          <h3>Publish a Club Expedition</h3>
          <form onSubmit={handleCreateTrip} className="trip-studio-form">
            <input
              type="text"
              placeholder="Official Club Name *"
              value={newTrip.clubName}
              onChange={(e) => setNewTrip({ ...newTrip, clubName: e.target.value })}
              className="trip-input"
              required
            />
            <input
              type="text"
              placeholder="Expedition Title (e.g., Qadisha Valley Eco-Trek) *"
              value={newTrip.tripTitle}
              onChange={(e) => setNewTrip({ ...newTrip, tripTitle: e.target.value })}
              className="trip-input"
              required
            />
            <div className="trip-row-three-col">
              <input
                type="text"
                placeholder="Country (e.g., Lebanon) *"
                value={newTrip.country}
                onChange={(e) => setNewTrip({ ...newTrip, country: e.target.value })}
                className="trip-input"
                required
              />
              <input
                type="text"
                placeholder="Duration (e.g., 3 Days) *"
                value={newTrip.duration}
                onChange={(e) => setNewTrip({ ...newTrip, duration: e.target.value })}
                className="trip-input"
                required
              />
              <input
                type="text"
                placeholder="Group Size (e.g., Max 12) *"
                value={newTrip.groupSize}
                onChange={(e) => setNewTrip({ ...newTrip, groupSize: e.target.value })}
                className="trip-input"
                required
              />
            </div>
            <input
              type="text"
              placeholder="Landscape Focus (e.g., Cedar Forests, Waterfalls) *"
              value={newTrip.landscape}
              onChange={(e) => setNewTrip({ ...newTrip, landscape: e.target.value })}
              className="trip-input"
              required
            />
            <textarea
              placeholder="Expedition description and goals *"
              rows="3"
              value={newTrip.description}
              onChange={(e) => setNewTrip({ ...newTrip, description: e.target.value })}
              className="trip-textarea"
              required
            />
            <button type="submit" className="club-contact-btn trip-submit-btn">
              Publish Expedition
            </button>
          </form>
        </section>
      )}

      <div className="filter-wrapper">
        <label htmlFor="country-select">Filter by Country: </label>
        <select
          id="country-select"
          value={selectedCountry}
          onChange={(e) => setSelectedCountry(e.target.value)}
          className="country-dropdown-filter"
        >
          {countries.map((country, idx) => (
            <option key={idx} value={country}>{country}</option>
          ))}
        </select>
      </div>

      <div className="trips-directory-grid">
        {filteredTrips.map(trip => (
          <div key={trip.id} className="club-trip-card">
            <div className="card-badge-country">{trip.country}</div>
            <span className="organizer-tag">Hosted by: {trip.clubName}</span>
            <h3>{trip.tripTitle}</h3>

            <div className="trip-specs-row">
              <span>⏱️ {trip.duration}</span>
              <span>🎒 {trip.groupSize}</span>
            </div>

            <div className="landscape-highlight">
              <strong>Landscape Focus:</strong> {trip.landscape}
            </div>

            <p className="trip-summary">{trip.description}</p>

            <a href={`mailto:${trip.contactEmail}`} className="club-contact-btn">
              Inquire About Joining
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}
