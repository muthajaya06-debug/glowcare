
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {

  aiQuestion = '';
  aiAnswer = '';
  showAI = true;

  askAI(): void {
    const q = this.aiQuestion.toLowerCase().trim();

    if (!q) {
      this.aiAnswer = 'Please enter your beauty question!';
    } else if (q.includes('dry')) {
      this.aiAnswer = 'For dry skin, use a gentle cleanser and hydrating moisturizer. ✨';
    } else if (q.includes('oily')) {
      this.aiAnswer = 'For oily skin, use a lightweight oil-free moisturizer. 🌸';
    } else if (q.includes('acne') || q.includes('pimple')) {
      this.aiAnswer = 'Choose non-comedogenic products and use sunscreen daily. 💗';
    } else if (q.includes('sunscreen') || q.includes('spf')) {
      this.aiAnswer = 'Use broad-spectrum SPF 30 or higher sunscreen every morning. ☀️';
    } else if (q.includes('glow') || q.includes('bright')) {
      this.aiAnswer = 'Use moisturizer and sunscreen for healthy-looking skin. ✨';
    } else if (q.includes('sensitive')) {
      this.aiAnswer = 'Choose fragrance-free gentle products and patch test first. 🌷';
    } else {
      this.aiAnswer = 'Welcome to GlowCare! Ask about dry skin, oily skin, acne or sunscreen. 💕';
    }
  }
}
