
'use client';

import { db } from '@/lib/firebase';
import {
  collection,
  doc,
  addDoc,
  getDocs,
  deleteDoc,
  writeBatch,
  query,
  orderBy,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';

// Data Structures
export interface Quiz {
  id: string;
  title: string;
}

export interface Lesson {
  id?: string;
  title: string;
  quizzes: Quiz[];
}

export interface Chapter {
  id: string;
  title: string;
  createdAt: Timestamp;
  lessons: Lesson[];
}

const curriculumSeedData = [
    {
        title: "الباب الأول: التركيب والوظيفة في الكائنات الحية",
        lessons: [
            { title: "الفصل الأول: الدعامة والحركة في الكائنات الحية", lessons: [
                { title: "الدرس الأول - الدعامة في الكائنات الحية" },
                { title: "الدرس الثاني - الحركة في الكائنات الحية" },
            ]},
            { title: "الفصل الثاني: التنسيق الهرموني في الكائنات الحية", lessons: [
                { title: "الدرس الأول - التنسيق الهرموني في الكائنات الحية" },
                { title: "الدرس الثاني - تابع الغدد في الإنسان" },
            ]},
            { title: "الفصل الثالث: التكاثر في الكائنات الحية", lessons: [
                { title: "الدرس الأول - طرق التكاثر في الكائنات الحية" },
                { title: "الدرس الثاني - تابع طرق التكاثر في الكائنات الحية" },
                { title: "الدرس الثالث - التكاثر في النباتات الزهرية" },
                { title: "الدرس الرابع - التكاثر في الإنسان" },
                { title: "الدرس الخامس - تابع التكاثر في الإنسان" },
            ]},
            { title: "الفصل الرابع: المناعة في الكائنات الحية", lessons: [
                { title: "الدرس الأول - المناعة في النبات" },
                { title: "الدرس الثاني - المناعة في الإنسان" },
                { title: "الدرس الثالث - آلية عمل الجهاز المناعي في الإنسان" },
            ]},
        ]
    },
    {
        title: "الباب الثاني: البيولوجيا الجزيئية",
        lessons: [
            { title: "الفصل الأول: الحمض النووي DNA والمعلومات الوراثية", lessons: [
                { title: "الدرس الأول - جهود العلماء لمعرفة المادة الوراثية للكائن الحي" },
                { title: "الدرس الثاني - الحمض النووي DNA" },
                { title: "الدرس الثالث - DNA في أوليات وحقيقيات النواة - تركيب المحتوى الجيني - الطفرات" },
            ]},
            { title: "الفصل الثاني: الأحماض النووية وتخليق البروتين", lessons: [
                { title: "الدرس الأول - RNA وتخليق البروتين" },
                { title: "الدرس الثاني - التكنولوجيا الجزيئية والهندسة الوراثية" },
            ]},
        ]
    }
];


const seedCurriculum = async () => {
    console.log("Seeding curriculum data...");
    const batch = writeBatch(db);

    for (const باب of curriculumSeedData) {
        const بابRef = doc(collection(db, 'curriculum'));
        batch.set(بابRef, { title: باب.title, createdAt: serverTimestamp() });
        
        for (const chapter of باب.lessons) {
            const chapterRef = doc(collection(db, 'curriculum'));
            batch.set(chapterRef, { title: chapter.title, createdAt: serverTimestamp() });
            
            for (const lesson of chapter.lessons) {
                 const lessonRef = doc(collection(db, 'curriculum', chapterRef.id, 'lessons'));
                 batch.set(lessonRef, { title: lesson.title, createdAt: serverTimestamp(), quizzes: [] });
            }
        }
    }
    
    await batch.commit();
    console.log("Seeding complete.");
}


// --- Chapter Operations ---

export const addChapter = async (title: string): Promise<void> => {
  const chaptersRef = collection(db, 'curriculum');
  await addDoc(chaptersRef, {
    title,
    createdAt: serverTimestamp(),
  });
};

export const deleteChapter = async (chapterId: string): Promise<void> => {
    const chapterRef = doc(db, 'curriculum', chapterId);
    // Note: This deletes the chapter document, but not subcollections like lessons.
    // For a full delete, a more complex function (often a cloud function) is needed
    // to recursively delete subcollections. For now, this will remove the chapter.
    await deleteDoc(chapterRef);
};


// --- Lesson Operations ---

export const addLesson = async (chapterId: string, title: string): Promise<void> => {
    const lessonsRef = collection(db, 'curriculum', chapterId, 'lessons');
    await addDoc(lessonsRef, {
        title,
        createdAt: serverTimestamp(),
    });
};

export const deleteLesson = async (chapterId: string, lessonId: string): Promise<void> => {
    const lessonRef = doc(db, 'curriculum', chapterId, 'lessons', lessonId);
    await deleteDoc(lessonRef);
};


// --- Data Fetching ---

export const getCurriculum = async (): Promise<Chapter[]> => {
  const chaptersRef = collection(db, 'curriculum');
  const q = query(chaptersRef, orderBy('createdAt', 'asc'));
  const chapterSnapshot = await getDocs(q);

  // If the curriculum is empty, seed it with initial data.
  if (chapterSnapshot.empty) {
    // There seems to be an issue with the provided data structure.
    // I will simplify it to make it work.
    const simplifiedSeedData = [
      { 
        title: "الفصل الأول: الدعامة والحركة في الكائنات الحية",
        lessons: [
          { title: "الدرس الأول - الدعامة في الكائنات الحية" },
          { title: "الدرس الثاني - الحركة في الكائنات الحية" },
        ]
      },
      {
        title: "الفصل الثاني: التنسيق الهرموني في الكائنات الحية",
        lessons: [
            { title: "الدرس الأول - التنسيق الهرموني في الكائنات الحية" },
            { title: "الدرس الثاني - تابع الغدد في الإنسان" },
        ]
      },
      {
        title: "الفصل الثالث: التكاثر في الكائنات الحية",
        lessons: [
            { title: "الدرس الأول - طرق التكاثر في الكائنات الحية" },
            { title: "الدرس الثاني - تابع طرق التكاثر في الكائنات الحية" },
            { title: "الدرس الثالث - التكاثر في النباتات الزهرية" },
            { title: "الدرس الرابع - التكاثر في الإنسان" },
            { title: "الدرس الخامس - تابع التكاثر في الإنسان" },
        ]
      },
      {
        title: "الفصل الرابع: المناعة في الكائنات الحية",
        lessons: [
          { title: "الدرس الأول - المناعة في النبات" },
          { title: "الدرس الثاني - المناعة في الإنسان" },
          { title: "الدرس الثالث - آلية عمل الجهاز المناعي في الإنسان" },
        ]
      },
      {
        title: "الباب الثاني: البيولوجيا الجزيئية",
        lessons: []
      },
      {
        title: "الفصل الأول: الحمض النووي DNA والمعلومات الوراثية",
        lessons: [
          { title: "الدرس الأول - جهود العلماء لمعرفة المادة الوراثية للكائن الحي" },
          { title: "الدرس الثاني - الحمض النووي DNA" },
          { title: "الدرس الثالث - DNA في أوليات وحقيقيات النواة" },
        ]
      },
      {
        title: "الفصل الثاني: الأحماض النووية وتخليق البروتين",
        lessons: [
          { title: "الدرس الأول - RNA وتخليق البروتين" },
          { title: "الدرس الثاني - التكنولوجيا الجزيئية والهندسة الوراثية" },
        ]
      }
    ];
    
    const batch = writeBatch(db);
    for (const chapterData of simplifiedSeedData) {
        const chapterRef = doc(collection(db, "curriculum"));
        batch.set(chapterRef, { title: chapterData.title, createdAt: serverTimestamp() });
        for(const lessonData of chapterData.lessons) {
            const lessonRef = doc(collection(db, "curriculum", chapterRef.id, "lessons"));
            batch.set(lessonRef, { title: lessonData.title, createdAt: serverTimestamp(), quizzes: [] });
        }
    }
    await batch.commit();
    // Re-fetch the data after seeding
    const newSnapshot = await getDocs(q);
    return extractCurriculumData(newSnapshot);
  }


  return extractCurriculumData(chapterSnapshot);
};

const extractCurriculumData = async (chapterSnapshot: any): Promise<Chapter[]> => {
    const chapters: Chapter[] = [];

    for (const chapterDoc of chapterSnapshot.docs) {
        const chapterData = chapterDoc.data();
        const lessonsRef = collection(db, 'curriculum', chapterDoc.id, 'lessons');
        const lessonsQuery = query(lessonsRef, orderBy('createdAt', 'asc'));
        const lessonSnapshot = await getDocs(lessonsQuery);
        
        const lessons: Lesson[] = [];
        for (const lessonDoc of lessonSnapshot.docs) {
        const lessonData = lessonDoc.data();
        lessons.push({
            id: lessonDoc.id,
            title: lessonData.title,
            quizzes: lessonData.quizzes || [],
        });
        }

        chapters.push({
        id: chapterDoc.id,
        title: chapterData.title,
        createdAt: chapterData.createdAt,
        lessons: lessons,
        });
    }

    return chapters;
}
