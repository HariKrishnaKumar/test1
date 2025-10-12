import React, { useContext, useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { ShopContext } from '../context/ShopContext';
import { assets } from '../assets/assets';
import RelatedProducts from '../components/RelatedProducts';
import axios from 'axios';
import { toast } from 'react-toastify';

// --- NEW COMPONENT: Feedback Submission Form ---
const FeedbackForm = ({ productId, userId, backendUrl, token, loadFeedback }) => {
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!token) {
            toast.error('Please login to submit feedback.');
            return;
        }
        if (rating === 0) {
            toast.error('Please select a star rating.');
            return;
        }

        setIsSubmitting(true);
        try {
            const response = await axios.post(backendUrl + '/api/feedback/add', {
                userId,
                productId,
                rating,
                comment
            }, { headers: { token } });

            if (response.data.success) {
                toast.success(response.data.message);
                setRating(0);
                setComment('');
                loadFeedback(); // Reload feedback list
            } else {
                toast.error(response.data.message);
            }
        } catch (error) {
            console.log(error);
            toast.error('Failed to submit review.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className='mt-6 border p-4 rounded-lg bg-gray-50'>
            <h4 className='text-lg font-semibold mb-3'>Share Your Feedback</h4>
            
            <div className='flex items-center gap-1 mb-3'>
                {[1, 2, 3, 4, 5].map((star) => (
                    <img
                        key={star}
                        src={star <= rating ? assets.star_icon : assets.star_dull_icon}
                        alt="Star"
                        className='w-5 cursor-pointer'
                        onClick={() => setRating(star)}
                    />
                ))}
            </div>
            
            <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder='Write your comment here...'
                className='w-full p-2 border border-gray-300 rounded resize-none text-sm'
                rows="3"
            />
            
            <button
                type='submit'
                disabled={isSubmitting}
                className='bg-black text-white px-6 py-2 text-sm rounded mt-2 disabled:bg-gray-400'
            >
                {isSubmitting ? 'Submitting...' : 'Submit Review'}
            </button>
        </form>
    );
};

// --- NEW COMPONENT: Display Feedback ---
const FeedbackList = ({ feedback }) => (
    <div className='mt-4 flex flex-col gap-4 max-h-96 overflow-y-auto'>
        {feedback.length === 0 ? (
            <p className='text-gray-500'>No reviews yet. Be the first!</p>
        ) : (
            feedback.map((f, index) => (
                <div key={index} className='border-b pb-3'>
                    <div className='flex items-center justify-between'>
                        <p className='font-semibold'>{f.userId.name || 'Anonymous User'}</p>
                        <div className='flex items-center gap-1'>
                            {[1, 2, 3, 4, 5].map((star) => (
                                <img
                                    key={star}
                                    src={star <= f.rating ? assets.star_icon : assets.star_dull_icon}
                                    alt="Rating Star"
                                    className='w-3 h-3'
                                />
                            ))}
                        </div>
                    </div>
                    {f.comment && <p className='text-sm text-gray-700 mt-1'>{f.comment}</p>}
                    <p className='text-xs text-gray-400 mt-1'>{new Date(f.date).toLocaleDateString()}</p>
                </div>
            ))
        )}
    </div>
);


const Product = () => {

  const { productId } = useParams();
  const { products, currency, addToCart, toggleWishlist, isWishlisted, token, backendUrl } = useContext(ShopContext);
  const [productData, setProductData] = useState(false);
  const [image, setImage] = useState('')
  const [size,setSize] = useState('')
  const [activeTab, setActiveTab] = useState('description'); // For Description/Reviews
  const [ratingData, setRatingData] = useState({ averageRating: 0, feedback: [] });


  const fetchProductData = async () => {
    
    // Find base product data locally
    const baseProduct = products.find(product => product._id === productId);
    if (baseProduct) {
        // Fetch detailed product info (including ratings/feedback) from the backend
        try {
            const response = await axios.post(backendUrl + '/api/product/single', { productId: baseProduct._id });
            if (response.data.success) {
                setProductData(response.data.product);
                setRatingData({ 
                    averageRating: response.data.averageRating, 
                    feedback: response.data.feedback 
                });
            } else {
                setProductData(baseProduct);
            }
            setImage(baseProduct.image[0]);
        } catch (error) {
            console.error(error);
            setProductData(baseProduct); // Fallback to local data if API fails
        }
    }
  }

  const loadFeedback = async () => {
      try {
            const response = await axios.post(backendUrl + '/api/feedback/list', { productId });
            if (response.data.success) {
                // Recalculate average rating locally based on new feedback list
                const newFeedback = response.data.feedback;
                let newAverageRating = 0;
                if (newFeedback.length > 0) {
                    const totalRating = newFeedback.reduce((sum, f) => sum + f.rating, 0);
                    newAverageRating = (totalRating / newFeedback.length).toFixed(1);
                }

                setRatingData({ 
                    averageRating: Number(newAverageRating), 
                    feedback: newFeedback 
                });
            }
      } catch (error) {
          console.error("Error loading feedback:", error);
      }
  }

  useEffect(() => {
    fetchProductData();
  }, [productId, products]);

  // Extract userId from token (simple JWT decode, not robust but serves the purpose)
  const getUserId = () => {
      if (!token) return null;
      try {
          const payload = JSON.parse(atob(token.split('.')[1]));
          return payload.id;
      } catch (e) {
          return null;
      }
  };
  const userId = getUserId();
  const isItemWishlisted = productData ? isWishlisted(productData._id, size) : false;

  return productData ? (
    <div className='border-t-2 pt-10 transition-opacity ease-in duration-500 opacity-100'>
      {/*----------- Product Data-------------- */}
      <div className='flex gap-12 sm:gap-12 flex-col sm:flex-row'>

        {/*---------- Product Images------------- */}
        <div className='flex-1 flex flex-col-reverse gap-3 sm:flex-row'>
          <div className='flex sm:flex-col overflow-x-auto sm:overflow-y-scroll justify-between sm:justify-normal sm:w-[18.7%] w-full'>
              {
                productData.image.map((item,index)=>(
                  <img onClick={()=>setImage(item)} src={item} key={index} className='w-[24%] sm:w-full sm:mb-3 flex-shrink-0 cursor-pointer' alt="" />
                ))
              }
          </div>
          <div className='w-full sm:w-[80%]'>
              <img className='w-full h-auto' src={image} alt="" />
          </div>
        </div>

        {/* -------- Product Info ---------- */}
        <div className='flex-1'>
          <h1 className='font-medium text-2xl mt-2'>{productData.name}</h1>
          <div className=' flex items-center gap-1 mt-2'>
              {[1, 2, 3, 4, 5].map(star => (
                    <img key={star} src={star <= Math.round(ratingData.averageRating) ? assets.star_icon : assets.star_dull_icon} alt="star" className="w-4 h-4" />
                ))}
              <p className='pl-2 text-sm'>({ratingData.feedback.length} reviews)</p>
          </div>
          <p className='mt-5 text-3xl font-medium'>{currency}{productData.price}</p>
          <p className='mt-5 text-gray-500 md:w-4/5'>{productData.description}</p>
          <div className='flex flex-col gap-4 my-8'>
              <p>Select Size</p>
              <div className='flex gap-2'>
                {productData.sizes.map((item,index)=>(
                  <button onClick={()=>setSize(item)} className={`border py-2 px-4 bg-gray-100 ${item === size ? 'border-pink-500 bg-pink-100' : ''}`} key={index}>{item}</button>
                ))}
              </div>
          </div>
          <div className='flex gap-4'>
            <button onClick={()=>addToCart(productData._id,size)} className='bg-black text-white px-8 py-3 text-sm active:bg-gray-700'>ADD TO CART</button>
            <button 
                onClick={()=>toggleWishlist(productData._id, size)} 
                className={`flex items-center justify-center px-4 py-3 text-sm border rounded ${isItemWishlisted ? 'bg-pink-500 text-white border-pink-500' : 'border-gray-400 text-gray-700 hover:bg-gray-100'}`}
            >
                <img src={assets.wishlist_icon} alt="Wishlist" className='w-4 h-4 mr-2' style={{ filter: isItemWishlisted ? 'brightness(0) invert(1)' : 'none' }} />
                {isItemWishlisted ? 'WISHLISTED' : 'ADD TO WISHLIST'}
            </button>
          </div>

          <hr className='mt-8 sm:w-4/5' />
          <div className='text-sm text-gray-500 mt-5 flex flex-col gap-1'>
              <p>100% Original product.</p>
              <p>Cash on delivery is available on this product.</p>
              <p>Easy return and exchange policy within 7 days.</p>
          </div>
        </div>
      </div>

      {/* ---------- Description & Review Section (MODIFIED) ------------- */}
      <div className='mt-20'>
        <div className='flex'>
          <button 
            onClick={() => setActiveTab('description')} 
            className={`border px-5 py-3 text-sm ${activeTab === 'description' ? 'font-bold border-b-0' : 'text-gray-500'}`}
          >
            Description
          </button>
          <button 
            onClick={() => setActiveTab('reviews')} 
            className={`border px-5 py-3 text-sm ${activeTab === 'reviews' ? 'font-bold border-b-0' : 'text-gray-500'}`}
          >
            Reviews ({ratingData.feedback.length})
          </button>
        </div>
        <div className='border px-6 py-6'>
            {activeTab === 'description' && (
                <div className='flex flex-col gap-4 text-sm text-gray-500'>
                    <p>An e-commerce website is an online platform that facilitates the buying and selling of products or services over the internet. It serves as a virtual marketplace where businesses and individuals can showcase their products, interact with customers, and conduct transactions without the need for a physical presence. E-commerce websites have gained immense popularity due to their convenience, accessibility, and the global reach they offer.</p>
                    <p>E-commerce websites typically display products or services along with detailed descriptions, images, prices, and any available variations (e.g., sizes, colors). Each product usually has its own dedicated page with relevant information.</p>
                </div>
            )}
            
            {activeTab === 'reviews' && (
                <div>
                    <h4 className='text-xl font-bold mb-3'>Customer Reviews</h4>
                    <p className='text-lg font-bold'>Average Rating: {ratingData.averageRating} / 5</p>
                    
                    {userId && <FeedbackForm 
                        productId={productData._id} 
                        userId={userId} 
                        backendUrl={backendUrl} 
                        token={token}
                        loadFeedback={loadFeedback}
                    />}
                    
                    <FeedbackList feedback={ratingData.feedback} />
                </div>
            )}
        </div>
      </div>

      {/* --------- display related products ---------- */}

      <RelatedProducts category={productData.category} subCategory={productData.subCategory} />

    </div>
  ) : <div className=' opacity-0'></div>
}

export default Product
