
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyAKCF_81W4itPKeZqgnW-9WDR2BKCucoKo",
   authDomain: "allora-15cdb.firebaseapp.com",
projectId: "velvet-aura-15cdb",
 storageBucket: "allora-15cdb.firebasestorage.app",
messagingSenderId: "773026075859",
  appId: "1:773026075859:web:d9675e4fec811bb44e7026"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);

export default app;

 