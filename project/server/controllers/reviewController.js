import Restaurant from "../models/Restaurant.js";
import User from "../models/User.js";

// Get reviews for a deal with user information
export const getDealReviews = async (req, res) => {
  try {
    const { restaurantId, dealId } = req.params;

    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) {
      return res.status(404).json({ message: "Restaurant not found" });
    }

    const deal = restaurant.deals.id(dealId);
    if (!deal) {
      return res.status(404).json({ message: "Deal not found" });
    }

    // Populate user information for each review
    const reviewsWithUsers = await Promise.all(
      deal.reviews.map(async (review) => {
        const user = await User.findById(review.userId).select("name email");
        return {
          _id: review._id,
          userId: review.userId,
          userName: user ? user.name : "Anonymous",
          userEmail: user ? user.email : "",
          rating: review.rating,
          comment: review.comment,
          createdAt: review.createdAt,
        };
      })
    );

    // Sort by most recent first
    reviewsWithUsers.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.json({
      success: true,
      reviews: reviewsWithUsers,
      averageRating:
        reviewsWithUsers.length > 0
          ? (
              reviewsWithUsers.reduce((sum, r) => sum + r.rating, 0) /
              reviewsWithUsers.length
            ).toFixed(1)
          : 0,
      totalReviews: reviewsWithUsers.length,
    });
  } catch (err) {
    console.error("Error fetching reviews:", err);
    res.status(500).json({ message: "Error fetching reviews: " + err.message });
  }
};

export const addReview = async (req, res) => {
  try {
    const { restaurantId, dealId, rating, comment } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      const error = new Error("Rating must be between 1 and 5");
      error.statusCode = 400;
      throw error;
    }

    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) {
      const error = new Error("Restaurant not found");
      error.statusCode = 404;
      throw error;
    }

    const deal = restaurant.deals.id(dealId);
    if (!deal) {
      const error = new Error("Deal not found");
      error.statusCode = 404;
      throw error;
    }

    deal.reviews.push({ userId: req.user.id, rating, comment });
    await restaurant.save();

    res.json({ success: true, message: "Review added successfully" });
  } catch (err) {
    throw err;
  }
};

export const updateReview = async (req, res) => {
  try {
    const { id } = req.params; // Review ID from the URL
    const { rating, comment } = req.body; // Updated fields

    if (!rating && !comment) {
      const error = new Error("At least one field (rating or comment) is required for update");
      error.statusCode = 400;
      throw error;
    }

    if (rating && (rating < 1 || rating > 5)) {
      const error = new Error("Rating must be between 1 and 5");
      error.statusCode = 400;
      throw error;
    }

    // Find the restaurant and deal containing the review
    const restaurant = await Restaurant.findOne({ "deals.reviews._id": id });
    if (!restaurant) {
      const error = new Error("Review not found");
      error.statusCode = 404;
      throw error;
    }

    // Find the deal and review to update
    const deal = restaurant.deals.find(d => d.reviews.some(r => r._id.toString() === id));
    if (!deal) {
      const error = new Error("Deal not found");
      error.statusCode = 404;
      throw error;
    }

    const review = deal.reviews.id(id);
    if (!review) {
      const error = new Error("Review not found");
      error.statusCode = 404;
      throw error;
    }

    // Update only the provided fields
    if (rating) review.rating = rating;
    if (comment) review.comment = comment;
    review.updatedAt = new Date(); // Optional: Track update time

    await restaurant.save();

    res.json({ success: true, message: "Review updated successfully" });
  } catch (err) {
    throw err;
  }
};