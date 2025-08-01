
'use client';

import { db } from '@/lib/firebase';
import {
  collection,
  doc,
  addDoc,
  getDocs,
  deleteDoc,
  updateDoc,
  query,
  orderBy,
  serverTimestamp,
  Timestamp,
  where,
} from 'firebase/firestore';

export interface Appointment {
  id?: string;
  title: string;
  notes?: string;
  createdAt?: Timestamp;
  // For single, one-time appointments
  date?: Date | Timestamp;
  startTime?: string;
  endTime?: string;
  // For recurring appointments
  isRecurring?: boolean;
  dayOfWeek?: number; // 0 for Sunday, 1 for Monday, etc.
}


export const getAppointments = async (): Promise<Appointment[]> => {
    const appointmentsRef = collection(db, 'appointments');
    // We can't order by multiple fields without a composite index.
    // So we fetch and then sort client-side.
    const q = query(appointmentsRef, orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    
    const allAppointments = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Appointment));
    
    const upcomingAppointments: Appointment[] = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Start of today

    allAppointments.forEach(app => {
        if (app.isRecurring) {
            // For recurring appointments, we can just add them to the list
            upcomingAppointments.push(app);
        } else if (app.date) {
            // For single appointments, check if the date is today or in the future
            const appDate = (app.date as any).toDate ? (app.date as any).toDate() : new Date(app.date as any);
            if (appDate >= today) {
                upcomingAppointments.push(app);
            }
        }
    });

    // Sort appointments: recurring first, then by date
    upcomingAppointments.sort((a, b) => {
        if (a.isRecurring && !b.isRecurring) return -1;
        if (!a.isRecurring && b.isRecurring) return 1;

        if (a.isRecurring && b.isRecurring) {
            const dayA = a.dayOfWeek ?? 0;
            const dayB = b.dayOfWeek ?? 0;
            if(dayA < dayB) return -1;
            if(dayA > dayB) return 1;
            
            const timeA = a.startTime ?? '';
            const timeB = b.startTime ?? '';
            if(timeA < timeB) return -1;
            if(timeA > timeB) return 1;
            return 0;
        }

        const dateA = a.date ? ((a.date as any).toDate ? (a.date as any).toDate() : new Date(a.date as any)) : new Date();
        const dateB = b.date ? ((b.date as any).toDate ? (b.date as any).toDate() : new Date(b.date as any)) : new Date();
        
        if (dateA.getTime() !== dateB.getTime()) {
            return dateA.getTime() - dateB.getTime();
        }
        
        const timeA = a.startTime ?? '';
        const timeB = b.startTime ?? '';
        if (timeA < timeB) return -1;
        if (timeA > timeB) return 1;
        return 0;
    });

    return upcomingAppointments;
};

export const addAppointment = async (data: Omit<Appointment, 'id' | 'createdAt'>): Promise<void> => {
    const appointmentsRef = collection(db, 'appointments');
    await addDoc(appointmentsRef, {
        ...data,
        createdAt: serverTimestamp(),
    });
};

export const updateAppointment = async (id: string, data: Partial<Omit<Appointment, 'id' | 'createdAt'>>): Promise<void> => {
    const appointmentRef = doc(db, 'appointments', id);
    await updateDoc(appointmentRef, data);
};

export const deleteAppointment = async (id: string): Promise<void> => {
    const appointmentRef = doc(db, 'appointments', id);
    await deleteDoc(appointmentRef);
};

    