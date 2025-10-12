    import React, { useContext, useEffect, useState } from 'react'
    import { ShopContext } from '../context/ShopContext'
    import Title from '../components/Title';
    import { assets } from '../assets/assets';
    import { Link } from 'react-router-dom';

    const Wishlist = () => {
        const { products, currency, wishlist, toggleWishlist } = useContext(ShopContext);
        const [wishlistProducts, setWishlistProducts] = useState([]);

        useEffect(() => {
            if (products.length > 0) {
                const tempData = [];
                for (const itemId in wishlist) {
                    for (const size in wishlist[itemId]) {
                        if (wishlist[itemId][size] === 1) {
                            const productInfo = products.find(product => product._id === itemId);
                            if (productInfo) {
                                tempData.push({
                                    ...productInfo,
                                    size: size
                                });
                            }
                        }
                    }
                }
                setWishlistProducts(tempData);
            }
        }, [wishlist, products]);

        const handleRemove = (item) => {
            toggleWishlist(item._id, item.size);
        };

        return (
            <div className='border-t pt-14 min-h-[80vh]'>
                <div className='text-2xl mb-8'>
                    <Title text1={'MY'} text2={'WISHLIST'} />
                </div>

                {wishlistProducts.length === 0 ? (
                    <p className='text-center text-gray-500 py-10'>Your wishlist is empty. Start adding items!</p>
                ) : (
                    <div className='flex flex-col gap-4'>
                        {wishlistProducts.map((item, index) => (
                            <div key={index} className='flex items-center justify-between p-4 border border-gray-200 rounded-lg shadow-sm'>
                                <div className='flex items-center gap-4'>
                                    <Link to={`/product/${item._id}`} onClick={() => scrollTo(0, 0)}>
                                        <img className='w-16 h-16 object-cover rounded' src={item.image[0]} alt={item.name} />
                                    </Link>
                                    <div>
                                        <Link to={`/product/${item._id}`} onClick={() => scrollTo(0, 0)} className='text-base font-medium hover:text-pink-500 transition-colors'>
                                            {item.name}
                                        </Link>
                                        <p className='text-sm text-gray-500'>Size: {item.size}</p>
                                        <p className='text-lg font-semibold'>{currency}{item.price}.00</p>
                                    </div>
                                </div>
                                <div className='flex items-center gap-4'>
                                    <button
                                        onClick={() => navigate(`/product/${item._id}`)}
                                        className='bg-black text-white text-xs px-4 py-2 rounded-full hover:bg-gray-700 transition-colors'
                                    >
                                        View Product
                                    </button>
                                    <img 
                                        onClick={() => handleRemove(item)} 
                                        className='w-5 h-5 cursor-pointer opacity-70 hover:opacity-100 transition-opacity' 
                                        src={assets.bin_icon} 
                                        alt="Remove" 
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        );
    };

    export default Wishlist;
