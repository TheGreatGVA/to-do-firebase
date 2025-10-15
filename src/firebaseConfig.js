// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCUb7mtUcqu7G2geP60WQ-LCvehEw3YAv0",
  authDomain: "to-do-app-d3a45.web.app", 
  projectId: "to-do-app-d3a45",
  storageBucket: "to-do-app-d3a45.firebasestorage.app",
  messagingSenderId: "921562789639",
  appId: "1:921562789639:web:104df2f373b1ce0376b7a2",
  measurementId: "G-TMZV5ZK8X6"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

export default firebaseConfig; 