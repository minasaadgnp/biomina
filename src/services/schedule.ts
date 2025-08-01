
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
            const appDate = app.date instanceof Date ? app.date : (app.date as any).toDate();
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
            if(a.dayOfWeek! < b.dayOfWeek!) return -1;
            if(a.dayOfWeek! > b.dayOfWeek!) return 1;
            if(a.startTime! < b.startTime!) return -1;
            if(a.startTime! > b.startTime!) return 1;
            return 0;
        }

        const dateA = a.date instanceof Date ? a.date : (a.date as any).toDate();
        const dateB = b.date instanceof Date ? b.date : (b.date as any).toDate();
        
        if (dateA.getTime() !== dateB.getTime()) {
            return dateA.getTime() - dateB.getTime();
        }
        
        if (a.startTime! < b.startTime!) return -1;
        if (a.startTime! > b.startTime!) return 1;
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
