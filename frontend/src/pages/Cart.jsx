import React, { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { ShopContext } from "../context/ShopContext";
import Title from "../components/Title";
import CartTotal from "../components/CartTotal";

const Cart = () => {
  const { all_product, cartItems, removeFromCart } = useContext(ShopContext);
  const navigate = useNavigate();

  return (
    <section className="py-20">
      <div className="container mx-auto">
        <Title title="Your Cart" />
        <div className="mt-10">
          {Object.keys(cartItems).length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="md:col-span-2">
                <div className="grid grid-cols-6 gap-4 font-semibold text-gray-600 p-4">
                  <p>Items</p>
                  <p>Title</p>
                  <p>Price</p>
                  <p>Quantity</p>
                  <p>Total</p>
                  <p>Remove</p>
                </div>
                <hr />
                {all_product.map((item) => {
                  if (cartItems[item._id] > 0) {
                    return (
                      <div
                        key={item._id}
                        className="grid grid-cols-6 gap-4 items-center p-4 border-b"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-16 h-16 object-cover"
                        />
                        <p>{item.name}</p>
                        <p>${item.price.toFixed(2)}</p>
                        <p>{cartItems[item._id]}</p>
                        <p>${(item.price * cartItems[item._id]).toFixed(2)}</p>
                        <button
                          onClick={() => removeFromCart(item._id)}
                          className="text-red-500 font-bold"
                        >
                          x
                        </button>
                      </div>
                    );
                  }
                  return null;
                })}
              </div>
              <div className="md:col-span-1">
                <CartTotal />
                <button
                  onClick={() => navigate("/order")}
                  className="bg-primary text-white py-3 px-6 rounded-lg mt-6 w-full"
                >
                  PROCEED TO CHECKOUT
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center">
              <p className="text-lg">Your cart is empty.</p>
              <button
                onClick={() => navigate("/")}
                className="bg-primary text-white py-3 px-6 rounded-lg mt-6"
              >
                Continue Shopping
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default Cart;