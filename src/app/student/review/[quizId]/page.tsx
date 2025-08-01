
'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Loader2, ArrowLeft, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { getQuizQuestions } from '@/services/quiz-questions';
import type { Question } from '@/services/questions';
import { getStudentAttempt, QuizAttempt } from '@/services/quiz-attempts';
import Image from 'next/image';
import { Badge } from '@/components/ui/badge';
import { getCurrentStudent, StudentWithId } from '@/services/auth';

interface ReviewData {
    questions: Question[];
    attempt: QuizAttempt;
}


export default function StudentReviewPage({ params }: { params: { quizId: string } }) {
    const { quizId } = params;
    const router = useRouter();
    const { toast } = useToast();
    
    const [student, setStudent] = useState<StudentWithId | null>(null);
    const [loading, setLoading] = useState(true);
    const [reviewData, setReviewData] = useState<ReviewData | null>(null);

     useEffect(() => {
        const currentStudent = getCurrentStudent();
        if (!currentStudent) {
            router.replace('/');
        } else {
            setStudent(currentStudent);
        }
    }, [router]);

    const fetchReviewData = useCallback(async (studentId: string) => {
        setLoading(true);
        try {
            const [questions, attempt] = await Promise.all([
                getQuizQuestions(quizId),
                getStudentAttempt(studentId, quizId),
            ]);

            if (!attempt) {
                toast({ title: "خطأ", description: "لم يتم العثور على محاولة لهذا الاختبار.", variant: "destructive" });
                router.push('/student/quizzes');
                return;
            }
            
            if (questions.length === 0) {
                 toast({ title: "خطأ", description: "لم يتم العثور على أسئلة لهذا الاختبار.", variant: "destructive" });
                router.push('/student/quizzes');
                return;
            }

            setReviewData({ questions, attempt });

        } catch (error) {
            console.error(error);
            toast({ title: "خطأ", description: "فشل في تحميل بيانات المراجعة.", variant: "destructive" });
            router.push('/student/quizzes');
        } finally {
            setLoading(false);
        }
    }, [quizId, router, toast]);

    useEffect(() => {
        if (student) {
            fetchReviewData(student.id);
        }
    }, [student, fetchReviewData]);

     if (loading || !student) {
        return (
            <div className="flex h-screen items-center justify-center">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <p className="ml-4 text-lg">جارٍ تحميل المراجعة...</p>
            </div>
        );
    }
    
    if (!reviewData) {
        return (
            <div className="flex h-screen items-center justify-center">
                 <Alert variant="destructive" className="max-w-md">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertTitle>خطأ في تحميل المراجعة</AlertTitle>
                    <AlertDescription>
                        تعذر تحميل بيانات المراجعة. الرجاء المحاولة مرة أخرى أو العودة لقائمة الاختبارات.
                        <Button variant="link" onClick={() => router.push('/student/quizzes')} className="p-0 h-auto mt-2">العودة للاختبارات</Button>
                    </AlertDescription>
                </Alert>
            </div>
        )
    }

    const { questions, attempt } = reviewData;

    return (
        <div className="mx-auto max-w-4xl p-4 space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="font-headline text-2xl">مراجعة الإجابات</CardTitle>
                    <div className="flex justify-between items-center text-sm text-muted-foreground">
                        <span>نتيجة الاختبار</span>
                        <Badge className="text-lg font-bold">{attempt.score}%</Badge>
                    </div>
                </CardHeader>
            </Card>

            <div className="space-y-4">
                {questions.map((question, index) => {
                    const studentAnswer = attempt.answers[question.id];
                    const isCorrect = studentAnswer === question.answer;

                    return (
                        <Card key={question.id}>
                            <CardHeader>
                                <p className="font-semibold">{index + 1} - {question.text}</p>
                                {question.imageUrl && (
                                    <div className="flex justify-center p-2">
                                        <Image src={question.imageUrl} alt="صورة السؤال" width={200} height={200} className="max-h-[200px] w-auto rounded-lg object-contain" />
                                    </div>
                                )}
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {question.choices.map((choice, choiceIndex) => {
                                    const isStudentChoice = choice.value === studentAnswer;
                                    const isCorrectChoice = choice.value === question.answer;
                                    let choiceStyle = "border";

                                    if (isCorrectChoice) {
                                        choiceStyle = "border-green-500 bg-green-500/10";
                                    } else if (isStudentChoice && !isCorrect) {
                                        choiceStyle = "border-destructive bg-destructive/10";
                                    }
                                    
                                    return (
                                        <div key={choiceIndex} className={`flex items-center space-x-3 space-x-reverse rounded-lg p-3 ${choiceStyle}`}>
                                            {isCorrectChoice && <CheckCircle className="h-5 w-5 text-green-500" />}
                                            {isStudentChoice && !isCorrect && <XCircle className="h-5 w-5 text-destructive" />}
                                            {!isStudentChoice && !isCorrectChoice && <div className="w-5 h-5" />}

                                            <div className="flex-1">
                                                {choice.type === 'text' ? (
                                                    <span>{choice.value}</span>
                                                ) : (
                                                     <Image src={choice.value} alt={`خيار ${choiceIndex+1}`} width={100} height={100} className="rounded-md object-contain" />
                                                )}
                                            </div>
                                        </div>
                                    )
                                })}

                                {question.explanation && (
                                     <div className="mt-4 rounded-md border border-dashed border-primary/50 bg-primary/10 p-3 text-sm">
                                        <p className="font-semibold text-primary">شرح الإجابة:</p>
                                        <p className="text-muted-foreground mt-1">{question.explanation}</p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    )
                })}
            </div>
             <CardFooter>
                <Button asChild className="w-full">
                    <Link href="/student/quizzes">
                        <ArrowLeft className="ml-2 h-4 w-4" />
                        العودة إلى قائمة الاختبارات
                    </Link>
                </Button>
            </CardFooter>
        </div>
    );
}
