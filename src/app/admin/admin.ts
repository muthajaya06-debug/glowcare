
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Products } from './products/products';

interface Coupon {
  code: string;
  discount: number;
  active: boolean;
}

interface Offer {
  id: number;
  title: string;
  subtitle: string;
  discount: string;
  buttonText: string;
  active: boolean;
}

interface ReturnProduct {
  id?: number;
  name: string;
  price: number;
  quantity: number;
}

interface ReturnRequest {
  id: number;
  orderId: string;
  customerName: string;
  email: string;
  reason: string;
  refundAmount: number;
  requestDate: string;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Refunded';
  stockRestored: boolean;
  products?: ReturnProduct[];
}

interface StockItem {
  id: number;
  stock: number;
}

interface SalesPeriod {
  label: string;
  amount: number;
}

interface BestSellingProduct {
  name: string;
  quantity: number;
  revenue: number;
}

interface OrderStatusStat {
  status: string;
  count: number;
}

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, Products],
  templateUrl: './admin.html',
  styleUrl: './admin.css'
})
export class Admin implements OnInit {

  totalOrders = 0;
  totalCustomers = 0;
  totalProducts = 0;
  totalRevenue = 0;

  orders: any[] = [];
  customers: any[] = [];

  // CUSTOMER MANAGEMENT

  customerSearch = '';
  selectedCustomer: any = null;

  get filteredCustomers(): any[] {
    const search = this.customerSearch.trim().toLowerCase();

    if (!search) {
      return this.customers;
    }

    return this.customers.filter(customer =>
      String(customer.name || '').toLowerCase().includes(search) ||
      String(customer.email || '').toLowerCase().includes(search) ||
      String(customer.phone || '').toLowerCase().includes(search)
    );
  }

  isCustomerActive(customer: any): boolean {
    return customer.active !== false;
  }

  toggleCustomerStatus(customer: any): void {
    customer.active = !this.isCustomerActive(customer);

    localStorage.setItem(
      'glowcare_users',
      JSON.stringify(this.customers)
    );
  }

  viewCustomer(customer: any): void {
    this.selectedCustomer = customer;
  }

  closeCustomerDetails(): void {
    this.selectedCustomer = null;
  }

  getCustomerOrders(customer: any): any[] {
    return this.orders.filter(order =>
      String(order.email || '').toLowerCase() ===
      String(customer.email || '').toLowerCase()
    );
  }

  deleteCustomer(customer: any): void {
    const confirmed = confirm(
      `Are you sure you want to delete ${customer.name || customer.email}?`
    );

    if (!confirmed) {
      return;
    }

    this.customers = this.customers.filter(
      item => item.email !== customer.email
    );

    this.totalCustomers = this.customers.length;

    localStorage.setItem(
      'glowcare_users',
      JSON.stringify(this.customers)
    );

    if (this.selectedCustomer?.email === customer.email) {
      this.selectedCustomer = null;
    }

    alert('Customer deleted successfully!');
  }

  // SALES ANALYTICS

  deliveredRevenue = 0;
  pendingOrders = 0;
  cancelledOrders = 0;
  refundedOrders = 0;

  dailySales: SalesPeriod[] = [];
  monthlySales: SalesPeriod[] = [];
  bestSellingProducts: BestSellingProduct[] = [];
  orderStatusStats: OrderStatusStat[] = [];

  // COUPON MANAGEMENT

  coupons: Coupon[] = [];
  newCouponCode = '';
  newCouponDiscount = 10;

  // OFFER MANAGEMENT

  offers: Offer[] = [];

  newOfferTitle = '';
  newOfferSubtitle = '';
  newOfferDiscount = '';
  newOfferButton = 'Shop Now';

  // RETURN MANAGEMENT

  returnRequests: ReturnRequest[] = [];

  // ADMIN & WEBSITE SETTINGS

  adminName = '';
  adminEmail = '';
  websiteName = 'GlowCare';
  contactEmail = '';
  contactPhone = '';

  ngOnInit(): void {
    this.loadDashboard();
    this.loadCoupons();
    this.loadOffers();
    this.loadReturnRequests();
    this.loadSettings();
  }

  // DASHBOARD

  loadDashboard(): void {

    this.orders = JSON.parse(
      localStorage.getItem('glowcare_orders') || '[]'
    );

    const users = JSON.parse(
      localStorage.getItem('glowcare_users') || '[]'
    );

    const products = JSON.parse(
      localStorage.getItem('glowcare_products') || '[]'
    );

    this.totalOrders = this.orders.length;
    this.customers = users;
    this.totalCustomers = users.length;
    this.totalProducts = products.length;

    this.calculateSalesAnalytics();
  }

