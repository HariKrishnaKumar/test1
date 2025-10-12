import React, { useContext, useState } from "react";
import Title from "../components/Title";
import CartTotal from "../components/CartTotal";
import { ShopContext } from "../context/ShopContext";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

const PlaceOrder = () => {
  const { getTotalCartAmount, all_product, cartItems } =
    useContext(ShopContext);
  const [data, setData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    street: "",
    city: "",
    state: "",
    zipcode: "",
    country: "",
    phone: "",
  });
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const navigate = useNavigate();

  const onChangeHandler = (e) => {
    const { name, value } = e.target;
    setData((prevData) => ({ ...prevData, [name]: value }));
  };

  const placeOrder = async (e) => {
    e.preventDefault();
    let orderItems = [];
    all_product.map((item) => {
      if (cartItems[item._id] > 0) {
        let itemInfo = item;
        itemInfo["quantity"] = cartItems[item._id];
        orderItems.push(itemInfo);
      }
    });

    let orderData = {
      address: data,
      items: orderItems,
      amount: getTotalCartAmount() + 5,
      paymentMethod: paymentMethod,
    };

    try {
      if (paymentMethod === "COD") {
        let response = await axios.post(
          "http://localhost:4000/api/order/place",
          orderData,
          { headers: { token: localStorage.getItem("token") } }
        );
        if (response.data.success) {
          const { session_url } = response.data;
          window.location.replace(session_url);
        } else {
          toast.error("Something went wrong");
        }
      } else if (paymentMethod === "Stripe") {
        const response = await axios.post(
          "http://localhost:4000/api/order/place-stripe",
          orderData,
          { headers: { token: localStorage.getItem("token") } }
        );
        if (response.data.success) {
          const { session_url } = response.data;
          window.location.replace(session_url);
        } else {
          toast.error("Something went wrong with Stripe payment");
        }
      } else {
        toast.error("Please select a payment method");
      }
    } catch (error) {
      console.error("Order placement failed:", error);
      toast.error("Order placement failed. Please try again.");
    }
  };

  return (
    <section className="py-20">
      <div className="container mx-auto">
        <Title title="Place Your Order" />
        <form
          className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-10"
          onSubmit={placeOrder}
        >
          <div className="flex flex-col gap-4">
            <h2 className="text-2xl font-semibold">Delivery Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                name="firstName"
                onChange={onChangeHandler}
                value={data.firstName}
                placeholder="First Name"
                className="border border-gray-300 p-2 rounded"
                required
              />
              <input
                type="text"
                name="lastName"
                onChange={onChangeHandler}
                value={data.lastName}
                placeholder="Last Name"
                className="border border-gray-300 p-2 rounded"
                required
              />
            </div>
            <input
              type="email"
              name="email"
              onChange={onChangeHandler}
              value={data.email}
              placeholder="Email address"
              className="border border-gray-300 p-2 rounded"
              required
            />
            <input
              type="text"
              name="street"
              onChange={onChangeHandler}
              value={data.street}
              placeholder="Street"
              className="border border-gray-300 p-2 rounded"
              required
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                name="city"
                onChange={onChangeHandler}
                value={data.city}
                placeholder="City"
                className="border border-gray-300 p-2 rounded"
                required
              />
              <input
                type="text"
                name="state"
                onChange={onChangeHandler}
                value={data.state}
                placeholder="State"
                className="border border-gray-300 p-2 rounded"
                required
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                name="zipcode"
                onChange={onChangeHandler}
                value={data.zipcode}
                placeholder="Zip code"
                className="border border-gray-300 p-2 rounded"
                required
              />
              <input
                type="text"
                name="country"
                onChange={onChangeHandler}
                value={data.country}
                placeholder="Country"
                className="border border-gray-300 p-2 rounded"
                required
              />
            </div>
            <input
              type="text"
              name="phone"
              onChange={onChangeHandler}
              value={data.phone}
              placeholder="Phone"
              className="border border-gray-300 p-2 rounded"
              required
            />
          </div>
          <div>
            <CartTotal />
            <div className="mt-6">
              <h2 className="text-2xl font-semibold mb-4">Payment Method</h2>
              <div className="flex flex-col gap-4">
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="COD"
                    checked={paymentMethod === "COD"}
                    onChange={() => setPaymentMethod("COD")}
                  />
                  <span>Cash on Delivery (COD)</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="Stripe"
                    checked={paymentMethod === "Stripe"}
                    onChange={() => setPaymentMethod("Stripe")}
                  />
                  <span>Stripe</span>
                </label>
              </div>
              <button
                type="submit"
                className="bg-primary text-white py-3 px-6 rounded-lg mt-6 w-full"
              >
                PROCEED TO PAYMENT
              </button>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
};

export default PlaceOrder;