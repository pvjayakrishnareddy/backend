const Recipe = require("../models/Recipe");
const axios = require("axios");


const getRecipes = async (req, res) => {
  try {
    const recipes = await Recipe.find({ user: req.user._id }).sort({
      createdAt: -1,
    });
    res.json(recipes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


const getRecipeById = async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);

    if (!recipe) {
      return res.status(404).json({ message: "Recipe not found" });
    }

    
    if (recipe.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: "Not authorized" });
    }

    res.json(recipe);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


const createRecipe = async (req, res) => {
  try {
    const { title, category, area, instructions, ingredients } = req.body;

    
    let parsedIngredients = ingredients;
    if (typeof ingredients === "string") {
      parsedIngredients = JSON.parse(ingredients);
    }

    const recipe = await Recipe.create({
      title,
      category,
      area,
      instructions,
      ingredients: parsedIngredients,
      image: req.file ? `/uploads/${req.file.filename}` : "",
      user: req.user._id,
    });

    res.status(201).json(recipe);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


const updateRecipe = async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);

    if (!recipe) {
      return res.status(404).json({ message: "Recipe not found" });
    }

    
    if (recipe.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: "Not authorized" });
    }

    const { title, category, area, instructions, ingredients } = req.body;

    
    let parsedIngredients = ingredients;
    if (typeof ingredients === "string") {
      parsedIngredients = JSON.parse(ingredients);
    }

    recipe.title = title || recipe.title;
    recipe.category = category || recipe.category;
    recipe.area = area || recipe.area;
    recipe.instructions = instructions || recipe.instructions;
    recipe.ingredients = parsedIngredients || recipe.ingredients;

    if (req.file) {
      recipe.image = `/uploads/${req.file.filename}`;
    }

    const updatedRecipe = await recipe.save();
    res.json(updatedRecipe);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


const deleteRecipe = async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);

    if (!recipe) {
      return res.status(404).json({ message: "Recipe not found" });
    }

    
    if (recipe.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: "Not authorized" });
    }

    await Recipe.findByIdAndDelete(req.params.id);
    res.json({ message: "Recipe removed" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


const searchMealDB = async (req, res) => {
  try {
    const { q } = req.query;

    if (!q) {
      return res.status(400).json({ message: "Please provide a search query" });
    }

    const response = await axios.get(
      `https://www.themealdb.com/api/json/v1/1/search.php?s=${q}`
    );

    const meals = response.data.meals;

    if (!meals) {
      return res.json({ message: "No meals found", meals: [] });
    }

    
    const formattedMeals = meals.map((meal) => {
      const ingredients = [];
      for (let i = 1; i <= 20; i++) {
        const ingredient = meal[`strIngredient${i}`];
        const measure = meal[`strMeasure${i}`];
        if (ingredient && ingredient.trim() !== "") {
          ingredients.push({
            name: ingredient,
            measure: measure || "",
          });
        }
      }

      return {
        mealDbId: meal.idMeal,
        title: meal.strMeal,
        category: meal.strCategory,
        area: meal.strArea,
        instructions: meal.strInstructions,
        image: meal.strMealThumb,
        ingredients,
      };
    });

    res.json(formattedMeals);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


const importFromMealDB = async (req, res) => {
  try {
    const { mealDbId } = req.params;

    const response = await axios.get(
      `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${mealDbId}`
    );

    const meals = response.data.meals;

    if (!meals || meals.length === 0) {
      return res.status(404).json({ message: "Meal not found on TheMealDB" });
    }

    const meal = meals[0];

  
    const ingredients = [];
    for (let i = 1; i <= 20; i++) {
      const ingredient = meal[`strIngredient${i}`];
      const measure = meal[`strMeasure${i}`];
      if (ingredient && ingredient.trim() !== "") {
        ingredients.push({
          name: ingredient,
          measure: measure || "",
        });
      }
    }

    
    const recipe = await Recipe.create({
      title: meal.strMeal,
      category: meal.strCategory,
      area: meal.strArea,
      instructions: meal.strInstructions,
      ingredients,
      image: meal.strMealThumb,
      mealDbId: meal.idMeal,
      user: req.user._id,
    });

    res.status(201).json(recipe);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


const getMealDBCategories = async (req, res) => {
  try {
    const response = await axios.get(
      "https://www.themealdb.com/api/json/v1/1/categories.php"
    );
    res.json(response.data.categories);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getRecipes,
  getRecipeById,
  createRecipe,
  updateRecipe,
  deleteRecipe,
  searchMealDB,
  importFromMealDB,
  getMealDBCategories,
};
