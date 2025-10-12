import mongoose from 'mongoose'

const feedbackSchema = new mongoose.Schema({
    userId: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'user', 
        required: true 
    },
    productId: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'product', 
        required: true 
    },
    rating: { 
        type: Number, 
        required: true, 
        min: 1, 
        max: 5 
    },
    comment: { 
        type: String, 
        default: '' 
    },
    date: { 
        type: Number, 
        default: Date.now 
    }
})

const feedbackModel = mongoose.models.feedback || mongoose.model('feedback', feedbackSchema);
export default feedbackModel;
