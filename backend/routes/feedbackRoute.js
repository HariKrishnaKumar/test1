import express from 'express'
import { addFeedback, getProductFeedback } from '../controllers/feedbackController.js'
import authUser from '../middleware/auth.js'

const feedbackRouter = express.Router()

feedbackRouter.post('/add', authUser, addFeedback)
feedbackRouter.post('/list', getProductFeedback) // Publicly accessible to show reviews

export default feedbackRouter
