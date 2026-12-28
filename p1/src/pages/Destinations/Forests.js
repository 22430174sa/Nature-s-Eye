import { useState, useEffect } from "react";
import api from "../../api";
import PhotoCard from "../../component/PhotoCard";

function Forests() {
  const [forests, setForests] = useState([]);

  useEffect(() => {
    api.get('/photos?category=Forests')
      .then(res => setForests(res.data))
      .catch(err => console.error(err));
  }, []);

  return (
    <div>
      <h1>Forests</h1>
      <div className="gallery">
        {forests.map(photo => (
          <PhotoCard key={photo.id} photo={photo} showPhotographer={true} />
        ))}
      </div>
    </div>
  );
}

export default Forests;
