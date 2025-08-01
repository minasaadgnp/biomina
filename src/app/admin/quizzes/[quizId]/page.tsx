
'use client';

import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowRight, Book, ChevronLeft, PlusCircle, Trash2, Loader2, Info } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useToast } from '@/hooks/use-toast';
import { useSearchParams } from 'next/navigation';
import { Question, addQuestion } from '@/services/questions';
import { addQuestionToQuiz, getAvailableQuestions, getQuizQuestions, removeQuestionFromQuiz } from '@/services/quiz-questions';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import Image from 'next/image';
import { QuestionFormDialog } from '@/components/question-form-dialog';
import { getCurriculum, Chapter as CurriculumChapter } from '@/services/curriculum';

export default function ManageQuizPage({ params }: { params: { quizId: string } }) {
    const { quizId } = params;
    const searchParams = useSearchParams();
    const { toast } = useToast();

    const [quiz, setQuiz] = useState<{ title: string, lessonTitle: string, chapterTitle: string } | null>(null);
    const [quizQuestions, setQuizQuestions] = useState<Question[]>([]);
    const [availableQuestions, setAvailableQuestions] = useState<Question[]>([]);
    const [selectedQuestions, setSelectedQuestions] = useState<string[]>([]);
    const [curriculum, setCurriculum] = useState<CurriculumChapter[]>([]);
    
    const [loading, setLoading] = useState(true);
    const [isAddFromBankDialogOpen, setAddFromBankDialogOpen] = useState(false);
    const [isCreateAndAddDialogOpen, setCreateAndAddDialogOpen] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    const chapterId = searchParams.get('chapterId');
    const lessonId = searchParams.get('lessonId');

    const fetchPageData = useCallback(async () => {
        if (!chapterId || !lessonId || !quizId) return;
        setLoading(true);
        try {
            const chapterSnap = await getDoc(doc(db, "curriculum", chapterId));
            const lessonSnap = await getDoc(doc(db, "curriculum", chapterId, "lessons", lessonId));
            const quizSnap = await getDoc(doc(db, "curriculum", chapterId, "lessons", lessonId, "quizzes", quizId));

            if (!quizSnap.exists() || !lessonSnap.exists() || !chapterSnap.exists()) {
                toast({ title: "خطأ", description: "لم يتم العثور على الاختبار أو الدرس.", variant: "destructive" });
                setQuiz(null);
                return;
            }
            
            setQuiz({
                title: quizSnap.data().title,
                lessonTitle: lessonSnap.data().title,
                chapterTitle: chapterSnap.data().title,
            });

            const [currentQuestions, allAvailableQuestions, curriculumData] = await Promise.all([
                getQuizQuestions(quizId),
                getAvailableQuestions(quizId),
                getCurriculum()
            ]);

            setQuizQuestions(currentQuestions);
            setAvailableQuestions(allAvailableQuestions);
            setCurriculum(curriculumData);

        } catch (error) {
            console.error(error);
            toast({ title: "خطأ", description: "فشل في تحميل تفاصيل الاختبار.", variant: "destructive" });
        } finally {
            setLoading(false);
        }
    }, [quizId, chapterId, lessonId, toast]);

    useEffect(() => {
        fetchPageData();
    }, [fetchPageData]);
    
    const handleAddQuestionsFromBank = async () => {
        if (selectedQuestions.length === 0) {
            toast({ title: "لم يتم تحديد أسئلة", description: "الرجاء تحديد سؤال واحد على الأقل لإضافته.", variant: "destructive"});
            return;
        }
        setIsSaving(true);
        try {
            await Promise.all(selectedQuestions.map(questionId => addQuestionToQuiz(quizId, questionId)));
            toast({ title: "نجاح", description: `تمت إضافة ${selectedQuestions.length} أسئلة بنجاح.` });
            setAddFromBankDialogOpen(false);
            setSelectedQuestions([]);
            fetchPageData(); // Refresh the data
        } catch (error) {
             console.error(error);
             toast({ title: "خطأ", description: "فشل في إضافة الأسئلة.", variant: "destructive" });
        } finally {
            setIsSaving(false);
        }
    }

    const handleCreateAndAddQuestion = async (newQuestionData: Omit<Question, 'id'>) => {
        setIsSaving(true);
        try {
            // 1. Add question to the main question bank
            const newQuestionId = await addQuestion(newQuestionData);
            
            // 2. Add the newly created question to the current quiz
            await addQuestionToQuiz(quizId, newQuestionId);

            toast({ title: "نجاح", description: "تم إنشاء السؤال وإضافته للاختبار بنجاح." });
            setCreateAndAddDialogOpen(false);
            fetchPageData(); // Refresh the data
        } catch (error) {
            console.error(error);
            toast({ title: "خطأ", description: "فشل في إنشاء وإضافة السؤال.", variant: "destructive" });
        } finally {
            setIsSaving(false);
        }
    };


    const handleRemoveQuestion = async (questionId: string) => {
         if (!window.confirm("هل أنت متأكد من أنك تريد إزالة هذا السؤال من الاختبار؟")) return;
         try {
            await removeQuestionFromQuiz(quizId, questionId);
            toast({ title: "نجاح", description: "تمت إزالة السؤال من الاختبار."});
            fetchPageData(); // Refresh the data
         } catch(error) {
            console.error(error);
            toast({ title: "خطأ", description: "فشل في إزالة السؤال.", variant: "destructive" });
         }
    }

    if (loading) {
        return (
             <div className="flex justify-center items-center h-48">
                <Loader2 className="h-8 w-8 animate-spin" />
                <p className="ml-2">جارٍ تحميل بيانات الاختبار...</p>
            </div>
        )
    }

    if (!quiz) {
         return (
            <div className="text-center">
                <h1 className="text-2xl font-bold">خطأ</h1>
                <p>تعذر العثور على تفاصيل الاختبار. الرجاء العودة والمحاولة مرة أخرى.</p>
                <Button asChild className="mt-4">
                    <Link href="/admin/curriculum">العودة إلى المنهج</Link>
                </Button>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                 <Button variant="outline" size="icon" asChild>
                    <Link href="/admin/curriculum">
                        <ArrowRight className="h-4 w-4" />
                    </Link>
                </Button>
                <div>
                     <h1 className="text-2xl font-bold font-headline">إدارة أسئلة الاختبار: {quiz.title}</h1>
                     <div className="text-sm text-muted-foreground flex items-center gap-2">
                        <Book className="h-4 w-4" />
                        <span>{quiz.chapterTitle} / {quiz.lessonTitle}</span>
                     </div>
                </div>
            </div>

            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                        <CardTitle>أسئلة الاختبار</CardTitle>
                        <CardDescription>أضف أو أزل الأسئلة من هذا الاختبار.</CardDescription>
                    </div>
                    <div className="flex gap-2">
                        <QuestionFormDialog
                            open={isCreateAndAddDialogOpen}
                            onOpenChange={setCreateAndAddDialogOpen}
                            onSave={handleCreateAndAddQuestion}
                            isSaving={isSaving}
                            chapterId={chapterId!}
                            lessonId={lessonId!}
                            curriculum={curriculum}
                        >
                            <Button variant="outline">
                                <PlusCircle className="mr-2 h-4 w-4" /> إنشاء وإضافة سؤال
                            </Button>
                        </QuestionFormDialog>

                         <Dialog open={isAddFromBankDialogOpen} onOpenChange={setAddFromBankDialogOpen}>
                            <DialogTrigger asChild>
                                <Button>
                                    <PlusCircle className="mr-2 h-4 w-4" /> أضف من البنك
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-4xl max-h-[80vh] flex flex-col">
                                <DialogHeader>
                                    <DialogTitle>إضافة أسئلة من بنك الأسئلة</DialogTitle>
                                    <DialogDescription>
                                        حدد الأسئلة التي ترغب في إضافتها إلى هذا الاختبار. الأسئلة المضافة بالفعل لا تظهر في هذه القائمة.
                                    </DialogDescription>
                                </DialogHeader>
                                <div className="flex-1 overflow-y-auto pr-6 -mr-6">
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead className="w-[50px]"></TableHead>
                                                <TableHead>نص السؤال</TableHead>
                                                <TableHead>الفصل / الدرس</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {availableQuestions.length > 0 ? (
                                                availableQuestions.map((q) => (
                                                    <TableRow key={q.id} className="cursor-pointer" onClick={() => {
                                                        const newSelection = selectedQuestions.includes(q.id)
                                                            ? selectedQuestions.filter(id => id !== q.id)
                                                            : [...selectedQuestions, q.id];
                                                        setSelectedQuestions(newSelection);
                                                    }}>
                                                        <TableCell>
                                                            <Checkbox checked={selectedQuestions.includes(q.id)} />
                                                        </TableCell>
                                                        <TableCell>
                                                            <div className='flex items-start gap-2'>
                                                                {q.imageUrl && <Image src={q.imageUrl} alt="صورة السؤال" width={40} height={40} className="rounded-md object-contain" />}
                                                                <span className="font-medium">{q.serialId} - {q.text}</span>
                                                            </div>
                                                        </TableCell>
                                                        <TableCell>
                                                            <div className="text-xs text-muted-foreground">
                                                                <div>{q.chapterTitle}</div>
                                                                <div>{q.lessonTitle}</div>
                                                            </div>
                                                        </TableCell>
                                                    </TableRow>
                                                ))
                                            ) : (
                                                <TableRow>
                                                    <TableCell colSpan={3} className="text-center h-24">
                                                        لا توجد أسئلة متاحة في بنك الأسئلة لإضافتها.
                                                    </TableCell>
                                                </TableRow>
                                            )}
                                        </TableBody>
                                    </Table>
                                </div>
                                <DialogFooter>
                                    <Button type="button" onClick={handleAddQuestionsFromBank} disabled={isSaving || selectedQuestions.length === 0}>
                                        {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                        إضافة ({selectedQuestions.length}) أسئلة
                                    </Button>
                                </DialogFooter>
                            </DialogContent>
                         </Dialog>
                    </div>
                </CardHeader>
                <CardContent>
                    {quizQuestions.length > 0 ? (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>نص السؤال</TableHead>
                                    <TableHead className="w-[150px]">نوع السؤال</TableHead>
                                    <TableHead className="w-[100px] text-right">الإجراءات</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {quizQuestions.map((question) => (
                                    <TableRow key={question.id}>
                                        <TableCell className="font-medium">{question.serialId} - {question.text}</TableCell>
                                        <TableCell>
                                            <Badge variant="outline">اختيار من متعدد</Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => handleRemoveQuestion(question.id)}>
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    ) : (
                         <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-12 text-center">
                            <Info className="h-12 w-12 text-muted-foreground" />
                            <h3 className="mt-4 text-lg font-semibold">لا توجد أسئلة في هذا الاختبار بعد</h3>
                            <p className="mt-2 text-sm text-muted-foreground">
                                ابدأ بإضافة أسئلة من بنك الأسئلة أو قم بإنشاء سؤال جديد.
                            </p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
