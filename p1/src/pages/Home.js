import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import "../Style/Home.css";

const Home = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [content, setContent] = useState({});

  const serverRoot = api.defaults.baseURL
    ? api.defaults.baseURL.replace(/\/api\/?$/, '')
    : 'https://nature-s-eye-production.up.railway.app';

  const resolveImage = (dbUrl, defaultPath) => {
    const path = dbUrl || defaultPath;
    if (path.startsWith('http')) return path;
    return `${serverRoot}${path}`;
  };

  useEffect(() => {
    const fetchHomeContent = async () => {
      try {
        const res = await api.get('/admin');
        if (res.data?.content) {
          setContent(res.data.content);
        }
      } catch (err) {
        console.error("Failed to load home page content:", err);
      }
    };
    fetchHomeContent();
  }, []);

  const slidesData = [
    {
      image: resolveImage(content.home_slide_1?.image_url, '/uploads/AMJAD 1.jpg'),
      title: content.home_slide_1?.title || "United Arab Emirates",
      subtitle: content.home_slide_1?.subtitle || "Wadi Al Milh-Fujairah"
    },
    {
      image: resolveImage(content.home_slide_2?.image_url, '/uploads/AMJAD AYOUB 3.jpg'),
      title: content.home_slide_2?.title || "North Lebanon",
      subtitle: content.home_slide_2?.subtitle || "Mountain Road - Cedars region"
    },
    {
      image: resolveImage(content.home_slide_3?.image_url, '/uploads/AMJAD AYOUB 2.jpg'),
      title: content.home_slide_3?.title || "North Lebanon",
      subtitle: content.home_slide_3?.subtitle || "Baatara Gorge Waterfall - Tannourine"
    }
  ];

  const cardsData = [
    {
      image: resolveImage(content.home_card_1?.image_url, '/uploads/Card3 - Copy.jpg'),
      title: content.home_card_1?.title || "Northeastern Italy"
    },
    {
      image: resolveImage(content.home_card_2?.image_url, '/uploads/Card2.jpg'),
      title: content.home_card_2?.title || "Southern Africa"
    },
    {
      image: resolveImage(content.home_card_3?.image_url, '/uploads/Card1.jpg'),
      title: content.home_card_3?.title || "Thailand"
    }
  ];

  const totalSlides = slidesData.length;

  const handlePrev = () => {
    setCurrentSlide((prev) => (prev === 0 ? totalSlides - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentSlide((prev) => (prev === totalSlides - 1 ? 0 : prev + 1));
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev === totalSlides - 1 ? 0 : prev + 1));
    }, 4000);
    return () => clearInterval(timer);
  }, [totalSlides]);

  return (
    <div className="photo-gallery-container">
      <div className="center-text">
        <h2>
          {content.home_hero?.title || "On Fire! Meet the Photographer Behind the Month's Viral Photos"}
        </h2>
        <p className="subtitle">
          {content.home_hero?.subtitle ||
            "The lens that stole the spotlight: Lebanese photographer Amjad Ayoub tops the most engaged list with an incomparable artistic vision."}
        </p>
      </div>

      <div className="slide">
        <div className="dots-container">
          {slidesData.map((_, idx) => (
            <button
              key={idx}
              className={`dot ${currentSlide === idx ? 'active' : ''}`}
              onClick={() => setCurrentSlide(idx)}
            />
          ))}
        </div>

        {slidesData.map((slide, idx) => (
          <div key={idx} className={`slide-item ${currentSlide === idx ? 'active' : ''}`}>
            <img src={slide.image} alt={slide.subtitle} />
            <div className="slide-caption">
              <h3>{slide.title}</h3>
              <p>{slide.subtitle}</p>
            </div>
          </div>
        ))}

        <button className="nav-btn prev-btn" onClick={handlePrev}>&#10094;</button>
        <button className="nav-btn next-btn" onClick={handleNext}>&#10095;</button>
      </div>

      <div>
        <h2 className="center-text">
          {content.home_world_heading?.title || "Different places around the world through the lenses of our photographers!"}
        </h2>

        <div className="grid-container">
          {cardsData.map((card, idx) => (
            <div className="card" key={idx}>
              <img src={card.image} alt={card.title} />
              <div className="card-overlay">
                <h4>{card.title}</h4>
              </div>
            </div>
          ))}
        </div>

        <div className="footer-box">
          <li>
            <Link to="/gallery" className="btn-outline-green">View More Photos</Link>
          </li>
        </div>
      </div>
    </div>
  );
};

export default Home;
