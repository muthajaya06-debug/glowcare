
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EmailService } from '../services/email';

interface OrderProduct {
  id: number;
  name: string;
  price: number;
  quantity: number;
}

interface Coupon {
  code: string;
  discount: number;
  active: boolean;
}

interface CheckoutStockProduct {
  id: number;
  name: string;
  stock: number;
}

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './checkout.html',
  styleUrl: './checkout.css'
})
export class Checkout {

  @Input() products: CheckoutStockProduct[] = [];

  @Output() orderCompleted = new EventEmitter<void>();

  customerName = '';
  email = '';
  phone = '';
  address = '';
  city = '';
  state = '';
  pincode = '';

  paymentMethod = 'COD';
  isProcessingPayment = false;

  orderProducts: OrderProduct[] = [];
  totalAmount = 0;

  couponCode = '';
  appliedCoupon: Coupon | null = null;
  discountAmount = 0;
  couponMessage = '';

  coupons: Coupon[] = [];

  orderPlaced = false;
  orderId = '';
  message = '';

  constructor(private emailService: EmailService) {

    const savedUser = localStorage.getItem('glowcare_current_user');

    if (savedUser) {
      const user = JSON.parse(savedUser);
      this.customerName = user.name || '';
      this.email = user.email || '';
    }

    this.loadCoupons();

    const savedCart = localStorage.getItem('glowcare_cart');

    if (savedCart) {
      this.orderProducts = JSON.parse(savedCart);
      this.calculateTotal();
    }
  }

  // LOAD COUPONS
  loadCoupons(): void {

    const savedCoupons = localStorage.getItem('glowcare_coupons');

    if (savedCoupons) {
      this.coupons = JSON.parse(savedCoupons);
    } else {

      this.coupons = [
        { code: 'GLOW10', discount: 10, active: true },
        { code: 'GLOW20', discount: 20, active: true }
      ];

      localStorage.setItem(
        'glowcare_coupons',
        JSON.stringify(this.coupons)
      );
    }
  }

