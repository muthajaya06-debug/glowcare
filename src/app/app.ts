
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Auth } from './auth/auth';
import { Checkout } from './checkout/checkout';
import { MyOrders } from './my-orders/my-orders';
import { Admin } from './admin/admin';

declare var Razorpay: any;

// GLOWCARE INTERFACES

interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
  oldPrice: number;
  rating: number;
  image: string;
  images?: string[];
  tag: string;
  description: string;
  stock: number;
}

interface CartItem {
  product: Product;
  quantity: number;
}

interface User {
  name: string;
  email: string;
}

interface Review {
  id: number;
  productId: number;
  customerName: string;
  rating: number;
  comment: string;
  date: string;
}

interface Offer {
  id: number;
  title: string;
  subtitle: string;
  discount: string;
  buttonText: string;
  active: boolean;
}

interface SkinQuizAnswers {
  skinFeel: string;
  afterWash: string;
  mainConcern: string;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, Auth, Checkout, MyOrders, Admin],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {

  // SKIN TYPE FINDER
  showSkinQuiz = false;
  skinQuizStep = 1;

  skinQuizAnswers: SkinQuizAnswers = {
    skinFeel: '',
    afterWash: '',
    mainConcern: ''
  };

  skinTypeResult = '';
  skinCareSuggestion = '';
  showSkinRecommendations = false;
  recommendedProductIds: number[] = [];

  // GLOWCARE AI BEAUTY ASSISTANT
  showAI = false;
  aiQuestion = '';
  aiAnswer = '';

  askAI(): void {
  const question = this.aiQuestion.toLowerCase().trim();

  if (!question) {
    this.aiAnswer = 'Please enter your question.';
    return;
  }

  // Search all website products
  const matchedProducts = this.products.filter(product =>
    question.includes(product.name.toLowerCase()) ||
    product.name.toLowerCase().split(' ').some(word =>
      word.length > 3 && question.includes(word)
    )
  );

  // Specific product details
  if (matchedProducts.length > 0) {
    this.aiAnswer = matchedProducts.map(product =>
      `✨ ${product.name}\n\n` +
      `Category: ${product.category}\n` +
      `Price: ₹${product.price}\n` +
      `Original Price: ₹${product.oldPrice}\n` +
      `Rating: ${product.rating}/5 ⭐\n` +
      `Stock: ${product.stock}\n` +
      `Description: ${product.description}`
    ).join('\n\n------------------\n\n');

  } else if (question.includes('under 500') || question.includes('below 500')) {
    const results = this.products.filter(p => p.price < 500);

    this.aiAnswer = results.length
      ? results.map(p => `${p.name} - ₹${p.price}`).join('\n')
      : 'No products found under ₹500.';

  } else if (question.includes('moisturizer')) {
    const results = this.products.filter(p =>
      p.category.toLowerCase().includes('moisturizer')
    );

    this.aiAnswer = results.map(p =>
      `${p.name} - ₹${p.price}\n${p.description}`
    ).join('\n\n');

  } else if (question.includes('serum')) {
    const results = this.products.filter(p =>
      p.category.toLowerCase().includes('serum')
    );

    this.aiAnswer = results.map(p =>
      `${p.name} - ₹${p.price}\n${p.description}`
    ).join('\n\n');

  } else if (question.includes('out of stock')) {
    const results = this.products.filter(p => p.stock === 0);

    this.aiAnswer = results.length
      ? results.map(p => p.name).join('\n')
      : 'Currently all products have stock available.';

  } else {
    this.aiAnswer =
      'Welcome to GlowCare! You can ask me about any product available on our website, its price, rating, description, category and stock. 💗';
  }

  this.aiQuestion = '';
}
  closeAI(): void {
    this.showAI = false;
    this.aiQuestion = '';
    this.aiAnswer = '';
  }



  // USER DETAILS
  showAuth = false;
  currentUser = '';
  showProfile = false;
  userEmail = '';
  showCheckout = false;
  showMyOrders = false;
  showAdmin = false;

  selectedProduct: Product | null = null;
  selectedGalleryImage = '';
  detailQuantity = 1;

  wishlist: number[] = [];
  showWishlist = false;

  reviews: Review[] = [];
  reviewRating = 5;
  reviewComment = '';

  offers: Offer[] = [];

  // WEBSITE SETTINGS
  websiteName = 'GlowCare';
  contactEmail = 'support@glowcare.com';
  contactPhone = '';

  readonly adminEmail = 'admin@glowcare.com';

  get isAdmin(): boolean {
    return this.userEmail.toLowerCase() === this.adminEmail;
  }

  searchTerm = '';
  selectedCategory = 'All';
  selectedPrice = 'all';
  sortBy = 'default';
  isCartOpen = false;

  categories = [
    'All',
    'Face Wash',
    'Serum',
    'Moisturizer',
    'Sunscreen',
    'Toner',
    'Skincare',
    'Haircare',
    'Makeup',
    'Bodycare'
  ];

  // INITIALIZATION
  ngOnInit(): void {
    this.loadCurrentUser();
    this.loadAdminProducts();
    this.loadSavedStock();
    this.loadWishlist();
    this.loadReviews();
    this.loadOffers();
    this.loadWebsiteSettings();
  }

  // WEBSITE SETTINGS
  loadWebsiteSettings(): void {
    const savedSettings = localStorage.getItem('glowcare_settings');

    if (savedSettings) {
      const settings = JSON.parse(savedSettings);
      this.websiteName = settings.websiteName || 'GlowCare';
      this.contactEmail = settings.contactEmail || 'support@glowcare.com';
      this.contactPhone = settings.contactPhone || '';
    }
  }

  // USER FUNCTIONS
  loadCurrentUser(): void {
    const savedUser = localStorage.getItem('glowcare_current_user');

    if (savedUser) {
      const user: User = JSON.parse(savedUser);
      this.currentUser = user.name;
      this.userEmail = user.email;
    }
  }

  openAuth(): void {
    this.showAuth = true;
  }

  handleLogin(name: string): void {
    this.currentUser = name;
    this.showAuth = false;
    this.loadCurrentUser();
  }

  openProfile(): void {
    this.loadCurrentUser();
    this.showProfile = true;
  }

  closeProfile(): void {
    this.showProfile = false;
  }

  logout(): void {
    localStorage.removeItem('glowcare_current_user');
    this.currentUser = '';
    this.userEmail = '';
    this.showProfile = false;
    this.showMyOrders = false;
    this.showAdmin = false;
    this.showWishlist = false;
    this.showSkinQuiz = false;
  }

  // ADMIN FUNCTIONS
  openAdmin(): void {
    if (!this.currentUser || !this.isAdmin) {
      alert('Admin access only.');
      return;
    }

    this.showAdmin = true;
    this.showMyOrders = false;
    this.showCheckout = false;
    this.showProfile = false;
    this.showWishlist = false;
    this.showSkinQuiz = false;
    this.selectedProduct = null;
    this.selectedGalleryImage = '';
    this.isCartOpen = false;
  }

  closeAdmin(): void {
    this.showAdmin = false;
    this.loadAdminProducts();
    this.loadSavedStock();
    this.loadOffers();
    this.loadWebsiteSettings();
  }

  // MY ORDERS
  openMyOrders(): void {
    if (!this.currentUser) {
      alert('Please login to view your orders.');
      return;
    }

    this.showMyOrders = true;
    this.showAdmin = false;
    this.showCheckout = false;
    this.showProfile = false;
    this.showWishlist = false;
    this.showSkinQuiz = false;
    this.selectedProduct = null;
    this.selectedGalleryImage = '';
    this.isCartOpen = false;
  }

  closeMyOrders(): void {
    this.showMyOrders = false;
  }

  // CHECKOUT STOCK VALIDATION
  openCheckout(): void {
    if (this.cart.length === 0) {
      alert('Your cart is empty. Please add products first.');
      return;
    }

    this.loadAdminProducts();
    this.loadSavedStock();

    this.cart = this.cart.map(item => {
      const latestProduct = this.products.find(
        product => product.id === item.product.id
      );

      return latestProduct
        ? { product: latestProduct, quantity: item.quantity }
        : item;
    });

    for (const item of this.cart) {
      const latestProduct = this.products.find(
        product => product.id === item.product.id
      );

      if (!latestProduct) {
        alert(item.product.name + ' is no longer available. Please remove it from your cart.');
        return;
      }

      if (latestProduct.stock <= 0) {
        alert(item.product.name + ' is Out of Stock. Please remove it from your cart.');
        return;
      }

      if (item.quantity > latestProduct.stock) {
        alert(
          'Only ' + latestProduct.stock +
          ' items of ' + latestProduct.name +
          ' are available. Please update your cart quantity.'
        );
        return;
      }
    }

    localStorage.setItem(
      'glowcare_cart',
      JSON.stringify(
        this.cart.map(item => ({
          id: item.product.id,
          name: item.product.name,
          price: item.product.price,
          quantity: item.quantity
        }))
      )
    );

    this.isCartOpen = false;
    this.showMyOrders = false;
    this.showAdmin = false;
    this.showWishlist = false;
    this.showSkinQuiz = false;
    this.selectedProduct = null;
    this.selectedGalleryImage = '';
    this.showCheckout = true;
  }

  closeCheckout(): void {
    this.showCheckout = false;
  }

  // ORDER COMPLETED
  handleOrderCompleted(): void {
    this.cart.forEach(item => {
      const currentProduct = this.products.find(
        product => product.id === item.product.id
      );

      if (currentProduct) {
        currentProduct.stock = Math.max(
          0,
          currentProduct.stock - item.quantity
        );
      }
    });

    this.saveAdminProductStock();
    this.cart = [];
    this.showCheckout = true;
    this.isCartOpen = false;
  }

  // SAVE STOCK
  saveAdminProductStock(): void {
    const stockData = this.products.map(product => ({
      id: product.id,
      stock: product.stock
    }));

    localStorage.setItem('glowcare_stock', JSON.stringify(stockData));

    const savedProducts = JSON.parse(
      localStorage.getItem('glowcare_products') || '[]'
    );

    const updatedProducts = savedProducts.map((saved: any) => {
      const currentProduct = this.products.find(
        product => product.id === saved.id
      );

      return currentProduct
        ? { ...saved, stock: currentProduct.stock }
        : saved;
    });

    localStorage.setItem('glowcare_products', JSON.stringify(updatedProducts));
  }

  // LOAD SAVED STOCK
  loadSavedStock(): void {
    const savedStock = JSON.parse(
      localStorage.getItem('glowcare_stock') || '[]'
    );

    this.products.forEach(product => {
      const saved = savedStock.find(
        (item: any) => item.id === product.id
      );

      if (
        saved &&
        Number.isInteger(Number(saved.stock)) &&
        Number(saved.stock) >= 0
      ) {
        product.stock = Number(saved.stock);
      }
    });
  }

  // PRODUCTS
  products: Product[] = [
    {
      id: 1,
      name: 'Vitamin C Face Serum',
      category: 'Serum',
      price: 599,
      oldPrice: 799,
      rating: 4.8,
      image: 'https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?w=600',
      tag: 'BEST SELLER',
      description: 'A refreshing Vitamin C serum that helps brighten the appearance of skin, improve skin texture and give your face a healthy-looking glow.',
      stock: 10
    },
    {
      id: 2,
      name: 'Hydrating Face Cream',
      category: 'Moisturizer',
      price: 449,
      oldPrice: 599,
      rating: 4.7,
      image: 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=600',
      tag: 'POPULAR',
      description: 'A nourishing face cream that helps keep skin moisturized, soft and smooth throughout the day.',
      stock: 10
    },
    {
      id: 3,
      name: 'Gentle Face Cleanser',
      category: 'Face Wash',
      price: 349,
      oldPrice: 499,
      rating: 4.6,
      image: 'https://images.unsplash.com/photo-1556229010-6c3f2c9ca5f8?w=600',
      tag: 'NEW',
      description: 'A gentle daily cleanser that removes dirt, oil and impurities while leaving your skin feeling fresh and clean.',
      stock: 10
    },
    {
      id: 4,
      name: 'Daily Glow Sunscreen',
      category: 'Sunscreen',
      price: 499,
      oldPrice: 699,
      rating: 4.9,
      image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600',
      tag: 'TRENDING',
      description: 'A lightweight sunscreen for daily sun protection. Its smooth texture makes it suitable for everyday skincare routines.',
      stock: 10
    },
    {
      id: 5,
      name: 'Rose Water Toner',
      category: 'Toner',
      price: 299,
      oldPrice: 399,
      rating: 4.5,
      image: 'https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?w=600',
      tag: 'NEW',
      description: 'A refreshing rose water toner that helps refresh the skin and leaves it feeling soft and hydrated.',
      stock: 10
    },
    {
      id: 6,
      name: 'Night Repair Serum',
      category: 'Serum',
      price: 699,
      oldPrice: 899,
      rating: 4.9,
      image: 'https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?w=600',
      tag: 'BEST SELLER',
      description: 'A lightweight night serum designed to support your nighttime skincare routine and leave skin feeling smooth and nourished.',
      stock: 10
    },
    {
      id: 7,
      name: 'Daily Moisture Lotion',
      category: 'Moisturizer',
      price: 399,
      oldPrice: 549,
      rating: 4.6,
      image: 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=600',
      tag: 'POPULAR',
      description: 'A daily moisturizing lotion that helps soften dry skin and maintain a comfortable, hydrated feel.',
      stock: 10
    },
    {
      id: 8,
      name: 'Foaming Face Wash',
      category: 'Face Wash',
      price: 249,
      oldPrice: 349,
      rating: 4.5,
      image: 'https://images.unsplash.com/photo-1556229010-6c3f2c9ca5f8?w=600',
      tag: 'VALUE PICK',
      description: 'A foaming face wash that helps remove everyday impurities and leaves your skin feeling fresh.',
      stock: 10
    }
  ];

  loadAdminProducts(): void {
    const savedProducts = JSON.parse(
      localStorage.getItem('glowcare_products') || '[]'
    );

    const adminProducts: Product[] = savedProducts.map((product: any) => {
      const productImage = product.image || '';

      const productImages: string[] =
        Array.isArray(product.images) && product.images.length > 0
          ? product.images.filter((image: any) =>
              typeof image === 'string' && image.trim() !== ''
            )
          : productImage ? [productImage] : [];

      return {
        id: product.id,
        name: product.name,
        category: product.category,
        price: Number(product.price),
        oldPrice: Number(product.oldPrice || product.price),
        rating: 4.5,
        image: productImage || productImages[0] || '',
        images: productImages,
        tag: 'NEW',
        description: product.description || 'A quality GlowCare beauty product designed for your daily self-care routine.',
        stock:
          Number.isInteger(Number(product.stock)) &&
          Number(product.stock) >= 0
            ? Number(product.stock)
            : 10
      };
    });

    this.products = [
      ...this.products.filter(product =>
        !adminProducts.some(item => item.id === product.id)
      ),
      ...adminProducts
    ];
  }

  // OFFERS AND BANNERS
  loadOffers(): void {
    const savedOffers = localStorage.getItem('glowcare_offers');
    this.offers = savedOffers ? JSON.parse(savedOffers) : [];
  }

  saveOffers(): void {
    localStorage.setItem('glowcare_offers', JSON.stringify(this.offers));
  }

  get activeOffers(): Offer[] {
    return this.offers.filter(offer => offer.active);
  }

  // WISHLIST
  loadWishlist(): void {
    this.wishlist = JSON.parse(
      localStorage.getItem('glowcare_wishlist') || '[]'
    );
  }

  saveWishlist(): void {
    localStorage.setItem('glowcare_wishlist', JSON.stringify(this.wishlist));
  }

  isWishlisted(productId: number): boolean {
    return this.wishlist.includes(productId);
  }

  toggleWishlist(product: Product): void {
    if (this.isWishlisted(product.id)) {
      this.wishlist = this.wishlist.filter(id => id !== product.id);
    } else {
      this.wishlist.push(product.id);
    }

    this.saveWishlist();
  }

  get wishlistProducts(): Product[] {
    return this.products.filter(
      product => this.wishlist.includes(product.id)
    );
  }

  get wishlistCount(): number {
    return this.wishlist.length;
  }

  openWishlist(): void {
    this.showWishlist = true;
    this.showAdmin = false;
    this.showCheckout = false;
    this.showMyOrders = false;
    this.showProfile = false;
    this.showSkinQuiz = false;
    this.selectedProduct = null;
    this.selectedGalleryImage = '';
    this.isCartOpen = false;
  }

  closeWishlist(): void {
    this.showWishlist = false;
  }

  // PRODUCT REVIEWS & RATINGS
  loadReviews(): void {
    this.reviews = JSON.parse(
      localStorage.getItem('glowcare_reviews') || '[]'
    );
  }

  saveReviews(): void {
    localStorage.setItem('glowcare_reviews', JSON.stringify(this.reviews));
  }

  getProductReviews(productId: number): Review[] {
    return this.reviews.filter(review => review.productId === productId);
  }

  getProductAverageRating(product: Product): number {
    const productReviews = this.getProductReviews(product.id);

    if (productReviews.length === 0) {
      return product.rating;
    }

    const total = productReviews.reduce(
      (sum, review) => sum + review.rating, 0
    );

    return Number((total / productReviews.length).toFixed(1));
  }

  getReviewCount(productId: number): number {
    return this.getProductReviews(productId).length;
  }

  setReviewRating(rating: number): void {
    this.reviewRating = rating;
  }

  submitReview(): void {
    if (!this.currentUser) {
      alert('Please login to submit a review.');
      this.openAuth();
      return;
    }

    if (!this.selectedProduct) return;

    const comment = this.reviewComment.trim();

    if (!comment) {
      alert('Please write your review.');
      return;
    }

    const newReview: Review = {
      id: Date.now(),
      productId: this.selectedProduct.id,
      customerName: this.currentUser,
      rating: this.reviewRating,
      comment,
      date: new Date().toLocaleDateString()
    };

    this.reviews.unshift(newReview);
    this.saveReviews();
    this.reviewComment = '';
    this.reviewRating = 5;

    alert('Thank you! Your review has been submitted successfully.');
  }

  // SKIN TYPE QUIZ FUNCTIONS
  openSkinQuiz(): void {
    this.showSkinQuiz = true;
    this.skinQuizStep = 1;

    this.skinQuizAnswers = {
      skinFeel: '',
      afterWash: '',
      mainConcern: ''
    };

    this.skinTypeResult = '';
    this.skinCareSuggestion = '';
    this.showSkinRecommendations = false;
    this.recommendedProductIds = [];

    this.showAdmin = false;
    this.showCheckout = false;
    this.showMyOrders = false;
    this.showWishlist = false;
    this.showProfile = false;
    this.selectedProduct = null;
    this.selectedGalleryImage = '';
    this.isCartOpen = false;
  }

  closeSkinQuiz(): void {
    this.showSkinQuiz = false;
  }

  nextSkinQuizStep(): void {
    if (this.skinQuizStep === 1 && !this.skinQuizAnswers.skinFeel) {
      alert('Please select an option.');
      return;
    }

    if (this.skinQuizStep === 2 && !this.skinQuizAnswers.afterWash) {
      alert('Please select an option.');
      return;
    }

    if (this.skinQuizStep === 3 && !this.skinQuizAnswers.mainConcern) {
      alert('Please select an option.');
      return;
    }

    if (this.skinQuizStep < 3) {
      this.skinQuizStep++;
    } else {
      this.calculateSkinType();
    }
  }

  previousSkinQuizStep(): void {
    if (this.skinQuizStep > 1) {
      this.skinQuizStep--;
    }
  }

  calculateSkinType(): void {
    const feel = this.skinQuizAnswers.skinFeel;
    const afterWash = this.skinQuizAnswers.afterWash;

    if (feel === 'oily' || afterWash === 'oily') {
      this.skinTypeResult = 'Oily Skin';
      this.skinCareSuggestion =
        'Choose lightweight, non-comedogenic skincare products.';
    } else if (feel === 'dry' || afterWash === 'dry') {
      this.skinTypeResult = 'Dry Skin';
      this.skinCareSuggestion =
        'Look for gentle cleansers and moisturizing skincare products.';
    } else if (feel === 'both' || afterWash === 'both') {
      this.skinTypeResult = 'Combination Skin';
      this.skinCareSuggestion =
        'Choose balanced skincare products suitable for different areas of your face.';
    } else {
      this.skinTypeResult = 'Normal Skin';
      this.skinCareSuggestion =
        'Maintain your routine with gentle cleansing, moisturizing and sun protection.';
    }

    this.skinQuizStep = 4;
  }

  // SKIN TYPE PRODUCT RECOMMENDATIONS
  showRecommendedProducts(): void {
    switch (this.skinTypeResult) {
      case 'Oily Skin':
        this.recommendedProductIds = [1, 3, 4, 5, 8];
        break;
      case 'Dry Skin':
        this.recommendedProductIds = [2, 3, 6, 7, 4];
        break;
      case 'Combination Skin':
        this.recommendedProductIds = [1, 2, 3, 4, 5];
        break;
      case 'Normal Skin':
        this.recommendedProductIds = [1, 2, 3, 4, 5, 6];
        break;
      default:
        this.recommendedProductIds = [];
        this.showSkinRecommendations = false;
        alert('Please complete the skin quiz first.');
        return;
    }

    this.searchTerm = '';
    this.selectedCategory = 'All';
    this.selectedPrice = 'all';
    this.sortBy = 'default';

    this.showSkinQuiz = false;
    this.showSkinRecommendations = true;
    this.showAdmin = false;
    this.showCheckout = false;
    this.showMyOrders = false;
    this.showWishlist = false;
    this.showProfile = false;
    this.selectedProduct = null;
    this.selectedGalleryImage = '';
    this.isCartOpen = false;

    setTimeout(() => {
      document.getElementById('products')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }, 300);
  }

  // PRODUCT DETAILS + IMAGE GALLERY
  viewProduct(product: Product): void {
    this.selectedProduct = product;
    this.detailQuantity = product.stock > 0 ? 1 : 0;

    const galleryImages = this.getProductImages(product);
    this.selectedGalleryImage = galleryImages[0] || product.image;

    this.isCartOpen = false;
    this.showWishlist = false;
    this.reviewRating = 5;
    this.reviewComment = '';

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }

  // Return product images; use main image as fallback.
  getProductImages(product: Product): string[] {
    const images = Array.isArray(product.images)
      ? product.images.filter(image =>
          typeof image === 'string' && image.trim() !== ''
        )
      : [];

    if (images.length > 0) {
      return images;
    }

    return product.image ? [product.image] : [];
  }

  // Similar products from the same category.
 
get similarProducts(): Product[] {
  if (!this.selectedProduct) {
    return [];
  }

  const currentProduct = this.selectedProduct;

  const otherProducts = this.products.filter(
    product => product.id !== currentProduct.id
  );

  const sameCategory = otherProducts.filter(
    product =>
      product.category.toLowerCase() ===
      currentProduct.category.toLowerCase()
  );

  const remainingProducts = otherProducts.filter(
    product =>
      product.category.toLowerCase() !==
      currentProduct.category.toLowerCase()
  );

  return [...sameCategory, ...remainingProducts].slice(0, 4);
}


  // Change the main gallery image.
  selectGalleryImage(image: string): void {
    this.selectedGalleryImage = image;
  }

  closeProductDetails(): void {
    this.selectedProduct = null;
    this.selectedGalleryImage = '';
    this.detailQuantity = 1;
    this.reviewComment = '';
    this.reviewRating = 5;
  }

  changeDetailQuantity(change: number): void {
    if (!this.selectedProduct || this.selectedProduct.stock <= 0) {
      this.detailQuantity = 0;
      return;
    }

    const newQuantity = this.detailQuantity + change;

    if (newQuantity < 1) {
      this.detailQuantity = 1;
    } else if (newQuantity > this.selectedProduct.stock) {
      this.detailQuantity = this.selectedProduct.stock;
      alert('Only ' + this.selectedProduct.stock + ' items available.');
    } else {
      this.detailQuantity = newQuantity;
    }
  }

  addSelectedProductToCart(): void {
    if (!this.selectedProduct) return;

    if (this.selectedProduct.stock <= 0) {
      alert('Sorry! This product is out of stock.');
      return;
    }

    const existingItem = this.cart.find(
      item => item.product.id === this.selectedProduct!.id
    );

    const alreadyInCart = existingItem ? existingItem.quantity : 0;

    if (alreadyInCart + this.detailQuantity > this.selectedProduct.stock) {
      alert('Only ' + this.selectedProduct.stock + ' items are available.');
      return;
    }

    if (existingItem) {
      existingItem.quantity += this.detailQuantity;
    } else {
      this.cart.push({
        product: this.selectedProduct,
        quantity: this.detailQuantity
      });
    }

    this.selectedProduct = null;
    this.selectedGalleryImage = '';
    this.detailQuantity = 1;
    this.isCartOpen = true;
  }

  // SHOPPING CART
  cart: CartItem[] = [];

  get filteredProducts(): Product[] {
    let result = this.products.filter(product => {
      const matchesSkinType =
        !this.showSkinRecommendations ||
        this.recommendedProductIds.includes(product.id);

      const matchesSearch = product.name.toLowerCase().includes(
        this.searchTerm.toLowerCase()
      );

      const matchesCategory =
        this.selectedCategory === 'All' ||
        product.category === this.selectedCategory;

      let matchesPrice = true;

      if (this.selectedPrice === 'under300') {
        matchesPrice = product.price < 300;
      } else if (this.selectedPrice === '300to500') {
        matchesPrice = product.price >= 300 && product.price <= 500;
      } else if (this.selectedPrice === 'above500') {
        matchesPrice = product.price > 500;
      }

      return matchesSkinType &&
        matchesSearch &&
        matchesCategory &&
        matchesPrice;
    });

    if (this.sortBy === 'low') {
      result.sort((a, b) => a.price - b.price);
    } else if (this.sortBy === 'high') {
      result.sort((a, b) => b.price - a.price);
    } else if (this.sortBy === 'rating') {
      result.sort((a, b) => b.rating - a.rating);
    }

    return result;
  }

  get cartCount(): number {
    return this.cart.reduce(
      (total, item) => total + item.quantity, 0
    );
  }

  get cartTotal(): number {
    return this.cart.reduce(
      (total, item) => total + item.product.price * item.quantity, 0
    );
  }

  addToCart(product: Product): void {
    if (product.stock <= 0) {
      alert('Sorry! This product is out of stock.');
      return;
    }

    const existingItem = this.cart.find(
      item => item.product.id === product.id
    );

    if (existingItem) {
      if (existingItem.quantity >= product.stock) {
        alert('Only ' + product.stock + ' items are available.');
        return;
      }

      existingItem.quantity++;
    } else {
      this.cart.push({ product, quantity: 1 });
    }

    this.isCartOpen = true;
  }

  updateQuantity(productId: number, change: number): void {
    const item = this.cart.find(
      cartItem => cartItem.product.id === productId
    );

    if (!item) return;

    const newQuantity = item.quantity + change;

    if (newQuantity <= 0) {
      this.removeFromCart(productId);
      return;
    }

    if (newQuantity > item.product.stock) {
      alert('Only ' + item.product.stock + ' items are available.');
      return;
    }

    item.quantity = newQuantity;
  }

  removeFromCart(productId: number): void {
    this.cart = this.cart.filter(
      item => item.product.id !== productId
    );
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.selectedCategory = 'All';
    this.selectedPrice = 'all';
    this.sortBy = 'default';
    this.showSkinRecommendations = false;
    this.recommendedProductIds = [];
  }

  // RAZORPAY PAYMENT INTEGRATION
  async payWithRazorpay(): Promise<void> {
    try {
      const amount = this.cartTotal;

      if (!amount || amount <= 0) {
        alert('Your cart is empty!');
        return;
      }

      if (typeof Razorpay === 'undefined') {
        alert('Razorpay checkout script not loaded. Please refresh.');
        return;
      }

      const response = await fetch(
        'http://localhost:5000/api/payment/create-order',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ amount })
        }
      );

      if (!response.ok) {
        throw new Error('Unable to create payment order');
      }

      const order = await response.json();

      const options = {
        key: order.key,
        amount: order.amount,
        currency: order.currency,
        name: 'GlowCare',
        description: 'Beauty Products Purchase',
        order_id: order.id,

        theme: {
          color: '#8D5362'
        },

        handler: async (payment: any) => {
          try {
            const verifyResponse = await fetch(
              'http://localhost:5000/api/payment/verify',
              {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payment)
              }
            );

            const result = await verifyResponse.json();

            if (verifyResponse.ok && result.success) {
              alert(
                'Payment successful! Payment ID: ' + result.paymentId
              );

              // Existing order-save method ni ikkada connect cheyyali.
            } else {
              alert('Payment verification failed.');
            }
          } catch (error) {
            console.error(error);
            alert('Payment verification error.');
          }
        },

        modal: {
          ondismiss: () => {
            console.log('Payment window closed');
          }
        }
      };

      const razorpayWindow = new Razorpay(options);
      razorpayWindow.open();

    } catch (error) {
      console.error(error);
      alert('Payment could not be started. Please try again.');
    }
  }
}
