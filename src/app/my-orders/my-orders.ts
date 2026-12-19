
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

interface OrderProduct {
  id?: number;
  name: string;
  price: number;
  quantity: number;
}

interface Order {
  orderId: string;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  paymentMethod: string;
  products: OrderProduct[];
  totalAmount: number;
  orderDate: string;
  status: string;
}

interface StockItem {
  id: number;
  stock: number;
}

interface ReturnRequest {
  id: string;
  orderId: string;
  customerName: string;
  email: string;
  reason: string;
  refundAmount: number;
  requestDate: string;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Refunded';
  stockRestored: boolean;
}

@Component({
  selector: 'app-my-orders',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './my-orders.html',
  styleUrl: './my-orders.css'
})
export class MyOrders implements OnInit {

  orders: Order[] = [];
  returns: ReturnRequest[] = [];
  message = '';

  trackingSteps = [
    'Order Placed',
    'Processing',
    'Shipped',
    'Delivered'
  ];

  ngOnInit(): void {
    this.loadOrders();
    this.loadReturns();
  }

  // LOAD CUSTOMER ORDERS

  loadOrders(): void {

    const savedUser = localStorage.getItem('glowcare_current_user');

    if (!savedUser) {
      this.message = 'Please login to view your orders.';
      return;
    }

    const user = JSON.parse(savedUser);

    const allOrders: Order[] = JSON.parse(
      localStorage.getItem('glowcare_orders') || '[]'
    );

    this.orders = allOrders
      .filter(order => order.email === user.email)
      .reverse();

    this.message = this.orders.length === 0
      ? 'You have not placed any orders yet.'
      : '';
  }

  // LOAD RETURN REQUESTS

  loadReturns(): void {

    this.returns = JSON.parse(
      localStorage.getItem('glowcare_returns') || '[]'
    );

  }

  saveReturns(): void {

    localStorage.setItem(
      'glowcare_returns',
      JSON.stringify(this.returns)
    );

  }

  // ORDER TRACKING

  getStatusIndex(status: string): number {

    const index = this.trackingSteps.indexOf(status);

    return index >= 0 ? index : 0;
  }

  getStatusDescription(status: string): string {

    switch (status) {

      case 'Order Placed':
        return 'Your order has been successfully placed.';

      case 'Processing':
        return 'Your order is being prepared.';

      case 'Shipped':
        return 'Your order is on the way.';

      case 'Delivered':
        return 'Your order has been delivered successfully.';

      case 'Cancelled':
        return 'This order has been cancelled and stock has been restored.';

      default:
        return 'Your order has been received.';
    }
  }

  // ORDER CANCELLATION

  canCancelOrder(order: Order): boolean {

    return order.status === 'Order Placed' ||
           order.status === 'Processing';
  }

  // RESTORE PRODUCT STOCK

  restoreProductStock(order: Order): void {

    const savedStock: StockItem[] = JSON.parse(
      localStorage.getItem('glowcare_stock') || '[]'
    );

    const savedProducts = JSON.parse(
      localStorage.getItem('glowcare_products') || '[]'
    );

    for (const orderedProduct of order.products) {

      let productId = orderedProduct.id;

      if (productId === undefined) {

        const matchedProduct = savedProducts.find(
          (product: any) => product.name === orderedProduct.name
        );

        if (matchedProduct) {
          productId = Number(matchedProduct.id);
        }
      }

      if (productId === undefined) {
        continue;
      }

      let stockItem = savedStock.find(
        item => item.id === productId
      );

      if (stockItem) {

        stockItem.stock += orderedProduct.quantity;

      } else {

        const adminProduct = savedProducts.find(
          (product: any) => Number(product.id) === productId
        );

        if (adminProduct) {

          stockItem = {
            id: productId,
            stock: Number(adminProduct.stock || 0) +
                   orderedProduct.quantity
          };

          savedStock.push(stockItem);
        }
      }

      const adminProduct = savedProducts.find(
        (product: any) => Number(product.id) === productId
      );

      if (adminProduct && stockItem) {
        adminProduct.stock = stockItem.stock;
      }
    }

    localStorage.setItem(
      'glowcare_stock',
      JSON.stringify(savedStock)
    );

    localStorage.setItem(
      'glowcare_products',
      JSON.stringify(savedProducts)
    );
  }

  // CANCEL ORDER

  cancelOrder(order: Order): void {

    if (!this.canCancelOrder(order)) {
      alert('This order cannot be cancelled.');
      return;
    }

    const confirmCancel = confirm(
      'Are you sure you want to cancel this order?'
    );

    if (!confirmCancel) {
      return;
    }

    const allOrders: Order[] = JSON.parse(
      localStorage.getItem('glowcare_orders') || '[]'
    );

    const orderIndex = allOrders.findIndex(
      item => item.orderId === order.orderId
    );

    if (orderIndex === -1) {
      alert('Order not found.');
      return;
    }

    const latestOrder = allOrders[orderIndex];

    if (
      latestOrder.status !== 'Order Placed' &&
      latestOrder.status !== 'Processing'
    ) {
      alert('This order can no longer be cancelled.');
      this.loadOrders();
      return;
    }

    this.restoreProductStock(latestOrder);

    latestOrder.status = 'Cancelled';

    localStorage.setItem(
      'glowcare_orders',
      JSON.stringify(allOrders)
    );

    alert('Order cancelled successfully! Product stock has been restored.');

    this.loadOrders();
  }

  // RETURN REQUEST FUNCTIONS

  canRequestReturn(order: Order): boolean {

    return order.status === 'Delivered' &&
      !this.returns.some(
        request => request.orderId === order.orderId
      );
  }

  getReturnRequest(order: Order): ReturnRequest | undefined {

    return this.returns.find(
      request => request.orderId === order.orderId
    );

  }

  requestReturn(order: Order): void {

    if (order.status !== 'Delivered') {
      alert('Only delivered orders can be returned.');
      return;
    }

    if (this.getReturnRequest(order)) {
      alert('A return request already exists for this order.');
      return;
    }

    const reason = prompt(
      'Please enter the reason for returning this order:'
    );

    if (reason === null) {
      return;
    }

    if (!reason.trim()) {
      alert('Please enter a return reason.');
      return;
    }

    const savedUser = localStorage.getItem('glowcare_current_user');

    if (!savedUser) {
      alert('Please login to request a return.');
      return;
    }

    const user = JSON.parse(savedUser);

    const newRequest: ReturnRequest = {
      id: 'RET-' + Date.now(),
      orderId: order.orderId,
      customerName: user.name,
      email: user.email,
      reason: reason.trim(),
      refundAmount: order.totalAmount,
      requestDate: new Date().toLocaleDateString(),
      status: 'Pending',
      stockRestored: false
    };

    this.returns.unshift(newRequest);

    this.saveReturns();

    alert('Return request submitted successfully!');

    this.loadReturns();
  }

  // DEMO ORDER TRACKING

  updateDemoStatus(order: Order): void {

    if (order.status === 'Cancelled') {
      return;
    }

    const currentIndex = this.getStatusIndex(order.status);

    if (currentIndex >= this.trackingSteps.length - 1) {
      return;
    }

    order.status = this.trackingSteps[currentIndex + 1];

    const allOrders: Order[] = JSON.parse(
      localStorage.getItem('glowcare_orders') || '[]'
    );

    const orderIndex = allOrders.findIndex(
      item => item.orderId === order.orderId
    );

    if (orderIndex !== -1) {

      allOrders[orderIndex].status = order.status;

      localStorage.setItem(
        'glowcare_orders',
        JSON.stringify(allOrders)
      );
    }
  }

}
