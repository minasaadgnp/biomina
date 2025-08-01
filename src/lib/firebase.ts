
import { initializeApp, getApp, getApps } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getStorage } from 'firebase/storage';
// Un-comment the following line to enable Firebase Analytics.
// import { getAnalytics } from "firebase/analytics";

// Your web app's Firebase configuration
const firebaseConfig = {
  "projectId": "bioexam-aj0n5",
  "appId": "1:452392773856:web:96868132ada92295bd0885",
  "storageBucket": "bioexam-aj0n5.firebasestorage.app",
  "apiKey": "AIzaSyCfmtVjzc15bfbvMUhsTUPMrD2P91Fa9M0",
  "authDomain": "bioexam-aj0n5.firebaseapp.com",
  "messagingSenderId": "452392773856"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);
const auth = getAuth(app);
const storage = getStorage(app);
// const analytics = getAnalytics(app);

// NOTE: We are not using Firebase Auth, but we are keeping the import and export
// to avoid breaking changes in the layout files that currently import `auth`.
// The actual login is handled via access codes and localStorage.
export { app, db, auth, storage };
