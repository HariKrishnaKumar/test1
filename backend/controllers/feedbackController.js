import feedbackModel from "../models/feedbackModel.js";
import mongoose from "mongoose";

// Add a new rating and comment
const addFeedback = async (req, res) => {
    try {
        const { userId, productId, rating, comment } = req.body;

        // Check if user has already submitted feedback for this product
        const existingFeedback = await feedbackModel.findOne({ 
            userId: mongoose.Types.ObjectId(userId), 
            productId: mongoose.Types.ObjectId(productId) 
        });

        if (existingFeedback) {
            return res.json({ success: false, message: "You have already reviewed this product." });
        }

        const newFeedback = new feedbackModel({
            userId: mongoose.Types.ObjectId(userId), 
            productId: mongoose.Types.ObjectId(productId), 
            rating: Number(rating),
            comment
        });

        await newFeedback.save();
        res.json({ success: true, message: "Review submitted successfully" });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
}

// Get all feedback for a specific product
const getProductFeedback = async (req, res) => {
    try {
        const { productId } = req.body;

        // Fetch feedback and populate user details (name)
        const feedbackList = await feedbackModel.find({ 
            productId: mongoose.Types.ObjectId(productId) 
        }).populate('userId', 'name'); 

        res.json({ success: true, feedback: feedbackList });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
}

export { addFeedback, getProductFeedback }
