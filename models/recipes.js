const mongoose = require("mongoose");

const IngredientsSchema = new mongoose.Schema({
  name: { type: String, required: true },
  amount: { type: Number, required: true },
  unit: { type: String },
});

const RecipeSchema = new mongoose.Schema({
  title: String,
  image: String,
  ingredients: [IngredientsSchema],
  originalId: { type: Number, required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
});
RecipeSchema.index({ userId: 1, originalId: 1 }, { unique: true });
module.exports = mongoose.model("Recipe", RecipeSchema);
