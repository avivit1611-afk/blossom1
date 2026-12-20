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
export const APPOINTMENTS_COLLECTION = "appointments";
export const VIP_MEMBERS_COLLECTION = "vip_members";
export const HEALTH_DECLARATIONS_COLLECTION = "health_declarations";

export type TestimonialStatus = "pending" | "approved" | "rejected";
export type AppointmentStatus = "pending" | "scheduled" | "completed" | "cancelled";
export type AppointmentSource = "whatsapp" | "email" | "website";
export type VipMemberStatus = "active" | "unsubscribed";
export type HealthDeclarationStatus = "new" | "reviewed";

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

export interface Appointment {
  id: string;
  name: string;
  phone: string;
  email: string;
  treatment: string;
  preferredDate: string;
  preferredTime: string;
  message: string;
  source: AppointmentSource;
  status: AppointmentStatus;
  createdAt?: Timestamp | null;
  scheduledDate?: string;
  scheduledTime?: string;
  durationMinutes?: number;
  adminNotes?: string;
  calendarAddedAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface VipMember {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  birthDate: string;
  city: string;
  interests: string[];
  notes: string;
  marketingConsent: boolean;
  status: VipMemberStatus;
  createdAt?: Timestamp | null;
  tags?: string[];
  adminNotes?: string;
  updatedAt?: Timestamp | null;
}

export interface HealthDeclarationRecord {
  id: string;
  fullName: string;
  idNumber: string;
  birthDate: string;
  phone: string;
  address: string;
  email: string;
  emergencyContact: string;
  treatments: string[];
  medPositiveAnswers: string[];
  medNoCount: number;
  medsAnswer: "yes" | "no";
  medsDetail: string;
  heatSelected: "yes" | "no";
  heatDetails: string;
  dryNeedlingSelected: "yes" | "no";
  dryNeedlingAgree: boolean;
  agree: boolean;
  photoConsent: "yes" | "no";
  signName: string;
  signDate: string;
  signatureDataUrl: string;
  guardianName: string;
  guardianSignature: string;
  summaryText: string;
  status: HealthDeclarationStatus;
  createdAt?: Timestamp | null;
  adminNotes?: string;
  reviewedAt?: Timestamp | null;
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

export function formatHebrewDateTime(timestamp?: Timestamp | null): string {
  if (!timestamp || typeof timestamp.toDate !== "function") return "";
  try {
    return new Intl.DateTimeFormat("he-IL", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(timestamp.toDate());
  } catch {
    return "";
  }
}
