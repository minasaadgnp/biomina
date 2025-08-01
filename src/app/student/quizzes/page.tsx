
'use client';

import { useState, useEffect, useCallback } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Clock, FileText, CheckCircle, Calendar, Loader2, Lock } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { getAllQuizzes, QuizWithContext } from '@/services/curriculum';
import { getQuizQuestions } from '@/services/quiz-questions';
import { isPast, format } from 'date-fns';
import Link from 'next/link';
import { getStudentAttempts, QuizAttempt } from '@/services/quiz-attempts';
import { getCurrentStudent, StudentWithId } from '@/services/auth';
import { useRouter } from 'next/navigation';

interface QuizWithQuestionCount extends QuizWithContext {
    questionCount: number;
}

export default function StudentQuizzesPage() {
    const [loading, setLoading] = useState(true);
    const [student, setStudent] = useState<StudentWithId | null>(null);
    const [availableQuizzes, setAvailableQuizzes] = useState<QuizWithQuestionCount[]>([]);
    const [completedQuizzes, setCompletedQuizzes] = useState<(QuizWithQuestionCount & { attempt: QuizAttempt })[]>([]);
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

    const fetchQuizzesData = useCallback(async (studentId: string) => {
        setLoading(true);
        try {
            const [allQuizzes, studentAttempts] = await Promise.all([
                getAllQuizzes(),
                getStudentAttempts(studentId)
            ]);

            const attemptsMap = new Map<string, QuizAttempt>();
            studentAttempts.forEach(attempt => attemptsMap.set(attempt.quizId, attempt));
            
            const quizzesWithCounts = await Promise.all(allQuizzes.map(async (quiz) => {
                const questions = await getQuizQuestions(quiz.id);
                return { ...quiz, questionCount: questions.length };
            }));

            const available: QuizWithQuestionCount[] = [];
            const completed: (QuizWithQuestionCount & { attempt: QuizAttempt })[] = [];

            quizzesWithCounts.forEach(quiz => {
                const attempt = attemptsMap.get(quiz.id);
                if (attempt) {
                    completed.push({ ...quiz, attempt });
                } else {
                    const dueDate = quiz.dueDate ? ((quiz.dueDate as any).toDate ? (quiz.dueDate as any).toDate() : new Date(quiz.dueDate as any)) : null;
                    if (dueDate && !isPast(dueDate)) {
                        available.push(quiz);
                    }
                }
            });
            
            setAvailableQuizzes(available);
            setCompletedQuizzes(completed.sort((a,b) => b.attempt.completedAt.toMillis() - a.attempt.completedAt.toMillis()));

        } catch (error) {
            console.error(error);
            toast({
                title: "خطأ",
                description: "فشل في تحميل الاختبارات.",
                variant: "destructive"
            });
        } finally {
            setLoading(false);
        }
    }, [toast]);
    
    useEffect(() => {
        if (student) {
            fetchQuizzesData(student.id);
        }
    }, [student, fetchQuizzesData]);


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

  if (loading || !student) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-10 w-10 animate-spin" />
        <p className="ml-3 text-lg">جارٍ تحميل الاختبارات...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-headline text-3xl font-bold mb-4">اختباراتي</h1>
        <p className="text-muted-foreground">هنا يمكنك العثور على جميع اختباراتك المتاحة والمكتملة.</p>
      </div>
      
      <section>
        <h2 className="text-2xl font-headline font-semibold mb-4">الاختبارات المتاحة</h2>
        {availableQuizzes.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2">
            {availableQuizzes.map(quiz => (
              <Card key={quiz.id}>
                <CardHeader>
                  <CardTitle>{quiz.title}</CardTitle>
                  <CardDescription>{quiz.chapterTitle} / {quiz.lessonTitle}</CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2"><FileText className="w-4 h-4" /> {quiz.questionCount} سؤال</div>
                  <div className="flex items-center gap-2"><Clock className="w-4 h-4" /> {calculateTotalTime(quiz)}</div>
                  <div className="flex items-center gap-2 col-span-2">
                    <Calendar className="w-4 h-4" /> 
                    آخر موعد للتسليم: {quiz.dueDate ? format((quiz.dueDate as any).toDate(), 'PPP') : 'غير محدد'}
                  </div>
                </CardContent>
                <CardFooter>
                  <Button className="w-full" asChild>
                     <Link href={`/student/quiz/${quiz.id}`}>ابدأ الاختبار الآن</Link>
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="flex items-center justify-center p-8 border-dashed">
            <p className="text-muted-foreground">لا توجد اختبارات متاحة في الوقت الحالي.</p>
          </Card>
        )}
      </section>

      <section>
        <h2 className="text-2xl font-headline font-semibold mb-4">الاختبارات المكتملة</h2>
        {completedQuizzes.length > 0 ? (
        <div className="space-y-4">
          {completedQuizzes.map(quiz => (
            <Card key={quiz.id} className="flex flex-col md:flex-row items-center justify-between p-4">
              <div className="flex-grow mb-4 md:mb-0">
                <h3 className="font-semibold text-lg">{quiz.title}</h3>
                <p className="text-sm text-muted-foreground">{quiz.chapterTitle} / {quiz.lessonTitle}</p>
                 <p className="text-sm text-muted-foreground mt-2 flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-400" />
                    أكملت بتاريخ: {quiz.attempt.completedAt ? format(quiz.attempt.completedAt.toDate(), 'PPP') : 'غير معروف'}
                 </p>
              </div>
              <div className="flex items-center gap-4 md:gap-8">
                <div className="text-center">
                  <p className="text-2xl font-bold text-primary">{quiz.attempt.score}%</p>
                  <p className="text-xs text-muted-foreground">الدرجة</p>
                </div>
                 {quiz.allowReview ? (
                    <Button variant="outline" asChild>
                        <Link href={`/student/review/${quiz.id}`}>مراجعة الإجابات</Link>
                    </Button>
                 ) : (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground p-2 rounded-md bg-muted">
                        <Lock className="w-4 h-4" />
                        <span>المراجعة غير متاحة</span>
                    </div>
                 )}
              </div>
            </Card>
          ))}
        </div>
         ) : (
            <Card className="flex items-center justify-center p-8 border-dashed">
                <p className="text-muted-foreground">لم تكمل أي اختبارات بعد.</p>
            </Card>
        )}
      </section>
    </div>
  );
}
