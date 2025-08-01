
'use client';

import { db } from '@/lib/firebase';
import { collection, addDoc, getDocs, doc, deleteDoc, serverTimestamp, Timestamp, query, orderBy, where, limit } from 'firebase/firestore';

export interface Student {
    id?: string;
    name: string;
    group: string;
    accessCode: string;
    createdAt: Timestamp; // Made createdAt non-optional as Firestore will always return it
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
export const addStudent = async (studentData: { name: string; group: string }): Promise<void> => {
    try {
        const accessCode = generateAccessCode();
        await addDoc(collection(db, 'students'), {
            ...studentData,
            accessCode: accessCode,
            createdAt: serverTimestamp(),
        });
    } catch (error) {
        console.error("Error adding document: ", error);
        throw new Error("Could not add student to the database.");
    }
};

// Get all students from Firestore, ordered by creation date
export const getStudents = async (): Promise<Student[]> => {
    const studentsRef = collection(db, 'students');
    const q = query(studentsRef, orderBy("createdAt", "desc"));
    const querySnapshot = await getDocs(q);
    const students: Student[] = [];
    querySnapshot.forEach((doc) => {
        students.push({ id: doc.id, ...doc.data() } as Student);
    });
    return students;
};

// Delete a student from Firestore
export const deleteStudent = async (studentId: string): Promise<void> => {
    const studentDoc = doc(db, 'students', studentId);
    await deleteDoc(studentDoc);
};

// Get a single student by their access code
export const getStudentByAccessCode = async (accessCode: string): Promise<(Student & { id: string }) | null> => {
    const studentsRef = collection(db, 'students');
    const q = query(studentsRef, where('accessCode', '==', accessCode), limit(1));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
        return null;
    }

    const studentDoc = querySnapshot.docs[0];
    return { id: studentDoc.id, ...studentDoc.data() } as (Student & { id: string });
}
