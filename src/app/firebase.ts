
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
const firebaseConfig = {
  apiKey: "AIzaSyB6AEdJ1dluM9HVFzcdWptZ0UHXb3g2ySU",
  authDomain: "glowcare-2c937.firebaseapp.com",
  projectId: "glowcare-2c937",
  storageBucket: "glowcare-2c937.firebasestorage.app",
  messagingSenderId: "314575008522",
  appId: "1:314575008522:web:d8a3cfbc4123d18194c0f3"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
