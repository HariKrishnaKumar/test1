import userModel from "../models/userModel.js"

// Add product to user wishlist
const addToWishlist = async (req, res) => {
    try {
        
        const { userId, itemId, size } = req.body

        const userData = await userModel.findById(userId)
        let wishlistData = userData.wishlist;

        if (wishlistData[itemId]) {
            // Item exists, add size or increase count
            if (wishlistData[itemId][size]) {
                // For a wishlist, we mostly just care about existence, but let's stick to the size structure
                // We'll use a count of 1 to indicate presence, similar to cart initialization
                wishlistData[itemId][size] = 1 
            }
            else {
                wishlistData[itemId][size] = 1
            }
        } else {
            // Item does not exist, create new entry
            wishlistData[itemId] = {}
            wishlistData[itemId][size] = 1
        }

        await userModel.findByIdAndUpdate(userId, {wishlist: wishlistData})

        res.json({ success: true, message: "Added To Wishlist" })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// Remove product from user wishlist
const removeFromWishlist = async (req, res) => {
    try {
        
        const { userId, itemId, size } = req.body

        const userData = await userModel.findById(userId)
        let wishlistData = userData.wishlist;

        if (wishlistData[itemId] && wishlistData[itemId][size]) {
            delete wishlistData[itemId][size]
            // If all sizes for an item are removed, delete the item key
            if (Object.keys(wishlistData[itemId]).length === 0) {
                delete wishlistData[itemId]
            }
        }

        await userModel.findByIdAndUpdate(userId, {wishlist: wishlistData})

        res.json({ success: true, message: "Removed from Wishlist" })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}


// Get user wishlist data
const getWishlist = async (req, res) => {

    try {
        
        const { userId } = req.body
        
        const userData = await userModel.findById(userId)
        let wishlistData = userData.wishlist;

        res.json({ success: true, wishlistData })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }

}

export { addToWishlist, removeFromWishlist, getWishlist }
