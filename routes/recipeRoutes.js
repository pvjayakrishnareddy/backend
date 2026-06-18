const express = require("express");
const router = express.Router();
const {
  getRecipes,
  getRecipeById,
  createRecipe,
  updateRecipe,
  deleteRecipe,
  searchMealDB,
  importFromMealDB,
  getMealDBCategories,
} = require("../controllers/recipeController");
const { protect } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

// All routes are protected
router.use(protect);

// TheMealDB routes (put before /:id to avoid conflicts)
router.get("/search/mealdb", searchMealDB);
router.get("/categories/mealdb", getMealDBCategories);
router.post("/import/:mealDbId", importFromMealDB);

// CRUD routes
router.route("/").get(getRecipes).post(upload.single("image"), createRecipe);

router
  .route("/:id")
  .get(getRecipeById)
  .put(upload.single("image"), updateRecipe)
  .delete(deleteRecipe);

module.exports = router;
