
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
    const q = query(appointmentsRef, orderBy('date', 'asc'), orderBy('startTime', 'asc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Appointment));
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