  // SALES ANALYTICS CALCULATIONS

  calculateSalesAnalytics(): void {

    const validOrders = this.orders.filter(order =>
      order.status !== 'Cancelled' &&
      order.status !== 'Refunded'
    );

    this.totalRevenue = validOrders.reduce(
      (total, order) =>
        total + Number(order.totalAmount || 0),
      0
    );

    this.deliveredRevenue = validOrders
      .filter(order => order.status === 'Delivered')
      .reduce(
        (total, order) =>
          total + Number(order.totalAmount || 0),
        0
      );

    this.pendingOrders = this.orders.filter(order =>
      ['Order Placed', 'Processing', 'Shipped'].includes(order.status)
    ).length;

    this.cancelledOrders = this.orders.filter(
      order => order.status === 'Cancelled'
    ).length;

    this.refundedOrders = this.orders.filter(
      order => order.status === 'Refunded'
    ).length;

    this.calculateDailySales();
    this.calculateMonthlySales();
    this.calculateBestSellingProducts();
    this.calculateOrderStatusStats();
  }

  getOrderDate(order: any): Date | null {

    if (!order.orderDate) {
      return null;
    }

    const date = new Date(order.orderDate);

    if (isNaN(date.getTime())) {
      return null;
    }

    return date;
  }

  // DAILY SALES

