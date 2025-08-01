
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
  date: Date | Timestamp;
  startTime: string;
  endTime: string;
  notes?: string;
  createdAt?: Timestamp;
}

export const getAppointments = async (): Promise<Appointment[]> => {
    const appointmentsRef = collection(db, 'appointments');
    // Query for appointments that are today or in the future
    const q = query(
        appointmentsRef, 
        where('date', '>=', new Date()),
        orderBy('date', 'asc')
    );
    const snapshot = await getDocs(q);
    
    let appointments = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Appointment));

    // Secondary sort by start time client-side
    appointments.sort((a, b) => {
        const dateA = a.date instanceof Date ? a.date : (a.date as any).toDate();
        const dateB = b.date instanceof Date ? b.date : (b.date as any).toDate();
        
        if (dateA.getTime() !== dateB.getTime()) {
            return dateA.getTime() - dateB.getTime();
        }
        
        if (a.startTime < b.startTime) return -1;
        if (a.startTime > b.startTime) return 1;
        return 0;
    });

    return appointments;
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
