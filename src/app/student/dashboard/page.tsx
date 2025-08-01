
'use client';
import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle, Clock, FileText, Loader2 } from 'lucide-react';
import { getAllQuizzes, QuizWithContext } from '@/services/curriculum';
import { useToast } from '@/hooks/use-toast';
import { format, isPast } from 'date-fns';
import { getQuizQuestions } from '@/services/quiz-questions';
import Link from 'next/link';
import { getCompletedQuizIds } from '@/services/quiz-attempts';
import { getCurrentStudent, StudentWithId } from '@/services/auth';
import { useRouter } from 'next/navigation';


interface QuizWithQuestionCount extends QuizWithContext {
    questionCount: number;
}

export default function StudentDashboardPage() {
    const [activeQuizzes, setActiveQuizzes] = useState<QuizWithQuestionCount[]>([]);
    const [loading, setLoading] = useState(true);
    const [student, setStudent] = useState<StudentWithId | null>(null);
    const { toast } = useToast();
    const router = useRouter();

    useEffect(() => {
        const currentStudent = getCurrentStudent();
        if (!currentStudent) {
            router.push('/');
        } else {
            setStudent(currentStudent);
        }
    }, [router]);

    const fetchActiveQuizzes = useCallback(async (studentId: string) => {
        setLoading(true);
        try {
            const [allQuizzes, completedQuizIds] = await Promise.all([
                getAllQuizzes(),
                getCompletedQuizIds(studentId)
            ]);
            
            const quizzesWithCounts = await Promise.all(allQuizzes.map(async (quiz) => {
                const questions = await getQuizQuestions(quiz.id);
                return { ...quiz, questionCount: questions.length };
            }));

            // Filter out quizzes that are completed or past their due date
            const filteredQuizzes = quizzesWithCounts.filter(quiz => {
                if (completedQuizIds.has(quiz.id)) return false; // Already completed
                if (!quiz.dueDate) return false; // Must have a due date
                const dueDate = (quiz.dueDate as any).toDate ? (quiz.dueDate as any).toDate() : new Date(quiz.dueDate);
                return !isPast(dueDate);
            });
            setActiveQuizzes(filteredQuizzes);
        } catch (error) {
             console.error("Failed to fetch quizzes:", error);
             toast({ title: 'خطأ', description: 'فشل في تحميل الاختبارات النشطة.', variant: 'destructive'});
        } finally {
            setLoading(false);
        }
    }, [toast]);
    
    useEffect(() => {
        if (student) {
            fetchActiveQuizzes(student.id);
        }
    }, [student, fetchActiveQuizzes]);

    const calculateTotalTime = (quiz: QuizWithQuestionCount) => {
        if (!quiz.timing) return 'غير محدد';
        if (quiz.timing.type === 'total' && quiz.timing.totalTime) {
            return `${quiz.timing.totalTime} دقيقة`;
        }
        if (quiz.timing.type === 'perQuestion' && quiz.timing.timePerQuestion && quiz.questionCount > 0) {
            const totalSeconds = quiz.questionCount * quiz.timing.timePerQuestion;
            const totalMinutes = Math.ceil(totalSeconds / 60);
            return `~${totalMinutes} دقيقة`;
        }
        return 'غير محدد';
    };


  return (
    <div className="space-y-6">
        <div>
            <h2 className="text-2xl font-headline font-semibold mb-4">الاختبارات النشطة</h2>
            <div className='space-y-4'>
                {loading || !student ? (
                    <Card className="flex justify-center items-center h-48 rounded-lg border border-dashed">
                        <Loader2 className="h-8 w-8 animate-spin" />
                        <p className="ml-2">جارٍ تحميل الاختبارات...</p>
                    </Card>
                ) : activeQuizzes.length === 0 ? (
                    <Card className='text-center p-8 border-dashed'>
                        <CardContent>
                            <CheckCircle className='w-12 h-12 mx-auto text-green-400' />
                            <h3 className="mt-4 text-lg font-semibold">لا توجد اختبارات نشطة!</h3>
                            <p className="mt-2 text-sm text-muted-foreground">
                                أنت على اطلاع دائم. لا توجد اختبارات متاحة في الوقت الحالي.
                            </p>
                        </CardContent>
                    </Card>
                ) : (
                    activeQuizzes.map(quiz => (
                        <Card key={quiz.id}>
                            <CardHeader>
                                <CardTitle className='text-lg'>{quiz.title}</CardTitle>
                                <CardDescription>{quiz.chapterTitle} / {quiz.lessonTitle}</CardDescription>
                            </CardHeader>
                            <CardContent className='flex items-center gap-6 text-sm text-muted-foreground'>
                                <div className='flex items-center gap-2'><FileText className='w-4 h-4'/> {quiz.questionCount} سؤال</div>
                                <div className='flex items-center gap-2'><Clock className='w-4 h-4'/> {calculateTotalTime(quiz)}</div>
                                <div className='flex items-center gap-2'><CheckCircle className='w-4 h-4'/> ينتهي في: {format((quiz.dueDate as any).toDate(), 'PPP')}</div>
                            </CardContent>
                            <CardFooter>
                                <Button asChild>
                                    <Link href={`/student/quiz/${quiz.id}`}>ابدأ الاختبار</Link>
                                </Button>
                            </CardFooter>
                        </Card>
                    ))
                )}
            </div>
        </div>
    </div>
  );
}
