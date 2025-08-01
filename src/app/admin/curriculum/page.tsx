
'use client';
import { useState, useEffect, useCallback } from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Edit, FileText, GripVertical, PlusCircle, Trash2, Loader2 } from 'lucide-react';
import { Chapter, Lesson, Quiz, getCurriculum, addChapter, deleteChapter, addLesson, deleteLesson, addQuiz, deleteQuiz } from '@/services/curriculum';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function CurriculumPage() {
    const [curriculum, setCurriculum] = useState<Chapter[]>([]);
    const [loading, setLoading] = useState(true);
    const { toast } = useToast();

    // State for Add Chapter Dialog
    const [isChapterDialogOpen, setChapterDialogOpen] = useState(false);
    const [newChapterTitle, setNewChapterTitle] = useState('');

    // State for Add Lesson Dialog
    const [isLessonDialogOpen, setLessonDialogOpen] = useState(false);
    const [newLessonTitle, setNewLessonTitle] = useState('');
    const [currentChapterId, setCurrentChapterId] = useState<string | null>(null);

    // State for Add Quiz Dialog
    const [isQuizDialogOpen, setQuizDialogOpen] = useState(false);
    const [newQuizTitle, setNewQuizTitle] = useState('');
    const [currentLessonId, setCurrentLessonId] = useState<string | null>(null);


    const fetchCurriculum = useCallback(async () => {
        setLoading(true);
        try {
            const data = await getCurriculum();
            setCurriculum(data);
        } catch (error) {
            console.error(error);
            toast({
                title: "خطأ",
                description: "فشل في تحميل المنهج الدراسي.",
                variant: "destructive",
            });
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchCurriculum();
    }, [fetchCurriculum]);

    const handleAddChapter = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newChapterTitle) return;
        try {
            await addChapter(newChapterTitle);
            toast({ title: "نجاح", description: "تمت إضافة الفصل بنجاح." });
            setNewChapterTitle('');
            setChapterDialogOpen(false);
            fetchCurriculum();
        } catch (error) {
            console.error(error);
            toast({ title: "خطأ", description: "فشل في إضافة الفصل.", variant: "destructive" });
        }
    };
    
    const handleDeleteChapter = async (chapterId: string) => {
        if (!window.confirm("هل أنت متأكد من أنك تريد حذف هذا الفصل وكل ما يحتويه من دروس واختبارات؟")) return;
        try {
            await deleteChapter(chapterId);
            toast({ title: "نجاح", description: "تم حذف الفصل."});
            fetchCurriculum();
        } catch(error) {
             console.error(error);
             toast({ title: "خطأ", description: "فشل في حذف الفصل.", variant: "destructive" });
        }
    }
    
    const handleAddLesson = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newLessonTitle || !currentChapterId) return;
        try {
            await addLesson(currentChapterId, newLessonTitle);
            toast({ title: "نجاح", description: "تمت إضافة الدرس بنجاح." });
            setNewLessonTitle('');
            setLessonDialogOpen(false);
            setCurrentChapterId(null);
            fetchCurriculum();
        } catch (error) {
            console.error(error);
            toast({ title: "خطأ", description: "فشل في إضافة الدرس.", variant: "destructive" });
        }
    };

    const handleDeleteLesson = async (chapterId: string, lessonId: string) => {
        if (!window.confirm("هل أنت متأكد من أنك تريد حذف هذا الدرس؟")) return;
        try {
            await deleteLesson(chapterId, lessonId);
            toast({ title: "نجاح", description: "تم حذف الدرس."});
            fetchCurriculum();
        } catch(error) {
             console.error(error);
             toast({ title: "خطأ", description: "فشل في حذف الدرس.", variant: "destructive" });
        }
    }

    const handleAddQuiz = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newQuizTitle || !currentChapterId || !currentLessonId) return;
        try {
            await addQuiz(currentChapterId, currentLessonId, newQuizTitle);
            toast({ title: "نجاح", description: "تمت إضافة الاختبار بنجاح." });
            setNewQuizTitle('');
            setQuizDialogOpen(false);
            setCurrentChapterId(null);
            setCurrentLessonId(null);
            fetchCurriculum();
        } catch (error) {
            console.error(error);
            toast({ title: "خطأ", description: "فشل في إضافة الاختبار.", variant: "destructive" });
        }
    }

    const handleDeleteQuiz = async (chapterId: string, lessonId: string, quizId: string) => {
        if (!window.confirm("هل أنت متأكد من أنك تريد حذف هذا الاختبار؟")) return;
        try {
            await deleteQuiz(chapterId, lessonId, quizId);
            toast({ title: "نجاح", description: "تم حذف الاختبار."});
            fetchCurriculum();
        } catch(error) {
             console.error(error);
             toast({ title: "خطأ", description: "فشل في حذف الاختبار.", variant: "destructive" });
        }
    }


  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-headline text-3xl font-bold">خريطة المنهج</h1>
        <Dialog open={isChapterDialogOpen} onOpenChange={setChapterDialogOpen}>
            <DialogTrigger asChild>
                <Button>
                    <PlusCircle className="mr-2 h-4 w-4" /> أضف فصلاً جديدًا
                </Button>
            </DialogTrigger>
            <DialogContent>
                <form onSubmit={handleAddChapter}>
                    <DialogHeader>
                        <DialogTitle>إضافة فصل جديد</DialogTitle>
                    </DialogHeader>
                    <div className="py-4">
                        <Label htmlFor="chapter-title">عنوان الفصل</Label>
                        <Input id="chapter-title" value={newChapterTitle} onChange={(e) => setNewChapterTitle(e.target.value)} placeholder="مثال: أساسيات علم الأحياء" />
                    </div>
                    <DialogFooter>
                        <Button type="submit">حفظ الفصل</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
      </div>

        {loading ? (
            <div className="flex justify-center items-center h-48">
                <Loader2 className="h-8 w-8 animate-spin" />
                <p className="ml-2">جارٍ تحميل المنهج...</p>
            </div>
        ) : (
            <Accordion type="multiple" className="w-full space-y-4">
                {curriculum.map((chapter) => (
                <AccordionItem key={chapter.id} value={chapter.id} className="rounded-lg border bg-card">
                    <AccordionTrigger className="px-6 py-4 font-headline text-lg hover:no-underline">
                    <div className='flex w-full items-center justify-between'>
                        <div className='flex items-center gap-4'>
                            <GripVertical className="h-5 w-5 text-muted-foreground" />
                            <span>{chapter.title}</span>
                        </div>
                        <div className='flex items-center gap-2 pr-4'>
                             <Button variant="ghost" size="icon" onClick={(e) => {e.stopPropagation(); alert("ميزة التعديل قيد التطوير")}}><Edit className="h-4 w-4" /></Button>
                             <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={(e) => {e.stopPropagation(); chapter.id && handleDeleteChapter(chapter.id)}}><Trash2 className="h-4 w-4" /></Button>
                        </div>
                    </div>
                    </AccordionTrigger>
                    <AccordionContent className="px-6 pb-4">
                    <div className="space-y-4 pt-2">
                        {chapter.lessons.map((lesson) => (
                        <Card key={lesson.id}>
                            <CardHeader className='flex-row items-center justify-between'>
                            <div className="flex items-center gap-3">
                                <GripVertical className="h-5 w-5 text-muted-foreground/50" />
                                <CardTitle className='text-base font-medium'>{lesson.title}</CardTitle>
                            </div>
                            <div className="flex items-center gap-2">
                                <Button variant="outline" size="sm" onClick={() => {
                                    setCurrentChapterId(chapter.id);
                                    setCurrentLessonId(lesson.id!);
                                    setQuizDialogOpen(true);
                                }}><PlusCircle className="mr-2 h-3 w-3" /> أضف اختبارًا</Button>
                                <Button variant="ghost" size="icon" disabled><Edit className="h-4 w-4" /></Button>
                                <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => chapter.id && lesson.id && handleDeleteLesson(chapter.id, lesson.id)}><Trash2 className="h-4 w-4" /></Button>
                            </div>
                            </CardHeader>
                            <CardContent className='pl-12'>
                                {lesson.quizzes && lesson.quizzes.length > 0 ? (
                                    <ul className="space-y-2">
                                        {lesson.quizzes.map(quiz => (
                                            <li key={quiz.id} className="flex items-center justify-between rounded-md border p-3">
                                                <div className="flex items-center gap-3">
                                                    <FileText className="h-4 w-4 text-primary" />
                                                    <span className='text-sm'>{quiz.title}</span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <Button variant="ghost" size="sm" disabled>عرض النتائج</Button>
                                                    <Button variant="ghost" size="icon" disabled><Edit className="h-4 w-4" /></Button>
                                                    <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => chapter.id && lesson.id && quiz.id && handleDeleteQuiz(chapter.id, lesson.id, quiz.id)}><Trash2 className="h-4 w-4" /></Button>
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <p className="text-sm text-muted-foreground">لا توجد اختبارات في هذا الدرس بعد.</p>
                                )}
                            </CardContent>
                        </Card>
                        ))}
                        <Button variant="secondary" className="w-full" onClick={() => {
                            setCurrentChapterId(chapter.id);
                            setLessonDialogOpen(true);
                        }}>
                            <PlusCircle className="mr-2 h-4 w-4" /> أضف درسًا جديدًا
                        </Button>
                        <Card className="border-dashed">
                            <CardHeader>
                                <CardTitle className="text-base font-semibold">الاختبار الشامل للفصل</CardTitle>
                                <CardDescription>هذا الاختبار يغطي جميع الدروس في هذا الفصل.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <Button variant="outline" disabled><PlusCircle className="mr-2 h-4 w-4" /> إعداد الاختبار الشامل</Button>
                            </CardContent>
                        </Card>
                    </div>
                    </AccordionContent>
                </AccordionItem>
                ))}
            </Accordion>
        )}

        <Dialog open={isLessonDialogOpen} onOpenChange={setLessonDialogOpen}>
            <DialogContent>
                <form onSubmit={handleAddLesson}>
                    <DialogHeader>
                        <DialogTitle>إضافة درس جديد</DialogTitle>
                    </DialogHeader>
                    <div className="py-4">
                        <Label htmlFor="lesson-title">عنوان الدرس</Label>
                        <Input id="lesson-title" value={newLessonTitle} onChange={(e) => setNewLessonTitle(e.target.value)} placeholder="مثال: مقدمة في الوراثة" />
                    </div>
                    <DialogFooter>
                        <Button type="submit">حفظ الدرس</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>

        <Dialog open={isQuizDialogOpen} onOpenChange={setQuizDialogOpen}>
            <DialogContent>
                <form onSubmit={handleAddQuiz}>
                    <DialogHeader>
                        <DialogTitle>إضافة اختبار جديد</DialogTitle>
                        <DialogDescription>سيتم ربط هذا الاختبار بالدرس المحدد.</DialogDescription>
                    </DialogHeader>
                    <div className="py-4">
                        <Label htmlFor="quiz-title">عنوان الاختبار</Label>
                        <Input id="quiz-title" value={newQuizTitle} onChange={(e) => setNewQuizTitle(e.target.value)} placeholder="مثال: اختبار قصير عن تركيب الخلية" />
                    </div>
                    <DialogFooter>
                        <Button type="submit">حفظ الاختبار</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    </div>
  );
}
