'use client';

import { db } from '@/lib/firebase';
import { collection, addDoc, getDocs, doc, deleteDoc, serverTimestamp, Timestamp } from 'firebase/firestore';

export interface Student {
    id?: string;
    name: string;
    group: string;
    accessCode: string;
    createdAt: Timestamp;
}

// Function to generate a random access code
const generateAccessCode = (): string => {
    const chars = 'ABCDEFGHIJKLMNPQRSTUVWXYZ123456789';
    let code = 'BIO-';
    for (let i = 0; i < 6; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
}

// Add a new student to Firestore
export const addStudent = async (studentData: { name: string; group: string }): Promise<Student> => {
    const accessCode = generateAccessCode();
    const studentWithCode = {
        ...studentData,
        accessCode: accessCode,
        createdAt: Timestamp.now(),
    };
    const docRef = await addDoc(collection(db, 'students'), studentWithCode);
    return { id: docRef.id, ...studentWithCode };
};

// Get all students from Firestore
export const getStudents = async (): Promise<Student[]> => {
    const querySnapshot = await getDocs(collection(db, 'students'));
    const students: Student[] = [];
    querySnapshot.forEach((doc) => {
        students.push({ id: doc.id, ...doc.data() } as Student);
    });
    return students.sort((a, b) => a.name.localeCompare(b.name));
};

// Delete a student from Firestore
export const deleteStudent = async (studentId: string): Promise<void> => {
    const studentDoc = doc(db, 'students', studentId);
    await deleteDoc(studentDoc);
};