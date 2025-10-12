import orderModel from "../models/orderModel.js";
import userModel from "../models/userModel.js";
import nodemailer from 'nodemailer'; // ADDED

// global variables
const deliveryCharge = 10

// Configure nodemailer transporter
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS
    }
});

// Function to send order confirmation email
const sendOrderConfirmationEmail = async (userEmail, orderId, amount, items) => {
    const itemList = items.map(item => `${item.name} (x${item.quantity}, Size: ${item.size})`).join('<br>');
    const mailOptions = {
        from: process.env.MAIL_USER,
        to: userEmail,
        subject: `Order Confirmation #${orderId.substring(0, 8)}`,
        html: `
            <h2>Thank you for your order!</h2>
            <p>Your order (ID: <b>${orderId}</b>) has been successfully placed.</p>
            <p>Total Amount Paid: <b>$${amount.toFixed(2)}</b></p>
            <h3>Items Ordered:</h3>
            <p>${itemList}</p>
            <p>You can track your order status in the "My Orders" section of the website.</p>
            <p>The Forever Team</p>
        `
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log('Order confirmation email sent successfully.');
    } catch (error) {
        console.log('Failed to send order confirmation email:', error);
    }
};

// Placing orders using COD Method (MODIFIED to include email alert)
const placeOrder = async (req,res) => {
    
    try {
        
        const { userId, items, amount, address} = req.body;
        const userData = await userModel.findById(userId); // Get user data

        const orderData = {
            userId,
            items,
            address,
            amount,
            paymentMethod:"COD",
            payment:false,
            date: Date.now()
        }

        const newOrder = new orderModel(orderData)
        await newOrder.save()

        await userModel.findByIdAndUpdate(userId,{cartData:{}})

        // Send Email Alert
        if (userData && userData.email) {
            await sendOrderConfirmationEmail(userData.email, newOrder._id.toString(), amount, items);
        }

        res.json({success:true,message:"Order Placed"})


    } catch (error) {
        console.log(error)
        res.json({success:false,message:error.message})
    }

}

// Placing orders using Test Gateway Method (MODIFIED to include email alert)
const placeOrderTestGateway = async (req,res) => {
    try {
        
        const { userId, items, amount, address} = req.body
        const userData = await userModel.findById(userId); // Get user data

        const orderData = {
            userId,
            items,
            address,
            amount,
            paymentMethod:"Test Gateway",
            payment:true,
            date: Date.now()
        }

        const newOrder = new orderModel(orderData)
        await newOrder.save()

        await userModel.findByIdAndUpdate(userId,{cartData:{}})

        // Send Email Alert
        if (userData && userData.email) {
            await sendOrderConfirmationEmail(userData.email, newOrder._id.toString(), amount, items);
        }

        res.json({success:true,orderId:newOrder._id});

    } catch (error) {
        console.log(error)
        res.json({success:false,message:error.message})
    }
}


// All Orders data for Admin Panel
const allOrders = async (req,res) => {
    // ... (remains the same)
    try {
        
        const orders = await orderModel.find({})
        res.json({success:true,orders})

    } catch (error) {
        console.log(error)
        res.json({success:false,message:error.message})
    }
}

// User Order Data For Forntend
const userOrders = async (req,res) => {
    // ... (remains the same)
    try {
        
        const { userId } = req.body

        const orders = await orderModel.find({ userId })
        res.json({success:true,orders})

    } catch (error) {
        console.log(error)
        res.json({success:false,message:error.message})
    }
}

// update order status from Admin Panel
const updateStatus = async (req,res) => {
    // ... (remains the same)
    try {
        
        const { orderId, status } = req.body

        await orderModel.findByIdAndUpdate(orderId, { status })
        res.json({success:true,message:'Status Updated'})

    } catch (error) {
        console.log(error)
        res.json({success:false,message:error.message})
    }
}

export {placeOrder, placeOrderTestGateway, allOrders, userOrders, updateStatus}
