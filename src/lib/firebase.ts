import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore, Timestamp } from "firebase/firestore";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

export const firebaseConfig = {
  apiKey: "AIzaSyATD2rpwx4shnDofnv3Bk9783h70OC9iEc",
  authDomain: "blossom-94a6b.firebaseapp.com",
  projectId: "blossom-94a6b",
  storageBucket: "blossom-94a6b.firebasestorage.app",
  messagingSenderId: "998925425755",
  appId: "1:998925425755:web:8bd4fe8d91bb9c2328737e",
  measurementId: "G-CR91B9R1CT",
};

export const ADMIN_EMAIL = "avivit1611@gmail.com";
export const TESTIMONIALS_COLLECTION = "testimonials";

export type TestimonialStatus = "pending" | "approved" | "rejected";

export interface Testimonial {
  id: string;
  name: string;
  isAnonymous: boolean;
  rating: number;
  text: string;
  status: TestimonialStatus;
  createdAt?: Timestamp | null;
  reviewedAt?: Timestamp | null;
  reviewedBy?: string;
  updatedAt?: Timestamp | null;
}

export const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

export function formatHebrewDate(timestamp?: Timestamp | null): string {
  if (!timestamp || typeof timestamp.toDate !== "function") return "";
  try {
    return new Intl.DateTimeFormat("he-IL", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(timestamp.toDate());
  } catch {
    return "";
  }
}
