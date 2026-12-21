import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import { getDatabase } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-database.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyA7P6VQROUW5BhXj9lBiOi69H7Lv7AVyVg",
  authDomain: "kuldvillak-76c75.firebaseapp.com",
  databaseURL: "https://kuldvillak-76c75-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "kuldvillak-76c75",
  storageBucket: "kuldvillak-76c75.firebasestorage.app",
  messagingSenderId: "687163145423",
  appId: "1:687163145423:web:75cfd40388402a208e8bba",
  measurementId: "G-64K7QN2J4D"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const auth = getAuth(app);

export { app, db, auth };