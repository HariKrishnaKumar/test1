import { v2 as cloudinary } from "cloudinary"
import productModel from "../models/productModel.js"
import feedbackModel from "../models/feedbackModel.js";

// function for add product
// ... (rest of addProduct function remains the same)
const addProduct = async (req, res) => {
    try {

        const { name, description, price, category, subCategory, sizes, bestseller } = req.body

        const image1 = req.files.image1 && req.files.image1[0]
        const image2 = req.files.image2 && req.files.image2[0]
        const image3 = req.files.image3 && req.files.image3[0]
        const image4 = req.files.image4 && req.files.image4[0]

        const images = [image1, image2, image3, image4].filter((item) => item !== undefined)

        let imagesUrl = await Promise.all(
            images.map(async (item) => {
                let result = await cloudinary.uploader.upload(item.path, { resource_type: 'image' });
                return result.secure_url
            })
        )

        const productData = {
            name,
            description,
            category,
            price: Number(price),
            subCategory,
            bestseller: bestseller === "true" ? true : false,
            sizes: JSON.parse(sizes),
            image: imagesUrl,
            date: Date.now()
        }

        console.log(productData);

        const product = new productModel(productData);
        await product.save()

        res.json({ success: true, message: "Product Added" })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// function for list product
const listProducts = async (req, res) => {
    try {
        
        const products = await productModel.find({});
        res.json({success:true,products})

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// function for removing product
const removeProduct = async (req, res) => {
    try {
        
        await productModel.findByIdAndDelete(req.body.id)
        res.json({success:true,message:"Product Removed"})

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// function for single product info (MODIFIED: to include ratings)
const singleProduct = async (req, res) => {
    try {
        
        const { productId } = req.body
        const product = await productModel.findById(productId)

        // Fetch Feedback
        const feedback = await feedbackModel.find({ productId });
        
        // Calculate average rating
        let averageRating = 0;
        if (feedback.length > 0) {
            const totalRating = feedback.reduce((sum, f) => sum + f.rating, 0);
            averageRating = (totalRating / feedback.length).toFixed(1);
        }

        res.json({ success: true, product, averageRating: Number(averageRating), feedback })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// NEW: Recommendation logic based on recent purchases (category)
const recommendedProducts = async (req, res) => {
    try {
        const { userId } = req.body;
        
        // Find latest purchase category
        const latestOrder = await orderModel.findOne({ userId }).sort({ date: -1 });

        let recommendationCategory = "Men"; // Default to 'Men' if no orders found

        if (latestOrder && latestOrder.items.length > 0) {
            // Take the category of the first item in the latest order for simplicity
            recommendationCategory = latestOrder.items[0].category;
        }

        // Find products in that category, excluding bestsellers to suggest new items
        const recommended = await productModel.find({ 
            category: recommendationCategory,
            bestseller: false
        }).limit(5);

        res.json({ success: true, recommended });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
}

export { listProducts, addProduct, removeProduct, singleProduct, recommendedProducts }