  calculateDailySales(): void {

    this.dailySales = [];

    const today = new Date();

    for (let i = 6; i >= 0; i--) {

      const date = new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate() - i
      );

      const amount = this.orders
        .filter(order =>
          order.status !== 'Cancelled' &&
          order.status !== 'Refunded'
        )
        .filter(order => {

          const orderDate = this.getOrderDate(order);

          return orderDate !== null &&
            orderDate.getFullYear() === date.getFullYear() &&
            orderDate.getMonth() === date.getMonth() &&
            orderDate.getDate() === date.getDate();
        })
        .reduce(
          (total, order) =>
            total + Number(order.totalAmount || 0),
          0
        );

      this.dailySales.push({
        label: date.toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short'
        }),
        amount
      });
    }
  }

  // MONTHLY SALES

  calculateMonthlySales(): void {

    this.monthlySales = [];

    const today = new Date();

    for (let i = 5; i >= 0; i--) {

      const date = new Date(
        today.getFullYear(),
        today.getMonth() - i,
        1
      );

      const amount = this.orders
        .filter(order =>
          order.status !== 'Cancelled' &&
          order.status !== 'Refunded'
        )
        .filter(order => {

          const orderDate = this.getOrderDate(order);

          return orderDate !== null &&
            orderDate.getFullYear() === date.getFullYear() &&
            orderDate.getMonth() === date.getMonth();
        })
        .reduce(
          (total, order) =>
            total + Number(order.totalAmount || 0),
          0
        );

      this.monthlySales.push({
        label: date.toLocaleDateString('en-IN', {
          month: 'short',
          year: '2-digit'
        }),
        amount
      });
    }
  }

  // BEST SELLING PRODUCTS

  calculateBestSellingProducts(): void {

    const productMap = new Map<string, BestSellingProduct>();

    const validOrders = this.orders.filter(order =>
      order.status !== 'Cancelled' &&
      order.status !== 'Refunded'
    );

    for (const order of validOrders) {

      if (!Array.isArray(order.products)) {
        continue;
      }

      for (const product of order.products) {

        const name = product.name || 'Unknown Product';
        const quantity = Number(product.quantity || 0);
        const price = Number(product.price || 0);

        const existing = productMap.get(name);

        if (existing) {
          existing.quantity += quantity;
          existing.revenue += price * quantity;
        } else {
          productMap.set(name, {
            name,
            quantity,
            revenue: price * quantity
          });
        }
      }
    }

    this.bestSellingProducts = Array
      .from(productMap.values())
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);
  }

  // ORDER STATUS STATISTICS

  calculateOrderStatusStats(): void {

    const statuses = [
      'Order Placed',
      'Processing',
      'Shipped',
      'Delivered',
      'Cancelled',
      'Refunded'
    ];

    this.orderStatusStats = statuses.map(status => ({
      status,
      count: this.orders.filter(
        order => order.status === status
      ).length
    }));
  }

  getBarWidth(amount: number, sales: SalesPeriod[]): number {

    const maximum = Math.max(
      ...sales.map(item => item.amount),
      1
    );

    return Math.max((amount / maximum) * 100, amount > 0 ? 5 : 0);
  }

  getProductBarWidth(quantity: number): number {

    const maximum = Math.max(
      ...this.bestSellingProducts.map(item => item.quantity),
      1
    );

    return Math.max((quantity / maximum) * 100, 5);
  }

  // COUPON FUNCTIONS

  loadCoupons(): void {

    const savedCoupons = localStorage.getItem('glowcare_coupons');

    if (savedCoupons) {
      this.coupons = JSON.parse(savedCoupons);
    } else {
      this.coupons = [
        { code: 'GLOW10', discount: 10, active: true },
        { code: 'GLOW20', discount: 20, active: true }
      ];

      this.saveCoupons();
    }
  }

  saveCoupons(): void {

    localStorage.setItem(
      'glowcare_coupons',
      JSON.stringify(this.coupons)
    );
  }

  addCoupon(): void {

    const code = this.newCouponCode.trim().toUpperCase();

    if (!code) {
      alert('Please enter a coupon code.');
      return;
    }

    if (!/^[A-Z0-9]+$/.test(code)) {
      alert('Use only letters and numbers in coupon code.');
      return;
    }

    if (this.coupons.some(coupon => coupon.code === code)) {
      alert('This coupon code already exists.');
      return;
    }

    if (
      !Number.isInteger(this.newCouponDiscount) ||
      this.newCouponDiscount < 1 ||
      this.newCouponDiscount > 90
    ) {
      alert('Discount must be between 1 and 90%.');
      return;
    }

    this.coupons.push({
      code,
      discount: this.newCouponDiscount,
      active: true
    });

    this.saveCoupons();

    this.newCouponCode = '';
    this.newCouponDiscount = 10;

    alert('New coupon added successfully!');
  }

  toggleCoupon(coupon: Coupon): void {

    coupon.active = !coupon.active;
    this.saveCoupons();
  }

  deleteCoupon(coupon: Coupon): void {

    const confirmDelete = confirm(
      `Are you sure you want to delete ${coupon.code}?`
    );

    if (!confirmDelete) {
      return;
    }

    this.coupons = this.coupons.filter(
      item => item.code !== coupon.code
    );

    this.saveCoupons();

    alert('Coupon deleted successfully!');
  }

  // OFFER FUNCTIONS

  loadOffers(): void {

    const savedOffers = localStorage.getItem('glowcare_offers');

    if (savedOffers) {

      this.offers = JSON.parse(savedOffers);

    } else {

      this.offers = [
        {
          id: 1,
          title: 'Glow Naturally',
          subtitle: 'Discover your natural beauty with GlowCare.',
          discount: '20% OFF',
          buttonText: 'Shop Now',
          active: true
        }
      ];

      this.saveOffers();
    }
  }

  saveOffers(): void {

    localStorage.setItem(
      'glowcare_offers',
      JSON.stringify(this.offers)
    );
  }

  addOffer(): void {

    if (!this.newOfferTitle.trim()) {
      alert('Please enter offer title.');
      return;
    }

    if (!this.newOfferSubtitle.trim()) {
      alert('Please enter offer description.');
      return;
    }

    if (!this.newOfferDiscount.trim()) {
      alert('Please enter offer discount.');
      return;
    }

    if (!this.newOfferButton.trim()) {
      alert('Please enter button text.');
      return;
    }

    const newOffer: Offer = {
      id: Date.now(),
      title: this.newOfferTitle.trim(),
      subtitle: this.newOfferSubtitle.trim(),
      discount: this.newOfferDiscount.trim(),
      buttonText: this.newOfferButton.trim(),
      active: true
    };

    this.offers.push(newOffer);

    this.saveOffers();

    this.newOfferTitle = '';
    this.newOfferSubtitle = '';
    this.newOfferDiscount = '';
    this.newOfferButton = 'Shop Now';

    alert('New offer added successfully!');
  }

  toggleOffer(offer: Offer): void {

    offer.active = !offer.active;
    this.saveOffers();
  }

  deleteOffer(offer: Offer): void {

    const confirmDelete = confirm(
      `Are you sure you want to delete ${offer.title}?`
    );

    if (!confirmDelete) {
      return;
    }

    this.offers = this.offers.filter(
      item => item.id !== offer.id
    );

    this.saveOffers();

    alert('Offer deleted successfully!');
  }

  // RETURN REQUEST FUNCTIONS

  loadReturnRequests(): void {

    this.returnRequests = JSON.parse(
      localStorage.getItem('glowcare_returns') || '[]'
    );
  }

  saveReturnRequests(): void {

    localStorage.setItem(
      'glowcare_returns',
      JSON.stringify(this.returnRequests)
    );
  }

  getPendingReturns(): number {

    return this.returnRequests.filter(
      request => request.status === 'Pending'
    ).length;
  }

  // RESTORE STOCK WHEN RETURN IS APPROVED

  restoreReturnStock(request: ReturnRequest): void {

    if (request.stockRestored) {
      return;
    }

    const order = this.orders.find(
      item => String(item.orderId) === String(request.orderId)
    );

    if (!order || !Array.isArray(order.products)) {
      return;
    }

    const products = JSON.parse(
      localStorage.getItem('glowcare_products') || '[]'
    );

    const stockItems: StockItem[] = JSON.parse(
      localStorage.getItem('glowcare_stock') || '[]'
    );

    for (const orderedProduct of order.products) {

      const product = products.find((item: any) =>
        orderedProduct.id != null
          ? Number(item.id) === Number(orderedProduct.id)
          : item.name === orderedProduct.name
      );

      if (!product) {
        continue;
      }

      let stockItem = stockItems.find(
        item => Number(item.id) === Number(product.id)
      );

      if (stockItem) {

        stockItem.stock =
          Number(stockItem.stock || 0) +
          Number(orderedProduct.quantity || 0);

      } else {

        stockItem = {
          id: Number(product.id),
          stock:
            Number(product.stock || 0) +
            Number(orderedProduct.quantity || 0)
        };

        stockItems.push(stockItem);
      }

      product.stock = stockItem.stock;
    }

    localStorage.setItem(
      'glowcare_stock',
      JSON.stringify(stockItems)
    );

    localStorage.setItem(
      'glowcare_products',
      JSON.stringify(products)
    );

    request.stockRestored = true;
  }

  approveReturn(request: ReturnRequest): void {

    if (request.status !== 'Pending') {
      return;
    }

    const confirmed = confirm(
      `Approve return for Order #${request.orderId}?`
    );

    if (!confirmed) {
      return;
    }

    this.restoreReturnStock(request);

    request.status = 'Approved';

    this.saveReturnRequests();

    this.loadDashboard();

    alert('Return request approved successfully!');
  }

  rejectReturn(request: ReturnRequest): void {

    if (request.status !== 'Pending') {
      return;
    }

    const confirmed = confirm(
      `Reject return for Order #${request.orderId}?`
    );

    if (!confirmed) {
      return;
    }

    request.status = 'Rejected';

    this.saveReturnRequests();

    alert('Return request rejected.');
  }

  markRefunded(request: ReturnRequest): void {

    if (request.status !== 'Approved') {
      return;
    }

    const confirmed = confirm(
      `Mark ₹${request.refundAmount} refund as completed?`
    );

    if (!confirmed) {
      return;
    }

    request.status = 'Refunded';

    this.saveReturnRequests();

    alert('Refund status updated successfully!');
  }

  // ADMIN & WEBSITE SETTINGS

  loadSettings(): void {

    const savedSettings = JSON.parse(
      localStorage.getItem('glowcare_settings') || '{}'
    );

    this.adminName = savedSettings.adminName || 'Admin';
    this.adminEmail = savedSettings.adminEmail || 'admin@glowcare.com';
    this.websiteName = savedSettings.websiteName || 'GlowCare';
    this.contactEmail = savedSettings.contactEmail || 'support@glowcare.com';
    this.contactPhone = savedSettings.contactPhone || '';
  }

  saveSettings(): void {

    if (!this.adminName.trim()) {
      alert('Please enter admin name.');
      return;
    }

    if (!this.adminEmail.trim()) {
      alert('Please enter admin email.');
      return;
    }

    if (!this.websiteName.trim()) {
      alert('Please enter website name.');
      return;
    }

    if (!this.contactEmail.trim()) {
      alert('Please enter contact email.');
      return;
    }

    if (!this.contactPhone.trim()) {
      alert('Please enter contact phone number.');
      return;
    }

    const settings = {
      adminName: this.adminName.trim(),
      adminEmail: this.adminEmail.trim(),
      websiteName: this.websiteName.trim(),
      contactEmail: this.contactEmail.trim(),
      contactPhone: this.contactPhone.trim()
    };

    localStorage.setItem(
      'glowcare_settings',
      JSON.stringify(settings)
    );

    alert('Settings saved successfully!');
  }

  resetSettings(): void {

    const confirmed = confirm(
      'Reset all settings to default?'
    );

    if (!confirmed) {
      return;
    }

    this.adminName = 'Admin';
    this.adminEmail = 'admin@glowcare.com';
    this.websiteName = 'GlowCare';
    this.contactEmail = 'support@glowcare.com';
    this.contactPhone = '';

    localStorage.setItem(
      'glowcare_settings',
      JSON.stringify({
        adminName: this.adminName,
        adminEmail: this.adminEmail,
        websiteName: this.websiteName,
        contactEmail: this.contactEmail,
        contactPhone: this.contactPhone
      })
    );

    alert('Settings reset successfully!');
  }

}
