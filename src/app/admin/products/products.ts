
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
  oldPrice: number;
  image: string;
  description: string;
  stock: number;
}

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './products.html',
  styleUrl: './products.css'
})
export class Products implements OnInit {

  products: Product[] = [];

  productName = '';
  productPrice: number | null = null;

  newProduct: Product = this.emptyProduct();
  editingId: number | null = null;

  ngOnInit(): void {
    this.loadProducts();
  }

  emptyProduct(): Product {
    return {
      id: Date.now(),
      name: '',
      category: 'Skincare',
      price: 0,
      oldPrice: 0,
      image: '',
      description: '',
      stock: 10
    };
  }

  loadProducts(): void {
    const savedProducts = JSON.parse(
      localStorage.getItem('glowcare_products') || '[]'
    );

    this.products = savedProducts.map((product: any) => ({
      ...product,
      stock: Number.isInteger(Number(product.stock))
        && Number(product.stock) >= 0
        ? Number(product.stock)
        : 10
    }));

    this.saveProducts();
  }

  saveProducts(): void {
    localStorage.setItem(
      'glowcare_products',
      JSON.stringify(this.products)
    );
  }

  addProduct(): void {
    const name = String(this.productName || '').trim();
    const price = Number(this.productPrice);
    const stock = Number(this.newProduct.stock);

    if (
      name === '' ||
      this.productPrice === null ||
      !Number.isFinite(price) ||
      price <= 0
    ) {
      alert('Please enter product name and valid price.');
      return;
    }

    if (
      !Number.isInteger(stock) ||
      !Number.isFinite(stock) ||
      stock < 0
    ) {
      alert('Please enter a valid stock quantity (0 or more).');
      return;
    }

    const productData: Product = {
      ...this.newProduct,
      id: this.editingId ?? Date.now(),
      name: name,
      price: price,
      stock: stock
    };

    if (this.editingId !== null) {
      this.products = this.products.map(product =>
        product.id === this.editingId ? productData : product
      );
    } else {
      this.products.push(productData);
    }

    this.saveProducts();
    this.resetForm();

    alert('Product saved successfully!');
  }

  editProduct(product: Product): void {
    this.newProduct = {
      ...product,
      stock: product.stock ?? 10
    };

    this.productName = product.name;
    this.productPrice = product.price;
    this.editingId = product.id;
  }

  deleteProduct(id: number): void {
    if (!confirm('Are you sure you want to delete this product?')) {
      return;
    }

    this.products = this.products.filter(
      product => product.id !== id
    );

    this.saveProducts();
  }

  cancelEdit(): void {
    this.resetForm();
  }

  resetForm(): void {
    this.newProduct = this.emptyProduct();
    this.productName = '';
    this.productPrice = null;
    this.editingId = null;
  }
}
