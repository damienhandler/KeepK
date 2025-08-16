// src/firebase.js

// --- THIS IS THE FIX ---
// We now use the full CDN URLs for all Firebase functions to resolve the import error.
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore, enableIndexedDbPersistence } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBy9aJYd0i3_EEZtCuqdq-gGL-hclzOJj4",
  authDomain: "expenses-app-db-94496.firebaseapp.com",
  projectId: "expenses-app-db-94496",
  storageBucket: "expenses-app-db-94496.appspot.com",
  messagingSenderId: "811914382364",
  appId: "1:811914382364:web:64ab668b0dd0a3634ba3d9",
  measurementId: "G-Y3SMYXGG4C"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore and Auth, then enable offline mode
const db = getFirestore(app);
const auth = getAuth(app);
enableIndexedDbPersistence(db).catch((err) => {
  console.error("Offline persistence failed: ", err);
});

// Export the initialized services so other files can use them
export { db, auth };
