// server/routes/adminRoutes.js
import express from "express";
import { isAdmin } from "../middleware/adminMiddleware.js";
import { uploadImage } from "../middleware/uploadMiddleware.js";
import {
  getDashboardStats,
  getAllRestaurants,
  createRestaurant,
  updateRestaurant,
  deleteRestaurant,
  createDeal,
  updateDeal,
  deleteDeal,
  uploadMenu,
  uploadDealImage,
  getPendingRestaurants,
  approveRestaurant,
  rejectRestaurant,
  getPendingDeals,
  approveDeal,
  rejectDeal,
  getRestaurantAnalytics
} from "../controllers/adminController.js";

const router = express.Router();

// All admin routes require admin authentication
router.use(isAdmin);

// Dashboard
router.get("/dashboard", getDashboardStats);
router.get("/dashboard/:restaurantId", getRestaurantAnalytics);

// Restaurant management
router.get("/restaurants", getAllRestaurants);
router.post("/restaurants", createRestaurant);
router.put("/restaurants/:id", updateRestaurant);
router.delete("/restaurants/:id", deleteRestaurant);

// Deal management
router.post("/restaurants/:restaurantId/deals", createDeal);
router.put("/restaurants/:restaurantId/deals/:dealId", updateDeal);
router.delete("/restaurants/:restaurantId/deals/:dealId", deleteDeal);

// Menu upload
router.post("/restaurants/:restaurantId/menu", uploadMenu);

// Image upload for deals
router.post("/upload-image", uploadImage, uploadDealImage);

// Approval management
router.get("/pending/restaurants", getPendingRestaurants);
router.put("/restaurants/:id/approve", approveRestaurant);
router.put("/restaurants/:id/reject", rejectRestaurant);
router.get("/pending/deals", getPendingDeals);
router.put("/restaurants/:restaurantId/deals/:dealId/approve", approveDeal);
router.put("/restaurants/:restaurantId/deals/:dealId/reject", rejectDeal);

export default router;
