
import { useEffect, useState } from "react";
import PhotoCard from "./PhotoCard";
import api from "../api";
import '../Style/SavedPhotos.css';

function SavedPhotos() {
  const [savedList, setSavedList] = useState([]);

  useEffect(() => {
    const loadSaved = async () => {
      try {
        const savedIds = JSON.parse(
          localStorage.getItem("savedPhotos") || "[]"
        );

        const res = await api.get('/photos');
        const photos = res.data;

        // Keep only IDs belonging to photos that still exist.
        const existingIds = new Set(
          photos.map(photo => String(photo.id))
        );

        const validIds = savedIds.filter(id =>
          existingIds.has(String(id))
        );

        // Remove deleted photo IDs from browser storage.
        if (JSON.stringify(savedIds) !== JSON.stringify(validIds)) {
          localStorage.setItem("savedPhotos", JSON.stringify(validIds));
          window.dispatchEvent(new Event("savedPhotosUpdated"));
        }

        const filtered = photos.filter(photo =>
          validIds.some(id => String(id) === String(photo.id))
        );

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
        <p className="empty-message">
          You haven't saved any locations yet. 🤍
        </p>
      ) : (
        <div className="photos-grid">
          {savedList.map(photo => (
            <PhotoCard
              key={photo.id}
              photo={photo}
              showPhotographer={true}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default SavedPhotos;
