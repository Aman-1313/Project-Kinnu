import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDeL2cO9_CcX6sIaLPEueXaBAta0n0v6kA",
  authDomain: "gymbud-2442c.firebaseapp.com",
  projectId: "gymbud-2442c",
  storageBucket: "gymbud-2442c.firebasestorage.app",
  messagingSenderId: "442610020540",
  appId: "1:442610020540:web:932d0844b3a439004b60b9",
  measurementId: "G-DJV1XL1ZFG"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const storage = getStorage(app);
export const auth = getAuth(app);
