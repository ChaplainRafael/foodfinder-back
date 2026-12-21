const express = require("express");
const router = express.Router();
const Recipe = require("../models/recipes");
const { authMiddleware } = require("../middlewares/authMiddleware");
const {
  userActionLimiter,
  spoonacularLimiter,
} = require("../middlewares/rateLimiters");

router.get("/random", spoonacularLimiter, async (req, res) => {
  const apiKey = process.env.SPOONACULAR_API_KEY;

  if (!apiKey) {
    console.error("Spoonacular API key is not configured");
    return res.status(500).json({
      message: "Recipe search is not configured",
    });
  }

  try {
    const params = new URLSearchParams({
      apiKey,
      number: "9",
    });

    const response = await fetch(
      `https://api.spoonacular.com/recipes/random?${params}`,
      { signal: AbortSignal.timeout(10000) },
    );

    if (!response.ok) {
      console.error("Spoonacular random recipes failed:", response.status);
      return res.status(502).json({
        message: "Could not fetch random recipes",
      });
    }

    const data = await response.json();
    return res.json(data.recipes);
  } catch (error) {
    console.error("Random recipes request failed:", error.message);
    return res.status(502).json({
      message: "Could not fetch random recipes",
    });
  }
});

router.get("/search", spoonacularLimiter, async (req, res) => {
  const ingredients = req.query.ingredients?.trim();

  if (!ingredients) {
    return res.status(400).json({
      message: "Ingredients are required",
    });
  }

  if (ingredients.length > 200) {
    return res.status(400).json({
      message: "Ingredients must be 200 characters or fewer",
    });
  }

  const apiKey = process.env.SPOONACULAR_API_KEY;

  if (!apiKey) {
    console.error("Spoonacular API key is not configured");

    return res.status(500).json({
      message: "Recipe search is not configured",
    });
  }

  try {
    const params = new URLSearchParams({
      apiKey,
      ingredients,
      number: "24",
    });

    const response = await fetch(
      `https://api.spoonacular.com/recipes/findByIngredients?${params}`,
      { signal: AbortSignal.timeout(10000) },
    );

    if (!response.ok) {
      console.error("Spoonacular request failed with status:", response.status);

      return res.status(502).json({
        message: "Recipe search provider is unavailable",
      });
    }

    const recipes = await response.json();

    return res.json(recipes);
  } catch (error) {
    console.error("Recipe search request failed:", error.message);

    return res.status(502).json({
      message: "Could not fetch recipes",
    });
  }
});

router.get("/:id/information", spoonacularLimiter, async (req, res) => {
  const { id } = req.params;

  // Spoonacular recipe IDs are positive integers.
  if (!/^[1-9]\d*$/.test(id)) {
    return res.status(400).json({
      message: "Invalid recipe ID",
    });
  }

  const apiKey = process.env.SPOONACULAR_API_KEY;

  if (!apiKey) {
    console.error("Spoonacular API key is not configured");
    return res.status(500).json({
      message: "Recipe service is not configured",
    });
  }

  try {
    const params = new URLSearchParams({ apiKey });

    const response = await fetch(
      `https://api.spoonacular.com/recipes/${id}/information?${params}`,
      { signal: AbortSignal.timeout(10000) },
    );

    if (!response.ok) {
      console.error("Spoonacular recipe details failed:", response.status);
      return res.status(502).json({
        message: "Could not fetch recipe details",
      });
    }

    const recipe = await response.json();
    return res.json(recipe);
  } catch (error) {
    console.error("Recipe details request failed:", error.message);
    return res.status(502).json({
      message: "Could not fetch recipe details",
    });
  }
});

router.post("/", authMiddleware, userActionLimiter, async (req, res) => {
  try {
    const { title, image, ingredients, originalId } = req.body;
    const userId = req.user.userId;
    const exists = await Recipe.findOne({ userId, originalId });
    if (exists) {
      return res.status(400).json({ message: "Recipe already saved" });
    }
    const newRecipe = new Recipe({
      title,
      image,
      ingredients,
      userId,
      originalId,
    });

    const saved = await newRecipe.save();
    res.status(201).json(saved);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Recipe already saved",
      });
    }
    console.error("Error saving recipe:", error.message);

    return res.status(500).json({ message: "Error saving recipe" });
  }
});

router.get("/", authMiddleware, userActionLimiter, async (req, res) => {
  try {
    const recipes = await Recipe.find({ userId: req.user.userId });
    res.json(recipes);
  } catch (error) {
    res.status(500).json({ message: "couldn't get recipes due to", error });
  }
});

router.delete("/:id", authMiddleware, userActionLimiter, async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);

    if (!recipe) return res.status(404).json({ message: "not found" });
    if (recipe.userId.toString() !== req.user.userId) {
      return res.status(403).json({ message: "Unauthorized" });
    }
    await recipe.deleteOne();
    res.json({ message: "Recipe deleted!" });
  } catch (error) {
    console.error("Error deleting recipe:", error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
