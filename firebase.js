import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";

const firebaseConfig = {
    apiKey: "YOUR_PCSTUDIES_API_KEY",
    authDomain: "YOUR_PCSTUDIES_AUTH_DOMAIN",
    projectId: "YOUR_PCSTUDIES_PROJECT_ID",
    storageBucket: "YOUR_PCSTUDIES_STORAGE_BUCKET",
    messagingSenderId: "YOUR_PCSTUDIES_SENDER_ID",
    appId: "YOUR_PCSTUDIES_APP_ID"
};

export const isFirebaseConfigured = Boolean(
    firebaseConfig.apiKey &&
    !firebaseConfig.apiKey.startsWith("YOUR_") &&
    firebaseConfig.projectId &&
    !firebaseConfig.projectId.startsWith("YOUR_")
);

let auth = null;

if (isFirebaseConfigured) {
    const app = initializeApp(firebaseConfig);
    auth = getAuth(app);
}

export { auth };
