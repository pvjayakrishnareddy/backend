const mongoose = require("mongoose");

const recipeSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Please add a recipe title"],
      trim: true,
    },
    category: {
      type: String,
      required: [true, "Please add a category"],
      trim: true,
    },
    area: {
      type: String,
      trim: true,
    },
    instructions: {
      type: String,
      required: [true, "Please add instructions"],
    },
    ingredients: [
      {
        name: { type: String, required: true },
        measure: { type: String },
      },
    ],
    image: {
      type: String,
      default: "",
    },
    mealDbId: {
      type: String,
      default: null,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "User",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Recipe", recipeSchema);
