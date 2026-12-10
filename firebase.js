
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

// Replace these example values with your Firebase Web App config.
const firebaseConfig = {
  apiKey: "AIzaSyBmrtgAcfIQuXB9y4atdn4_7tx46jlUEgw",
  authDomain: "pcstudies-221126.firebaseapp.com",
  projectId: "pcstudies-221126",
  storageBucket: "pcstudies-221126.firebasestorage.app",
  messagingSenderId: "460887357683",
  appId: "1:460887357683:web:10bae1fb9b6abcb51a1f86"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
