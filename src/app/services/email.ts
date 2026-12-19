
import { Injectable } from '@angular/core';
import emailjs from '@emailjs/browser';

@Injectable({
  providedIn: 'root'
})
export class EmailService {

  private serviceId = 'service_c52vaqq';
  private templateId = 'template_0qhpik8';
  private publicKey = '-TODGi3uTd3fP_jaW';

  sendOrderConfirmation(orderDetails: {
    to_email: string;
    customer_name: string;
    website_name: string;
    order_id: string;
    products: string;
    total_amount: number;
    delivery_address: string;
  }): Promise<any> {

    return emailjs.send(
      this.serviceId,
      this.templateId,
      orderDetails,
      {
        publicKey: this.publicKey
      }
    );
  }
}
