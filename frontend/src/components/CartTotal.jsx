import React, { useContext } from "react";
import { ShopContext } from "../context/ShopContext";

const CartTotal = () => {
  const { getTotalCartAmount } = useContext(ShopContext);
  const totalAmount = getTotalCartAmount();
  const deliveryFee = totalAmount > 0 ? 5 : 0;

  return (
    <div className="cart-total p-6 bg-gray-100 rounded-lg">
      <h2 className="text-2xl font-semibold mb-4">Cart Totals</h2>
      <div className="flex justify-between mb-2">
        <p>Subtotal</p>
        <p>${totalAmount.toFixed(2)}</p>
      </div>
      <hr />
      <div className="flex justify-between my-2">
        <p>Delivery Fee</p>
        <p>${deliveryFee.toFixed(2)}</p>
      </div>
      <hr />
      <div className="flex justify-between mt-2 font-bold text-lg">
        <p>Total</p>
        <p>${(totalAmount + deliveryFee).toFixed(2)}</p>
      </div>
    </div>
  );
};

export default CartTotal;