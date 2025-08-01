
'use client';

import type { Student } from './students';

export type StudentWithId = Student & { id: string };

const STUDENT_KEY = 'bioexam_student';

export const setCurrentStudent = (student: StudentWithId): void => {
    if (typeof window !== 'undefined') {
        localStorage.setItem(STUDENT_KEY, JSON.stringify(student));
    }
};

export const getCurrentStudent = (): StudentWithId | null => {
    if (typeof window !== 'undefined') {
        const studentData = localStorage.getItem(STUDENT_KEY);
        if (studentData) {
            return JSON.parse(studentData);
        }
    }
    return null;
};

export const clearCurrentStudent = (): void => {
    if (typeof window !== 'undefined') {
        localStorage.removeItem(STUDENT_KEY);
    }
};
