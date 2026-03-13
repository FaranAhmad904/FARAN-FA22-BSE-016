import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "../styles/ProfilePage.css";

const ProfilePage = ({ onLogout, darkMode, onToggleTheme }) => {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchFavorites();
  }, []);

  const fetchFavorites = async () => {
    setLoading(true);
    try {
      console.log("Fetching favorites...");
      const res = await axios.get("http://localhost:7000/api/user/favorites", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      console.log("Favorites data received:", res.data);
      if (Array.isArray(res.data)) {
        setFavorites(res.data);
      } else {
        console.warn("Unexpected data format, expected array:", res.data);
        setFavorites([]);
      }
    } catch (err) {
      console.error("Error fetching favorites:", err.response?.data || err.message);
      alert("Failed to load favorites. Check console for details: " + (err.response?.data?.message || "Unknown error"));
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFavorite = async (dealId) => {
    try {
      await axios.delete(`http://localhost:7000/api/user/favorites/${dealId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      alert("✅ Removed from favorites!");
      fetchFavorites();
    } catch (err) {
      console.error("Error removing favorite:", err.response?.data || err.message);
      alert("❌ Failed to remove favorite. Check console for details.");
    }
  };

  // Group favorites by restaurant
  const favoritesByRestaurant = favorites.reduce((acc, deal) => {
    const restaurantName = deal.restaurantName || "Unknown Restaurant";
    if (!acc[restaurantName]) {
      acc[restaurantName] = [];
    }
    acc[restaurantName].push(deal);
    return acc;
  }, {});

  return (
    <div className={`profile-container ${darkMode ? 'dark-mode' : 'light-mode'}`}>
      {/* Header Section */}
      <header className="home-header">
        <div className="header-top">
          <h1>👤 My Profile</h1>
          <div className="header-buttons">
            <button 
              className="theme-toggle-btn"
              onClick={onToggleTheme}
            >
              {darkMode ? '☀️ Light Mode' : '🌙 Dark Mode'}
            </button>
            <button className="profile-btn" onClick={() => navigate("/home")}>
              🏠 Home
            </button>
            <button className="logout-btn" onClick={onLogout}>
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Profile Stats Section */}
      <div className="profile-stats">
        <div className="stat-card">
          <div className="stat-icon">❤️</div>
          <div className="stat-info">
            <h3>{favorites.length}</h3>
            <p>Favorite Deals</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🏪</div>
          <div className="stat-info">
            <h3>{Object.keys(favoritesByRestaurant).length}</h3>
            <p>Restaurants</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">💰</div>
          <div className="stat-info">
            <h3>Rs. {favorites.reduce((total, deal) => total + (deal.price || 0), 0)}</h3>
            <p>Total Saved</p>
          </div>
        </div>
      </div>

      {/* Favorites Section */}
      <main className="main-content">
        <div className="section-header">
          <h2>❤️ My Favorite Deals</h2>
          <p>All your saved deals in one place</p>
        </div>

        {loading ? (
          <div className="loading">
            <div className="spinner"></div>
            <p>Loading your favorite deals...</p>
          </div>
        ) : favorites.length > 0 ? (
          Object.entries(favoritesByRestaurant).map(([restaurantName, restaurantDeals]) => (
            <div key={restaurantName} className="restaurant-section">
              <div className="restaurant-header">
                <h3>🍽 {restaurantName}</h3>
                <span className="deal-count">{restaurantDeals.length} deals</span>
              </div>
              
              {/* Deals Grid */}
              <div className="deals-grid">
                {restaurantDeals.map((deal) => (
                  <div key={deal._id} className="deal-card">
                    <div className="deal-image-container">
                      <img
                        src={deal.image || "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80"}
                        alt={deal.title}
                        className="deal-image"
                      />
                      <div className="deal-badge">⭐ Favorite</div>
                      <button 
                        className="remove-favorite-btn"
                        onClick={() => handleRemoveFavorite(deal._id)}
                        title="Remove from favorites"
                      >
                        ❌
                      </button>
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
                          <span className="detail-label">📅 Valid Till:</span>
                          <span className="detail-value">{new Date(deal.validTill).toLocaleDateString()}</span>
                        </div>
                        <div className="detail-item">
                          <span className="detail-label">📍 Location:</span>
                          <span className="detail-value">{deal.city || "N/A"}</span>
                        </div>
                      </div>
                      
                      <div className="deal-actions">
                        <button 
                          className="view-restaurant-btn"
                          onClick={() => navigate("/home")}
                        >
                          🍽 View Restaurant
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        ) : (
          <div className="no-favorites">
            <div className="no-favorites-icon">❤️</div>
            <h3>No favorites yet</h3>
            <p>Start saving your favorite deals to see them here!</p>
            <button 
              className="explore-btn"
              onClick={() => navigate("/home")}
            >
              🍕 Explore Deals
            </button>
          </div>
        )}
      </main>
    </div>
  );
};

export default ProfilePage;

