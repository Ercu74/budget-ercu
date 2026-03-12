// lib/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Firebase config (doğru apiKey ile)
const firebaseConfig = {
  apiKey: "AIzaSyCulynHViX6gbOnR75n3GY4HWnvPEctjpE",
  authDomain: "ercu-budget.firebaseapp.com",
  projectId: "ercu-budget",
  storageBucket: "ercu-budget.firebasestorage.app",
  messagingSenderId: "88013855931",
  appId: "1:88013855931:web:085bef87fad36687c49d9e"
};

// Firebase'i başlat
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);
export default app;