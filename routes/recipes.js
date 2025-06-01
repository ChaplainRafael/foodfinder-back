const express = require('express');
const router= express.Router();
const Recipe = require("../models/recipes");
const authMiddleware = require('../middlewares/authMiddleware');

router.post("/",authMiddleware,async(req,res)=>{
    try {
        const {title,image,ingredients,originalId}= req.body;
        const userId=req.user.userId;
        const exists = await Recipe.findOne({ title,userId });
        if (exists) {
        return res.status(400).json({ message: 'Recipe already saved' });
        }
        const newRecipe = new Recipe({title,image,ingredients,userId,originalId});

        const saved= await newRecipe.save();
        res.status(201).json(saved);
    } catch (error) {
        console.error("Error saving recipe:", error.message);
        console.error(error.stack);  // Log the full error stack for more details
        res.status(500).json({ message: "Error saving recipe" });
    }
});

router.get("/",authMiddleware, async (req,res) => {
    try {
        const recipes= await Recipe.find({userId:req.user.userId});
        res.json(recipes);
    } catch (error) {
        res.status(500).json({message:"couldn't get recipes due to",error});
    }
});

router.delete("/:id",authMiddleware,async (req,res) => {
    try {
        const recipe= await Recipe.findById(req.params.id);

        if (!recipe) return res.status(404).json({message:"not found"});
        if (recipe.userId.toString()!== req.user.userId){
            return res.status(403).json({message:"Unauthorized"});
        };
        await recipe.deleteOne();
        res.json({message:"Recipe deleted!"})
    } catch (error) {
        console.error('Error deleting recipe:', error);
    res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;

