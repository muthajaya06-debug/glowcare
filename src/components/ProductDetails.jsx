
import React, { useState } from "react";
import "./ProductDetails.css";

function ProductDetails() {

  const images = [
    "/images/cream1.jpg",
    "/images/cream2.jpg",
    "/images/cream3.jpg",
    "/images/cream4.jpg"
  ];

  const [selectedImage, setSelectedImage] = useState(images[0]);

  return (
    <div className="product-page">

      {/* LEFT IMAGE GALLERY */}
      <div className="product-gallery">

        <div className="thumbnail-list">
          {images.map((img, index) => (
            <img
              key={index}
              src={img}
              alt="Product thumbnail"
              className={
                selectedImage === img ? "active-thumb" : ""
              }
              onClick={() => setSelectedImage(img)}
            />
          ))}
        </div>

        <div className="main-product-image">
          <img src={selectedImage} alt="Product" />
        </div>

      </div>

      {/* RIGHT PRODUCT DETAILS */}
      <div className="product-information">

        <div className="product-card">

          <p className="brand-name">GLOWCARE</p>

          <h2>Hydrating Face Cream</h2>

          <p className="product-subtitle">
            Nourish your skin with daily hydration.
          </p>

          <h1>₹299</h1>

          <div className="rating">
            ★ 4.5 | 120 Ratings | 45 Reviews
          </div>

        </div>

        <div className="product-card">
          <h3>Select Size</h3>

          <div className="size-options">
            <button>30 GM</button>
            <button>50 GM</button>
            <button>100 GM</button>
          </div>
        </div>

        <div className="product-card">
          <h3>Product Highlights</h3>

          <p>Type: Face Cream</p>
          <p>Skin Type: All Skin Types</p>
          <p>Quantity: 50 GM</p>
          <p>Brand: GlowCare</p>
        </div>

        <div className="product-card">
          <h3>Product Description</h3>

          <p>
            A nourishing skincare cream designed
            for your daily skincare routine.
          </p>
        </div>

        <div className="product-card">
          <h3>Benefits</h3>

          <ul>
            <li>Helps moisturize skin</li>
            <li>Supports skin hydration</li>
            <li>Suitable for daily skincare</li>
          </ul>
        </div>

        <div className="product-card">
          <h3>How To Use</h3>

          <p>
            Apply a suitable amount to clean skin
            and gently massage.
          </p>
        </div>

        <div className="product-card">
          <h3>Customer Reviews</h3>
          <p>⭐ ⭐ ⭐ ⭐ ⭐</p>
          <p>Customer feedback will appear here.</p>
        </div>

        <button className="add-cart">
          ADD TO CART
        </button>

      </div>

    </div>
  );
}

export default ProductDetails;
