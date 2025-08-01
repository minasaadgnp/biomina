
'use client';

import { db, storage } from '@/lib/firebase';
import {
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

export interface Badge {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  linkedQuizId?: string;
  createdAt: Timestamp;
}

export interface NewBadgeData {
    name: string;
    description: string;
    imageFile: File;
    linkedQuizId?: string;
}

/**
 * Uploads an image file to Firebase Storage.
 * @param file The image file to upload.
 * @returns A promise that resolves to the download URL of the uploaded image.
 */
const uploadBadgeImage = async (file: File): Promise<string> => {
    const storageRef = ref(storage, `badges/${Date.now()}_${file.name}`);
    const snapshot = await uploadBytes(storageRef, file);
    const downloadURL = await getDownloadURL(snapshot.ref);
    return downloadURL;
};


/**
 * Adds a new badge to the database.
 * @param data The data for the new badge.
 * @returns A promise that resolves when the badge is added.
 */
export const addBadge = async (data: NewBadgeData): Promise<void> => {
  const imageUrl = await uploadBadgeImage(data.imageFile);

  const badgeData: Omit<Badge, 'id' | 'createdAt'> & { createdAt: any } = {
    name: data.name,
    description: data.description,
    imageUrl: imageUrl,
    createdAt: serverTimestamp(),
  };

  // Only include linkedQuizId if it's a non-empty string and not the placeholder
  if (data.linkedQuizId && data.linkedQuizId !== 'no-quiz') {
    badgeData.linkedQuizId = data.linkedQuizId;
  }

  const badgesRef = collection(db, 'badges');
  await addDoc(badgesRef, badgeData);
};


/**
 * Gets all badges from the database, ordered by creation date.
 * @returns A promise that resolves to an array of Badge objects.
 */
export const getBadges = async (): Promise<Badge[]> => {
  const badgesRef = collection(db, 'badges');
  const q = query(badgesRef, orderBy('createdAt', 'desc'));
  const querySnapshot = await getDocs(q);
  
  return querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
  })) as Badge[];
};
