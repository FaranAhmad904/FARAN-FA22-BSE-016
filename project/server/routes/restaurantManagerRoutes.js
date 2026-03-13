// server/routes/restaurantManagerRoutes.js
import express from "express";
import { authenticateToken, isManager } from "../middleware/authMiddleware.js";
import { uploadImage } from "../middleware/uploadMiddleware.js";
import {
  registerRestaurant,
  getMyRestaurant,
  updateMyRestaurant,
  addDeal,
  getMyDeals,
  updateDeal,
  deleteDeal,
  uploadDealImage,
  getManagerAnalytics
} from "../controllers/restaurantManagerController.js";

const router = express.Router();

router.use(authenticateToken, isManager);

// Analytics
router.get("/analytics", getManagerAnalytics);

// Restaurant management
router.post("/restaurant/register", registerRestaurant);
router.get("/restaurant", getMyRestaurant);
router.put("/restaurant", updateMyRestaurant);

// Deal management
router.post("/deals", addDeal);
router.get("/deals", getMyDeals);
router.put("/deals/:dealId", updateDeal);
router.delete("/deals/:dealId", deleteDeal);

// Image upload
router.post("/upload-image", uploadImage, uploadDealImage);

export default router;

