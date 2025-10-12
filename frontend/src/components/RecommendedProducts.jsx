import React, { useContext } from "react";
import { ShopContext } from "../context/ShopContext";
import Title from "./Title";
import ProductItem from "./ProductItem";

const RecommendedProducts = ()_=> {
  const { all_product } = useContext(ShopContext);

  // You can implement your own logic here to determine recommended products.
  // For now, I'm just taking the first 8 products from the list.
  const recommendedProducts = all_product.slice(0, 8);

  return (
    <section className="py-20">
      <div className="container mx-auto">
        <Title title="Recommended Products" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mt-10">
          {recommendedProducts.map((item) => (
            <ProductItem
              key={item._id}
              id={item._id}
              name={item.name}
              image={item.image}
              price={item.price}
              />
          ))}
        </div>
      </div>
    </section>
  );
};


export default RecommendedProducts;