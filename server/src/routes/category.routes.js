import express from "express";
import {
  createCategory,
  deleteCategory,
  getCategories,
  getCategory,
  seedCategories,
  updateCategory,
} from "../controllers/category.controller.js";
import { protect } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";
import { validateCreateCategory, validateUpdateCategory } from "../validators/category.validator.js";

const router = express.Router();

router.get("/", getCategories);
router.post("/", protect, authorize("admin"), validateCreateCategory, createCategory);
router.post("/seed/default", protect, authorize("admin"), seedCategories);
router.get("/:slug", getCategory);
router.patch("/:id", protect, authorize("admin"), validateUpdateCategory, updateCategory);
router.delete("/:id", protect, authorize("admin"), deleteCategory);

export default router;
