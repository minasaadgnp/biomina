
'use client';
import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Edit, FileText, GripVertical, PlusCircle, Trash2, Loader2, ListTree, Calendar as CalendarIcon } from 'lucide-react';
import { Chapter, Lesson, Quiz, getCurriculum, addChapter, deleteChapter, updateChapter, addLesson, deleteLesson, updateLesson, addQuiz, deleteQuiz, updateQuiz } from '@/services/curriculum';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Switch } from '@/components/ui/switch';

export default function CurriculumPage() {
    const [curriculum, setCurriculum] = useState<Chapter[]>([]);
    const [loading, setLoading] = useState(true);
    const { toast } = useToast();

    // State for Add/Edit Chapter Dialog
    const [isChapterDialogOpen, setChapterDialogOpen] = useState(false);
    const [newChapterTitle, setNewChapterTitle] = useState('');
    const [editingChapter, setEditingChapter] = useState<Chapter | null>(null);

    // State for Add/Edit Lesson Dialog
    const [isLessonDialogOpen, setLessonDialogOpen] = useState(false);
    const [newLessonTitle, setNewLessonTitle] = useState('');
    const [currentChapterIdForLesson, setCurrentChapterIdForLesson] = useState<string | null>(null);
    const [editingLesson, setEditingLesson] = useState<Lesson | null>(null);

    // State for Add/Edit Quiz Dialog
    const [isQuizDialogOpen, setQuizDialogOpen] = useState(false);
    const [editingQuiz, setEditingQuiz] = useState<Quiz | null>(null);
    const [currentChapterIdForQuiz, setCurrentChapterIdForQuiz] = useState<string | null>(null);
    const [currentLessonIdForQuiz, setCurrentLessonIdForQuiz] = useState<string | null>(null);
    const [quizForm, setQuizForm] = useState<{
        title: string;
        dueDate: Date | undefined;
        timingType: 'total' | 'perQuestion';
        totalTime: string; // in minutes
        timePerQuestion: string; // in seconds
        allowReview: boolean;
    }>({
        title: '',
        dueDate: undefined,
        timingType: 'total',
        totalTime: '20',
        timePerQuestion: '60',
        allowReview: false,
    });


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
    }, [toast]);

    useEffect(() => {
        fetchCurriculum();
    }, [fetchCurriculum]);
    
    // --- Reset and Open Dialogs ---
    const resetQuizForm = () => {
        setQuizForm({
            title: '',
            dueDate: undefined,
            timingType: 'total',
            totalTime: '20',
            timePerQuestion: '60',
            allowReview: false,
        });
    };

    // Chapter Handlers
    const openAddChapterDialog = () => {
        setEditingChapter(null);
        setNewChapterTitle('');
        setChapterDialogOpen(true);
    };

    const openEditChapterDialog = (chapter: Chapter) => {
        setEditingChapter(chapter);
        setNewChapterTitle(chapter.title);
        setChapterDialogOpen(true);
    };
    
    const handleChapterSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newChapterTitle) return;
        try {
            if (editingChapter) {
                await updateChapter(editingChapter.id, newChapterTitle);
                toast({ title: "نجاح", description: "تم تحديث الفصل بنجاح." });
            } else {
                await addChapter(newChapterTitle);
                toast({ title: "نجاح", description: "تمت إضافة الفصل بنجاح." });
            }
            setChapterDialogOpen(false);
            fetchCurriculum();
        } catch (error) {
            console.error(error);
            toast({ title: "خطأ", description: "فشل في حفظ الفصل.", variant: "destructive" });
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
    
    // Lesson Handlers
    const openAddLessonDialog = (chapterId: string) => {
        setEditingLesson(null);
        setCurrentChapterIdForLesson(chapterId);
        setNewLessonTitle('');
        setLessonDialogOpen(true);
    };

    const openEditLessonDialog = (chapterId: string, lesson: Lesson) => {
        setEditingLesson(lesson);
        setCurrentChapterIdForLesson(chapterId);
        setNewLessonTitle(lesson.title);
        setLessonDialogOpen(true);
    }
    
    const handleLessonSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newLessonTitle || !currentChapterIdForLesson) return;
        try {
            if (editingLesson) {
                await updateLesson(currentChapterIdForLesson, editingLesson.id!, newLessonTitle);
                toast({ title: "نجاح", description: "تم تحديث الدرس بنجاح." });
            } else {
                await addLesson(currentChapterIdForLesson, newLessonTitle);
                toast({ title: "نجاح", description: "تمت إضافة الدرس بنجاح." });
            }
            setLessonDialogOpen(false);
            fetchCurriculum();
        } catch (error) {
            console.error(error);
            toast({ title: "خطأ", description: "فشل في حفظ الدرس.", variant: "destructive" });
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

    // Quiz Handlers
    const openAddQuizDialog = (chapterId: string, lessonId: string) => {
        setEditingQuiz(null);
        setCurrentChapterIdForQuiz(chapterId);
        setCurrentLessonIdForQuiz(lessonId);
        resetQuizForm();
        setQuizDialogOpen(true);
    };

    const openEditQuizDialog = (chapterId: string, lessonId: string, quiz: Quiz) => {
        setEditingQuiz(quiz);
        setCurrentChapterIdForQuiz(chapterId);
        setCurrentLessonIdForQuiz(lessonId);
        setQuizForm({
            title: quiz.title,
            dueDate: quiz.dueDate ? (quiz.dueDate as any).toDate() : undefined,
            timingType: quiz.timing?.type || 'total',
            totalTime: String(quiz.timing?.totalTime || '20'),
            timePerQuestion: String(quiz.timing?.timePerQuestion || '60'),
            allowReview: quiz.allowReview || false,
        })
        setQuizDialogOpen(true);
    }
    
    const handleQuizSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!quizForm.title || !currentChapterIdForQuiz || !currentLessonIdForQuiz) return;
        
        const quizData: Partial<Quiz> = {
            title: quizForm.title,
            dueDate: quizForm.dueDate,
            allowReview: quizForm.allowReview,
            timing: {
                type: quizForm.timingType,
                totalTime: quizForm.timingType === 'total' ? Number(quizForm.totalTime) : null,
                timePerQuestion: quizForm.timingType === 'perQuestion' ? Number(quizForm.timePerQuestion) : null,
            }
        };

        try {
            if (editingQuiz) {
                await updateQuiz(currentChapterIdForQuiz, currentLessonIdForQuiz, editingQuiz.id!, quizData);
                toast({ title: "نجاح", description: "تم تحديث الاختبار بنجاح." });
            } else {
                await addQuiz(currentChapterIdForQuiz, currentLessonIdForQuiz, quizData);
                toast({ title: "نجاح", description: "تمت إضافة الاختبار بنجاح." });
            }
            setQuizDialogOpen(false);
            fetchCurriculum();
        } catch (error) {
            console.error(error);
            toast({ title: "خطأ", description: "فشل في حفظ الاختبار.", variant: "destructive" });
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
        <Button onClick={openAddChapterDialog}>
            <PlusCircle className="mr-2 h-4 w-4" /> أضف فصلاً جديدًا
        </Button>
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
                             <Button variant="ghost" size="icon" onClick={(e) => {e.stopPropagation(); openEditChapterDialog(chapter)}}><Edit className="h-4 w-4" /></Button>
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
                                <Button variant="outline" size="sm" onClick={() => openAddQuizDialog(chapter.id, lesson.id!)}><PlusCircle className="mr-2 h-3 w-3" /> أضف اختبارًا</Button>
                                <Button variant="ghost" size="icon" onClick={() => openEditLessonDialog(chapter.id, lesson)}><Edit className="h-4 w-4" /></Button>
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
                                                     <Link href={`/admin/quizzes/${quiz.id}?chapterId=${chapter.id}&lessonId=${lesson.id}`} className="text-sm hover:underline">
                                                        {quiz.title}
                                                    </Link>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <Button variant="ghost" size="sm" asChild>
                                                      <Link href={`/admin/quizzes/${quiz.id}?chapterId=${chapter.id}&lessonId=${lesson.id}`}>
                                                        <ListTree className="mr-2 h-4 w-4"/>
                                                        إدارة الأسئلة
                                                      </Link>
                                                    </Button>
                                                    <Button variant="ghost" size="icon" onClick={() => chapter.id && lesson.id && openEditQuizDialog(chapter.id, lesson.id, quiz)}><Edit className="h-4 w-4" /></Button>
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
                        <Button variant="secondary" className="w-full" onClick={() => openAddLessonDialog(chapter.id)}>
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

      {/* Chapter Dialog */}
      <Dialog open={isChapterDialogOpen} onOpenChange={setChapterDialogOpen}>
        <DialogContent>
          <form onSubmit={handleChapterSubmit}>
            <DialogHeader>
              <DialogTitle>{editingChapter ? 'تعديل الفصل' : 'إضافة فصل جديد'}</DialogTitle>
            </DialogHeader>
            <div className="py-4">
              <Label htmlFor="chapter-title">عنوان الفصل</Label>
              <Input id="chapter-title" value={newChapterTitle} onChange={(e) => setNewChapterTitle(e.target.value)} placeholder="مثال: أساسيات علم الأحياء" />
            </div>
            <DialogFooter>
              <Button type="submit">حفظ</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      
      {/* Lesson Dialog */}
      <Dialog open={isLessonDialogOpen} onOpenChange={setLessonDialogOpen}>
        <DialogContent>
          <form onSubmit={handleLessonSubmit}>
            <DialogHeader>
              <DialogTitle>{editingLesson ? 'تعديل الدرس' : 'إضافة درس جديد'}</DialogTitle>
            </DialogHeader>
            <div className="py-4">
              <Label htmlFor="lesson-title">عنوان الدرس</Label>
              <Input id="lesson-title" value={newLessonTitle} onChange={(e) => setNewLessonTitle(e.target.value)} placeholder="مثال: مقدمة في الوراثة" />
            </div>
            <DialogFooter>
              <Button type="submit">حفظ</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Quiz Dialog */}
        <Dialog open={isQuizDialogOpen} onOpenChange={setQuizDialogOpen}>
            <DialogContent className="sm:max-w-[500px]">
                <form onSubmit={handleQuizSubmit}>
                    <DialogHeader>
                        <DialogTitle className="font-headline">{editingQuiz ? 'تعديل الاختبار' : 'إنشاء اختبار جديد'}</DialogTitle>
                        <DialogDescription>
                            قم بملء تفاصيل الاختبار. يمكنك إضافة الأسئلة لاحقًا.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-6 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="title">عنوان الاختبار</Label>
                            <Input id="title" placeholder="مثال: اختبار قصير عن الوراثة" value={quizForm.title} onChange={e => setQuizForm({...quizForm, title: e.target.value})} />
                        </div>
                        <div className="space-y-2">
                            <Label>تاريخ الاستحقاق</Label>
                            <Popover>
                                <PopoverTrigger asChild>
                                <Button
                                    variant={'outline'}
                                    className={cn('w-full justify-start text-left font-normal', !quizForm.dueDate && 'text-muted-foreground')}
                                >
                                    <CalendarIcon className="mr-2 h-4 w-4" />
                                    {quizForm.dueDate ? format(quizForm.dueDate, 'PPP') : <span>اختر تاريخًا</span>}
                                </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0">
                                <Calendar mode="single" selected={quizForm.dueDate} onSelect={(date) => setQuizForm((prev) => ({...prev, dueDate: date}))} initialFocus />
                                </PopoverContent>
                            </Popover>
                        </div>
                        <div className='space-y-2'>
                            <Label>نظام التوقيت</Label>
                            <RadioGroup 
                                value={quizForm.timingType} 
                                onValueChange={(value: 'total' | 'perQuestion') => setQuizForm({...quizForm, timingType: value})}
                                className='flex gap-4'
                            >
                                <div className="flex items-center space-x-2">
                                    <RadioGroupItem value="total" id="r1" />
                                    <Label htmlFor="r1">وقت إجمالي للاختبار</Label>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <RadioGroupItem value="perQuestion" id="r2" />
                                    <Label htmlFor="r2">وقت محدد لكل سؤال</Label>
                                </div>
                            </RadioGroup>
                        </div>
                        {quizForm.timingType === 'total' && (
                            <div className="space-y-2">
                                <Label htmlFor="total-time">المدة الإجمالية (بالدقائق)</Label>
                                <Input id="total-time" type="number" placeholder="20" value={quizForm.totalTime} onChange={e => setQuizForm({...quizForm, totalTime: e.target.value})}/>
                            </div>
                        )}
                        {quizForm.timingType === 'perQuestion' && (
                            <div className="space-y-2">
                                <Label htmlFor="per-question-time">الوقت لكل سؤال (بالثواني)</Label>
                                <Input id="per-question-time" type="number" placeholder="60" value={quizForm.timePerQuestion} onChange={e => setQuizForm({...quizForm, timePerQuestion: e.target.value})}/>
                            </div>
                        )}
                        <div className="flex items-center space-x-2 space-x-reverse">
                            <Switch 
                                id="allow-review" 
                                checked={quizForm.allowReview}
                                onCheckedChange={(checked) => setQuizForm(prev => ({...prev, allowReview: checked}))}
                            />
                            <Label htmlFor="allow-review">السماح للطالب بمراجعة الإجابات بعد الانتهاء</Label>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button type="submit">
                            {editingQuiz ? 'حفظ التعديلات' : 'حفظ وإنشاء الاختبار'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    </div>
  );
}
