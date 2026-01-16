import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAQC1i5yDDtowdnyZDBFRABz7jdffNDZqY",
  authDomain: "smartstudy-8ec66.firebaseapp.com",
  projectId: "smartstudy-8ec66",
  storageBucket: "smartstudy-8ec66.appspot.com",
  messagingSenderId: "177647052072",
  appId: "1:177647052072:web:1941557e8a281b07ea9c1d",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
