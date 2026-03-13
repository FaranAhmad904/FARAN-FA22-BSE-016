import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import "../styles/HomePage.css";

const RestaurantDetails = ({ onLogout, darkMode, onToggleTheme }) => {
  const { restaurantId } = useParams();
  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [nowTick, setNowTick] = useState(Date.now());
  const navigate = useNavigate();

  useEffect(() => {
    fetchRestaurant();
  }, [restaurantId]);

  useEffect(() => {
    const recordView = async () => {
      try {
        await axios.post(
          "http://localhost:7000/api/analytics/view",
          { restaurantId },
          { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
        );
      } catch (err) {}
    };
    if (restaurantId) recordView();
  }, [restaurantId]);
  
  useEffect(() => {
    const t = setInterval(() => setNowTick(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const fetchRestaurant = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:7000/api/restaurants");
      const foundRestaurant = res.data.find(r => r._id === restaurantId);
      if (foundRestaurant) {
        setRestaurant(foundRestaurant);
      } else {
        alert("Restaurant not found");
        navigate("/home");
      }
    } catch (err) {
      console.error("Error fetching restaurant:", err);
      alert("Failed to load restaurant details");
      navigate("/home");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className={`home-container ${darkMode ? "dark-mode" : "light-mode"}`}>
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading restaurant details...</p>
        </div>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className={`home-container ${darkMode ? "dark-mode" : "light-mode"}`}>
        <div className="no-deals">
          <h3>Restaurant not found</h3>
        </div>
      </div>
    );
  }

  const avgRating = restaurant.deals?.length > 0
    ? restaurant.deals.reduce((sum, deal) => {
        const dealRating = deal.reviews?.length > 0
          ? deal.reviews.reduce((a, r) => a + r.rating, 0) / deal.reviews.length
          : 0;
        return sum + dealRating;
      }, 0) / restaurant.deals.length
    : 0;

  const totalReviews = restaurant.deals?.reduce((sum, deal) => sum + (deal.reviews?.length || 0), 0) || 0;

  return (
    <div className={`home-container ${darkMode ? "dark-mode" : "light-mode"}`}>
      <header className="home-header">
        <div className="header-top">
          <h1>🍽 DineMate</h1>
          <div className="header-buttons">
            <button
              className="theme-toggle-btn"
              onClick={onToggleTheme}
            >
              {darkMode ? "☀️ Light Mode" : "🌙 Dark Mode"}
            </button>
            <button className="profile-btn" onClick={() => navigate("/profile")}>
              👤 Profile
            </button>
            <button className="logout-btn" onClick={onLogout}>
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="main-content" style={{ padding: "24px 32px", maxWidth: "1400px", margin: "0 auto" }}>
        {/* Restaurant Info */}
        <div className="restaurant-card" style={{ marginBottom: "32px" }}>
          <div className="restaurant-header">
            <div className="restaurant-title-row">
              <h3>{restaurant.name}</h3>
              {restaurant.featured && (
                <span className="restaurant-featured-badge">⭐ Featured Restaurant</span>
              )}
            </div>
            <div className="restaurant-info">
              <span className="location">📍 {restaurant.city}</span>
              <span className="cuisine">🍴 {restaurant.cuisine}</span>
              <span>⭐ {avgRating.toFixed(1)}/5 ({totalReviews} reviews)</span>
              {restaurant.latitude && restaurant.longitude && (
                <button 
                    className="see-location-btn"
                    onClick={() => {
                        window.open(`https://www.google.com/maps/search/?api=1&query=${restaurant.latitude},${restaurant.longitude}`, '_blank');
                    }}
                    style={{
                        marginLeft: '10px',
                        padding: '4px 10px',
                        fontSize: '0.8rem',
                        cursor: 'pointer',
                        backgroundColor: '#4285F4',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px'
                    }}
                >
                    🗺️ See Location
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Available Deals Section */}
        <div style={{ marginBottom: "24px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
            <h2 style={{ color: darkMode ? "#ffffff" : "#1a1a1a", fontFamily: "'Poppins', sans-serif", fontSize: "1.75rem", fontWeight: 700 }}>
              Available Deals
            </h2>
            <button
              onClick={() => navigate("/home")}
              style={{
                padding: "8px 16px",
                background: "#d70f64",
                color: "#ffffff",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
                fontWeight: 600
              }}
            >
              ← Back to Home
            </button>
          </div>

          {restaurant.deals && restaurant.deals.length > 0 ? (
            <div className="deal-row">
              {restaurant.deals.map((deal) => {
                const dealRating = deal.reviews?.length > 0
                  ? (deal.reviews.reduce((a, r) => a + r.rating, 0) / deal.reviews.length).toFixed(1)
                  : "No ratings";
                const remainingMs = deal.endTime ? new Date(deal.endTime).getTime() - nowTick : null;
                const remainingStr = remainingMs && remainingMs > 0
                  ? (() => {
                      const s = Math.floor(remainingMs / 1000);
                      const d = Math.floor(s / 86400);
                      const h = Math.floor((s % 86400) / 3600);
                      const m = Math.floor((s % 3600) / 60);
                      const sec = s % 60;
                      return d > 0 ? `${d}d ${h}h ${m}m` : `${h}h ${m}m ${sec}s`;
                    })()
                  : null;

                return (
                  <div
                    key={deal._id}
                    className="deal-card"
                    onClick={async () => {
                      try {
                        await axios.post(
                          "http://localhost:7000/api/analytics/click",
                          { restaurantId, dealId: deal._id },
                          { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
                        );
                      } catch (err) {}
                      navigate(`/restaurant/${restaurantId}/deal/${deal._id}`);
                    }}
                    style={{ cursor: "pointer" }}
                  >
                    <div className="deal-image-container">
                      <img
                        src={deal.image || "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80"}
                        alt={deal.title}
                        className="deal-image"
                      />
                      {deal.dealType ? (
                        <div className="deal-badge">{deal.dealType.charAt(0).toUpperCase() + deal.dealType.slice(1)}</div>
                      ) : deal.featured ? (
                        <div className="deal-badge featured-badge">Featured</div>
                      ) : (
                        <div className="deal-badge">Deal</div>
                      )}
                    </div>

                    <div className="deal-content">
                      <h4>{deal.title}</h4>
                      <p className="deal-description">{deal.description}</p>

                      <div className="deal-details">
                        <div className="detail-item">
                          <span className="detail-label">💰 Price:</span>
                          <span className="detail-value">Rs. {deal.price}</span>
                        </div>
                        <div className="detail-item">
                          <span className="detail-label">⭐ Rating:</span>
                          <span className="detail-value">{dealRating} ({deal.reviews?.length || 0} reviews)</span>
                        </div>
                        {deal.validTill && (
                          <div className="detail-item">
                            <span className="detail-label">📅 Valid Till:</span>
                            <span className="detail-value">{new Date(deal.validTill).toLocaleDateString()}</span>
                          </div>
                        )}
                        {remainingStr && (
                          <div className="detail-item">
                            <span className="detail-label">⏳ Ends In:</span>
                            <span className="detail-value">{remainingStr}</span>
                          </div>
                        )}
                      </div>

                      <button
                        className="favorite-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          (async () => {
                            try {
                              await axios.post(
                                "http://localhost:7000/api/analytics/click",
                                { restaurantId, dealId: deal._id },
                                { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
                              );
                            } catch (err) {}
                            navigate(`/restaurant/${restaurantId}/deal/${deal._id}`);
                          })();
                        }}
                      >
                        View Details →
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="no-deals-message">
              <p>No deals available at this restaurant yet.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default RestaurantDetails;

