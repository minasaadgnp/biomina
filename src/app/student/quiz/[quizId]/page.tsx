
'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Loader2, ArrowRight, ArrowLeft, Clock, AlertTriangle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { getQuizQuestions } from '@/services/quiz-questions';
import type { Quiz, QuizWithContext } from '@/services/curriculum';
import type { Question } from '@/services/questions';
import Image from 'next/image';

interface FullQuizData extends Quiz {
    questions: Question[];
}

export default function StudentQuizPage({ params }: { params: { quizId: string } }) {
    const { quizId } = params;
    const router = useRouter();
    const { toast } = useToast();

    const [loading, setLoading] = useState(true);
    const [quizData, setQuizData] = useState<FullQuizData | null>(null);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

    const fetchQuizData = useCallback(async () => {
        setLoading(true);
        try {
            // Note: We need a more robust way to get quiz details without knowing chapter/lesson IDs.
            // For now, we'll fetch questions and assume we can get quiz details from one of them.
            // This is a temporary solution.
            const questions = await getQuizQuestions(quizId);

            if (questions.length === 0) {
                toast({ title: "خطأ", description: "لم يتم العثور على أسئلة لهذا الاختبار.", variant: "destructive" });
                router.push('/student/dashboard');
                return;
            }

            // Fetch quiz details from the first question's context (not ideal, but works for now)
            const firstQuestion = questions[0];
            const qDocRef = doc(db, 'curriculum', firstQuestion.chapterId, 'lessons', firstQuestion.lessonId, 'quizzes', quizId);
            const quizSnap = await getDoc(qDocRef);
            
            if(!quizSnap.exists()){
                toast({ title: "خطأ", description: "لم يتم العثور على الاختبار.", variant: "destructive" });
                router.push('/student/dashboard');
                return;
            }

            setQuizData({
                ...quizSnap.data() as Quiz,
                questions: questions
            });

        } catch (error) {
            console.error(error);
            toast({ title: "خطأ", description: "فشل في تحميل الاختبار.", variant: "destructive" });
            router.push('/student/dashboard');
        } finally {
            setLoading(false);
        }
    }, [quizId, router, toast]);

    useEffect(() => {
        fetchQuizData();
    }, [fetchQuizData]);

    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <p className="ml-4 text-lg">جارٍ تحميل الاختبار...</p>
            </div>
        );
    }
    
    if (!quizData) {
        return (
            <div className="flex h-screen items-center justify-center">
                 <Alert variant="destructive" className="max-w-md">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertTitle>خطأ في تحميل الاختبار</AlertTitle>
                    <AlertDescription>
                        تعذر تحميل بيانات الاختبار. الرجاء المحاولة مرة أخرى أو العودة للوحة التحكم.
                        <Button variant="link" onClick={() => router.push('/student/dashboard')} className="p-0 h-auto mt-2">العودة للوحة التحكم</Button>
                    </AlertDescription>
                </Alert>
            </div>
        )
    }

    const currentQuestion = quizData.questions[currentQuestionIndex];
    const progress = ((currentQuestionIndex + 1) / quizData.questions.length) * 100;


    return (
        <div className="mx-auto max-w-4xl p-4">
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle className="font-headline text-2xl">{quizData.title}</CardTitle>
                        <div className="flex items-center gap-2 rounded-full bg-secondary px-3 py-1 text-sm font-medium">
                            <Clock className="h-4 w-4" />
                            <span>--:--</span>
                        </div>
                    </div>
                    <div className="mt-4">
                        <Progress value={progress} />
                        <p className="mt-2 text-center text-sm text-muted-foreground">
                            السؤال {currentQuestionIndex + 1} من {quizData.questions.length}
                        </p>
                    </div>
                </CardHeader>
                <CardContent className="min-h-[300px]">
                    <div className="space-y-4">
                         <p className="text-lg font-semibold">{currentQuestion.text}</p>
                         {currentQuestion.imageUrl && (
                             <div className="flex justify-center p-4">
                                <Image src={currentQuestion.imageUrl} alt="صورة السؤال" width={300} height={300} className="max-h-[300px] w-auto rounded-lg object-contain" />
                             </div>
                         )}
                         <RadioGroup className="space-y-3">
                             {currentQuestion.choices.map((choice, index) => (
                                <div key={index} className="flex items-center space-x-3 space-x-reverse rounded-lg border p-4 has-[:checked]:bg-primary/10 has-[:checked]:border-primary">
                                    <RadioGroupItem value={choice.value} id={`choice-${index}`} />
                                    <Label htmlFor={`choice-${index}`} className="flex-1 cursor-pointer">
                                        {choice.type === 'text' ? (
                                            <span className="text-base">{choice.value}</span>
                                        ) : (
                                            <Image src={choice.value} alt={`خيار ${index+1}`} width={150} height={150} className="rounded-md object-contain" />
                                        )}
                                    </Label>
                                </div>
                             ))}
                         </RadioGroup>
                    </div>
                </CardContent>
                <CardFooter className="flex justify-between">
                    <Button variant="outline" disabled>
                        <ArrowRight className="mr-2 h-4 w-4" />
                        السابق
                    </Button>
                    <Button disabled>
                        التالي
                        <ArrowLeft className="ml-2 h-4 w-4" />
                    </Button>
                </CardFooter>
            </Card>
        </div>
    );
}
