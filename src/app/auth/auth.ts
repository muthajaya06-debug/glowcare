
import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { GoogleAuthService } from '../google-auth.service';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './auth.html',
  styleUrl: './auth.css'
})
export class Auth {

  @Output() loginSuccess = new EventEmitter<string>();
  @Output() closeAuth = new EventEmitter<void>();

  constructor(private googleAuth: GoogleAuthService) {}

  isLogin = true;
  name = '';
  email = '';
  password = '';
  confirmPassword = '';
  message = '';
  messageType = '';

  switchMode(): void {
    this.isLogin = !this.isLogin;
    this.message = '';
  }

  async signInWithGoogle(): Promise<void> {
    try {
      const user = await this.googleAuth.googleLogin();

      const userName = user.displayName || user.email || 'Google User';

      localStorage.setItem('glowcare_current_user', JSON.stringify({
        name: userName,
        email: user.email
      }));

      this.loginSuccess.emit(userName);

    } catch (error) {
      console.error('Google Login Error:', error);
      this.showMessage('Google login failed. Please try again.', 'error');
    }
  }

  submitForm(): void {
    this.message = '';

    if (!this.email.trim() || !this.password.trim()) {
      this.showMessage('Please enter email and password.', 'error');
      return;
    }

    const users = JSON.parse(
      localStorage.getItem('glowcare_users') || '[]'
    );

    if (this.isLogin) {
      const user = users.find(
        (u: any) =>
          u.email === this.email.trim().toLowerCase() &&
          u.password === this.password
      );

      if (!user) {
        this.showMessage('Invalid email or password.', 'error');
        return;
      }

      localStorage.setItem('glowcare_current_user', JSON.stringify({
        name: user.name,
        email: user.email
      }));

      this.loginSuccess.emit(user.name);
      return;
    }

    if (!this.name.trim()) {
      this.showMessage('Please enter your name.', 'error');
      return;
    }

    if (this.password.length < 6) {
      this.showMessage('Password must have at least 6 characters.', 'error');
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.showMessage('Passwords do not match.', 'error');
      return;
    }

    const normalizedEmail = this.email.trim().toLowerCase();

    const existingUser = users.find(
      (u: any) => u.email === normalizedEmail
    );

    if (existingUser) {
      this.showMessage('Email already registered. Please login.', 'error');
      return;
    }

    const newUser = {
      name: this.name.trim(),
      email: normalizedEmail,
      password: this.password
    };

    users.push(newUser);

    localStorage.setItem('glowcare_users', JSON.stringify(users));

    localStorage.setItem('glowcare_current_user', JSON.stringify({
      name: newUser.name,
      email: newUser.email
    }));

    this.loginSuccess.emit(newUser.name);
  }

  private showMessage(message: string, type: string): void {
    this.message = message;
    this.messageType = type;
  }
}
