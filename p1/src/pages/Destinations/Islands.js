import { useState, useEffect } from "react";
import api from "../../api";
import PhotoCard from "../../component/PhotoCard";

function Islands() {
  const [islands, setIslands] = useState([]);

  useEffect(() => {
    api.get('/photos?category=Islands')
      .then(res => setIslands(res.data))
      .catch(err => console.error(err));
  }, []);

  return (
    <div>
      <h1>Islands</h1>
      <div className="gallery">
        {islands.map(photo => (
          <PhotoCard key={photo.id} photo={photo} showPhotographer={true} />
        ))}
      </div>
    </div>
  );
}

export default Islands;
