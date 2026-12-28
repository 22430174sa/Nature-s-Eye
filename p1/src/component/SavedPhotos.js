import { useEffect, useState } from "react";
import PhotoCard from "./PhotoCard";
import api from "../api";
import '../Style/SavedPhotos.css';

function SavedPhotos() {
  const [savedList, setSavedList] = useState([]);

  useEffect(() => {
    const loadSaved = async () => {
      const savedIds = JSON.parse(localStorage.getItem("savedPhotos")) || [];
      if (savedIds.length === 0) {
        setSavedList([]);
        return;
      }

      try {
        const res = await api.get('/photos');
        const filtered = res.data.filter(photo => savedIds.includes(Number(photo.id)));
        setSavedList(filtered);
      } catch (err) {
        console.error("Failed to load saved photos:", err);
      }
    };

    loadSaved();
  }, []);

  return (
    <div className="saved-photos-page">
      <h2>Your Saved Collection</h2>

      {savedList.length === 0 ? (
        <p className="empty-message">You haven't saved any locations yet. 🤍</p>
      ) : (
        <div className="photos-grid">
          {savedList.map((photo) => (
            <PhotoCard key={photo.id} photo={photo} showPhotographer={true} />
          ))}
        </div>
      )}
    </div>
  );
}

export default SavedPhotos;
