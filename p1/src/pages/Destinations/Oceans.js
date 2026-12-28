import { useState, useEffect } from "react";
import api from "../../api";
import PhotoCard from "../../component/PhotoCard";

function Oceans() {
  const [oceans, setOceans] = useState([]);

  useEffect(() => {
    api.get('/photos?category=Oceans')
      .then(res => setOceans(res.data))
      .catch(err => console.error(err));
  }, []);

  return (
    <div>
      <h1>Oceans</h1>
      <div className="gallery">
        {oceans.map(photo => (
          <PhotoCard key={photo.id} photo={photo} showPhotographer={true} />
        ))}
      </div>
    </div>
  );
}

export default Oceans;
