
'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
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
import type { Quiz } from '@/services/curriculum';
import type { Question } from '@/services/questions';
import Image from 'next/image';
import { addQuizAttempt } from '@/services/quiz-attempts';
import { getCurrentStudent, StudentWithId } from '@/services/auth';
import { Badge } from '@/components/ui/badge';

interface FullQuizData extends Quiz {
    questions: Question[];
}

export default function StudentQuizPage({ params }: { params: { quizId: string } }) {
    const { quizId } = params;
    const router = useRouter();
    const { toast } = useToast();
    const timerRef = useRef<NodeJS.Timeout | null>(null);

    const [loading, setLoading] = useState(true);
    const [student, setStudent] = useState<StudentWithId | null>(null);
    const [quizData, setQuizData] = useState<FullQuizData | null>(null);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [answers, setAnswers] = useState<Record<string, string>>({});
    const [selectedChoice, setSelectedChoice] = useState<string | undefined>(undefined);
    const [timeLeft, setTimeLeft] = useState<number | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        const currentStudent = getCurrentStudent();
        if (!currentStudent) {
            router.replace('/');
        } else {
            setStudent(currentStudent);
        }
    }, [router]);


    const handleSubmitQuiz = useCallback(async (finalAnswers: Record<string, string>) => {
        setIsSubmitting(true);
        if (!quizData || !student) return;

        // Calculate score
        let correctAnswers = 0;
        quizData.questions.forEach(q => {
            if (finalAnswers[q.id] === q.answer) {
                correctAnswers++;
            }
        });
        const score = Math.round((correctAnswers / quizData.questions.length) * 100);

        try {
            await addQuizAttempt(student.id, quizId, score, finalAnswers);
             toast({
                title: "اكتمل الاختبار!",
                description: `لقد حصلت على درجة ${score}%. سيتم توجيهك الآن.`,
            });
            setTimeout(() => {
                router.push(`/student/dashboard`); 
            }, 2000);
        } catch (error) {
            console.error("Failed to submit quiz", error);
            toast({ title: "خطأ", description: "فشل في تسجيل نتيجة الاختبار.", variant: "destructive" });
            setIsSubmitting(false);
        }
    }, [quizData, quizId, router, toast, student]);

    const handleNextQuestion = useCallback(() => {
        if (isSubmitting) return;
        
        // Timeout with no answer is an empty answer
        const currentQuestionId = quizData!.questions[currentQuestionIndex].id;
        const finalAnswers = { ...answers };
        if(selectedChoice !== undefined){
             finalAnswers[currentQuestionId] = selectedChoice;
        }


        // Save current answer
        setAnswers(finalAnswers);
        
        const isLastQuestion = currentQuestionIndex === quizData!.questions.length - 1;

        if (isLastQuestion) {
            handleSubmitQuiz(finalAnswers);
        } else {
            setCurrentQuestionIndex(prev => prev + 1);
            setSelectedChoice(undefined); // Reset choice for next question
            
            // If timing is per question, reset the timer for the new question
            if (quizData?.timing?.type === 'perQuestion' && quizData.timing.timePerQuestion) {
                setTimeLeft(quizData.timing.timePerQuestion);
            }
        }
    }, [currentQuestionIndex, quizData, selectedChoice, answers, isSubmitting, handleSubmitQuiz]);
    
    const fetchQuizData = useCallback(async () => {
        setLoading(true);
        try {
            const questions = await getQuizQuestions(quizId);

            if (questions.length === 0) {
                toast({ title: "خطأ", description: "لم يتم العثور على أسئلة لهذا الاختبار.", variant: "destructive" });
                router.push('/student/dashboard');
                return;
            }

            const firstQuestion = questions[0];
            let qDocRef;

            // All questions in a quiz should belong to the same lesson/chapter
            if (firstQuestion.chapterId && firstQuestion.lessonId) {
                qDocRef = doc(db, 'curriculum', firstQuestion.chapterId, 'lessons', firstQuestion.lessonId, 'quizzes', quizId);
            } else {
                 toast({ title: "خطأ", description: "بيانات السؤال غير كاملة.", variant: "destructive" });
                 router.push('/student/dashboard');
                 return;
            }
            
            const quizSnap = await getDoc(qDocRef);
            
            if(!quizSnap.exists()){
                toast({ title: "خطأ", description: "لم يتم العثور على الاختبار.", variant: "destructive" });
                router.push('/student/dashboard');
                return;
            }

            const fullQuizData = { ...quizSnap.data() as Quiz, questions: questions };
            setQuizData(fullQuizData);

            if (fullQuizData.timing?.type === 'total' && fullQuizData.timing.totalTime) {
                setTimeLeft(fullQuizData.timing.totalTime * 60);
            } else if (fullQuizData.timing?.type === 'perQuestion' && fullQuizData.timing.timePerQuestion) {
                 setTimeLeft(fullQuizData.timing.timePerQuestion);
            }

        } catch (error) {
            console.error(error);
            toast({ title: "خطأ", description: "فشل في تحميل الاختبار.", variant: "destructive" });
            router.push('/student/dashboard');
        } finally {
            setLoading(false);
        }
    }, [quizId, router, toast]);

    useEffect(() => {
        if(student) {
            fetchQuizData();
        }
    }, [student, fetchQuizData]);

    // Timer useEffect
    useEffect(() => {
        if (timeLeft === 0) {
            handleNextQuestion();
            return;
        }

        if (!timeLeft || loading || isSubmitting) {
             if (timerRef.current) clearInterval(timerRef.current);
            return;
        }

        timerRef.current = setInterval(() => {
            setTimeLeft((prevTime) => (prevTime ? prevTime - 1 : 0));
        }, 1000);

        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [loading, isSubmitting, timeLeft, handleNextQuestion]);

    if (loading || !student) {
        return (
            <div className="flex h-screen items-center justify-center">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <p className="mr-4 text-lg">جارٍ تحميل الاختبار...</p>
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
    
    const formatTime = (totalSeconds: number | null) => {
        if (totalSeconds === null) return '--:--';
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }

    return (
        <div className="mx-auto max-w-4xl p-4">
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle className="font-headline text-2xl">{quizData.title}</CardTitle>
                        <div className="flex items-center gap-2 rounded-full bg-secondary px-3 py-1 text-sm font-medium">
                            <Clock className="h-4 w-4" />
                            <span>{formatTime(timeLeft)}</span>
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
                        <div className="flex items-center gap-2">
                             <p className="text-lg font-semibold text-right">{currentQuestion.serialId} - {currentQuestion.text}</p>
                              {currentQuestion.questionType === 'composite' && <Badge variant="secondary">مركب</Badge>}
                        </div>
                        
                         {currentQuestion.questionType === 'composite' && currentQuestion.subQuestions && (
                            <ul className="list-decimal list-inside space-y-2 my-4 pr-6 bg-muted/50 p-4 rounded-md">
                                {currentQuestion.subQuestions.map((sq, i) => (
                                <li key={i}>{sq.text}</li>
                                ))}
                            </ul>
                        )}

                         {currentQuestion.imageUrl && (
                             <div className="flex justify-center p-4">
                                <Image src={currentQuestion.imageUrl} alt="صورة السؤال" width={300} height={300} className="max-h-[300px] w-auto rounded-lg object-contain" />
                             </div>
                         )}
                         <RadioGroup 
                            value={selectedChoice}
                            onValueChange={setSelectedChoice}
                            className="space-y-3"
                            disabled={isSubmitting}
                         >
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
                        <ArrowRight className="ml-2 h-4 w-4" />
                        السابق
                    </Button>
                    <Button onClick={handleNextQuestion} disabled={!selectedChoice || isSubmitting}>
                         {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {currentQuestionIndex === quizData.questions.length - 1 ? 'إنهاء الاختبار' : 'التالي'}
                        <ArrowLeft className="mr-2 h-4 w-4" />
                    </Button>
                </CardFooter>
            </Card>
        </div>
    );
}