  // CALCULATE TOTAL
  calculateTotal(): void {

    this.totalAmount = this.orderProducts.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );
  }

  // APPLY COUPON
  applyCoupon(): void {

    this.couponMessage = '';

    if (this.appliedCoupon) {
      this.couponMessage = 'A coupon is already applied. Remove it first.';
      return;
    }

    const enteredCode = this.couponCode.trim().toUpperCase();

    if (!enteredCode) {
      this.couponMessage = 'Please enter a coupon code.';
      return;
    }

    this.loadCoupons();

    const coupon = this.coupons.find(
      item => item.code === enteredCode && item.active
    );

    if (!coupon) {
      this.couponMessage = 'Invalid or inactive coupon code.';
      return;
    }

    this.appliedCoupon = coupon;

    this.discountAmount = Math.round(
      this.totalAmount * coupon.discount / 100
    );

    this.couponCode = enteredCode;

    this.couponMessage =
      `${coupon.discount}% discount applied successfully!`;
  }

  // REMOVE COUPON
  removeCoupon(): void {

    this.appliedCoupon = null;
    this.discountAmount = 0;
    this.couponCode = '';

    this.couponMessage = 'Coupon removed successfully.';
  }

  // FINAL AMOUNT
  get finalAmount(): number {

    return Math.max(0, this.totalAmount - this.discountAmount);
  }

  // CHECK STOCK
  validateStock(): boolean {

    const savedStock = JSON.parse(
      localStorage.getItem('glowcare_stock') || '[]'
    );

    const savedAdminProducts = JSON.parse(
      localStorage.getItem('glowcare_products') || '[]'
    );

    for (const item of this.orderProducts) {

      const availableProduct = this.products.find(
        product => product.id === item.id
      );

      const adminProduct = savedAdminProducts.find(
        (product: any) => product.id === item.id
      );

      const stockProduct = savedStock.find(
        (product: any) => product.id === item.id
      );

      let availableStock = availableProduct?.stock ?? 0;

      if (adminProduct && adminProduct.stock !== undefined) {
        availableStock = Number(adminProduct.stock);
      } else if (stockProduct && stockProduct.stock !== undefined) {
        availableStock = Number(stockProduct.stock);
      }

      if (!Number.isFinite(availableStock) || availableStock < 0) {
        this.message = 'Unable to verify stock for ' + item.name + '.';
        return false;
      }

      if (availableStock === 0) {
        this.message = item.name + ' is Out of Stock.';
        return false;
      }

      if (item.quantity > availableStock) {
        this.message =
          'Only ' + availableStock + ' items of ' +
          item.name + ' are available.';
        return false;
      }
    }

    return true;
  }

  // SEND ORDER CONFIRMATION EMAIL IN BACKGROUND
  sendOrderEmail(): void {

    const savedSettings = localStorage.getItem('glowcare_settings');

    let websiteName = 'GlowCare';

    if (savedSettings) {
      const settings = JSON.parse(savedSettings);
      websiteName = settings.websiteName || 'GlowCare';
    }

    const productsList = this.orderProducts.map(item =>
      `${item.name} - Quantity: ${item.quantity} - Price: ₹${item.price}`
    ).join('\n');

    const deliveryAddress =
      `${this.address}, ${this.city}, ${this.state} - ${this.pincode}`;

    this.emailService.sendOrderConfirmation({

      to_email: this.email,
      customer_name: this.customerName,
      website_name: websiteName,
      order_id: this.orderId,
      products: productsList,
      total_amount: this.finalAmount,
      delivery_address: deliveryAddress

    })
    .then(() => {

      console.log('Order confirmation email sent successfully.');

    })
    .catch((error) => {

      console.error('Email sending failed:', error);

    });
  }

  // PLACE ORDER
  placeOrder(): void {

    this.message = '';

    if (
      !this.customerName.trim() ||
      !this.email.trim() ||
      !this.phone.trim() ||
      !this.address.trim() ||
      !this.city.trim() ||
      !this.state.trim() ||
      !this.pincode.trim()
    ) {

      this.message = 'Please fill all delivery details.';
      return;
    }

    if (!/^[6-9]\d{9}$/.test(this.phone)) {

      this.message = 'Please enter a valid 10-digit mobile number.';
      return;
    }

    if (!/^\d{6}$/.test(this.pincode)) {

      this.message = 'Please enter a valid 6-digit pincode.';
      return;
    }

    if (this.orderProducts.length === 0) {

      this.message = 'Your cart is empty.';
      return;
    }

    if (!this.validateStock()) {
      return;
    }

    // VALIDATE COUPON
    if (this.appliedCoupon) {

      this.loadCoupons();

      const validCoupon = this.coupons.find(
        item =>
          item.code === this.appliedCoupon?.code &&
          item.active
      );

      if (!validCoupon) {

        this.removeCoupon();
        this.message = 'This coupon is no longer active.';
        return;
      }

      this.discountAmount = Math.round(
        this.totalAmount * validCoupon.discount / 100
      );
    }

    // CASH ON DELIVERY
    if (this.paymentMethod === 'COD') {

      this.saveOrder();
      return;
    }

    // DEMO ONLINE PAYMENT
    if (this.paymentMethod === 'DEMO') {

      this.payWithDemoPayment();
      return;
    }

    this.message = 'Please select a valid payment method.';
  }

  // DEMO ONLINE PAYMENT
  payWithDemoPayment(): void {

    if (this.isProcessingPayment) {
      return;
    }

    if (this.finalAmount <= 0) {

      this.message = 'Invalid payment amount.';
      return;
    }

    this.isProcessingPayment = true;

    this.message = 'Processing demo payment...';

    setTimeout(() => {

      const paymentSuccess = window.confirm(

        'GLOWCARE DEMO PAYMENT\n\n' +
        'Amount: ₹' + this.finalAmount + '\n\n' +
        'OK = Simulate Payment Success\n' +
        'Cancel = Simulate Payment Failure'

      );

      if (paymentSuccess) {

        this.paymentMethod = 'DEMO';

        this.saveOrder('DEMO-' + Date.now());

      } else {

        this.isProcessingPayment = false;

        this.message =
          'Demo payment failed or cancelled. Please try again.';
      }

    }, 500);
  }

  // SAVE ORDER
  saveOrder(paymentId = ''): void {

    this.orderId = 'GC' + Date.now();

    const order = {
      orderId: this.orderId,
      customerName: this.customerName,
      email: this.email,
      phone: this.phone,
      address: this.address,
      city: this.city,
      state: this.state,
      pincode: this.pincode,
      paymentMethod: this.paymentMethod,
      paymentId: paymentId,
      paymentStatus: this.paymentMethod === 'COD'
        ? 'Pending'
        : 'Paid',
      products: this.orderProducts,
      subtotal: this.totalAmount,
      couponCode: this.appliedCoupon?.code || '',
      discountAmount: this.discountAmount,
      totalAmount: this.finalAmount,
      orderDate: new Date().toLocaleString(),
      status: 'Order Placed'
    };

    const existingOrders = JSON.parse(
      localStorage.getItem('glowcare_orders') || '[]'
    );

    existingOrders.push(order);

    localStorage.setItem(
      'glowcare_orders',
      JSON.stringify(existingOrders)
    );

    localStorage.removeItem('glowcare_cart');

    // SHOW SUCCESS IMMEDIATELY
    this.orderPlaced = true;
    this.isProcessingPayment = false;
    this.message = 'Your order has been placed successfully!';

    this.orderCompleted.emit();

    // EMAIL SENDS IN BACKGROUND
    this.sendOrderEmail();
  }
}
