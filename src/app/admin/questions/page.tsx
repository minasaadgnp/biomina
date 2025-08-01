'use client';
import { useState, useEffect, useCallback } from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Textarea } from '@/components/ui/textarea';
import { CheckCircle, Edit, PlusCircle, Trash2, Loader2, Info } from 'lucide-react';
import { getCurriculum, Chapter as CurriculumChapter } from '@/services/curriculum';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { addQuestion, getQuestions, Question, QuestionGroup } from '@/services/questions';
import { useToast } from '@/hooks/use-toast';

export default function QuestionsPage() {
  const [curriculum, setCurriculum] = useState<CurriculumChapter[]>([]);
  const [questionBank, setQuestionBank] = useState<QuestionGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  // Add/Edit Dialog State
  const [isDialogOpen, setDialogOpen] = useState(false);
  const [selectedChapter, setSelectedChapter] = useState<string>('');
  const [selectedLesson, setSelectedLesson] = useState<string>('');
  const [questionText, setQuestionText] = useState('');
  const [choices, setChoices] = useState(['', '', '', '']);
  const [correctChoiceIndex, setCorrectChoiceIndex] = useState(0);
  const [explanation, setExplanation] = useState('');

  const fetchPageData = useCallback(async () => {
    setLoading(true);
    try {
      const curriculumData = await getCurriculum();
      const questionsData = await getQuestions();
      setCurriculum(curriculumData);
      setQuestionBank(questionsData);
    } catch (error) {
      console.error("Failed to load page data", error);
      toast({
        title: "خطأ",
        description: "فشل في تحميل بيانات الصفحة. حاول تحديث الصفحة.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchPageData();
  }, [fetchPageData]);

  const handleChoiceChange = (index: number, value: string) => {
    const newChoices = [...choices];
    newChoices[index] = value;
    setChoices(newChoices);
  };
  
  const resetForm = () => {
    setSelectedChapter('');
    setSelectedLesson('');
    setQuestionText('');
    setChoices(['', '', '', '']);
    setCorrectChoiceIndex(0);
    setExplanation('');
  }

  const handleAddQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedChapter || !selectedLesson || !questionText || choices.some(c => !c)) {
        toast({ title: "بيانات ناقصة", description: "الرجاء ملء جميع الحقول المطلوبة.", variant: "destructive" });
        return;
    }

    try {
        const newQuestion: Omit<Question, 'id'> = {
            chapterId: selectedChapter,
            lessonId: selectedLesson,
            text: questionText,
            choices,
            answer: choices[correctChoiceIndex],
            explanation,
        };
        await addQuestion(newQuestion);
        toast({ title: "نجاح", description: "تمت إضافة السؤال بنجاح." });
        setDialogOpen(false);
        resetForm();
        fetchPageData(); // Refresh the questions list
    } catch (error) {
        console.error("Failed to add question", error);
        toast({ title: "خطأ", description: "فشل في إضافة السؤال.", variant: "destructive" });
    }
  }

  const lessonsForSelectedChapter = curriculum.find(c => c.id === selectedChapter)?.lessons || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-headline text-3xl font-bold">بنك الأسئلة</h1>
        <Dialog open={isDialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" /> أضف سؤالاً جديداً
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-2xl">
            <form onSubmit={handleAddQuestion}>
                <DialogHeader>
                <DialogTitle className="font-headline">أضف سؤالاً جديداً</DialogTitle>
                <DialogDescription>
                    املأ النموذج لإضافة سؤال جديد إلى البنك.
                </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="category">الفصل</Label>
                        <Select value={selectedChapter} onValueChange={val => {setSelectedChapter(val); setSelectedLesson('');}}>
                            <SelectTrigger><SelectValue placeholder="اختر فصلاً" /></SelectTrigger>
                            <SelectContent>
                                {curriculum.map(chapter => (
                                    <SelectItem key={chapter.id} value={chapter.id}>{chapter.title}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="lesson">الدرس</Label>
                        <Select value={selectedLesson} onValueChange={setSelectedLesson} disabled={!selectedChapter}>
                            <SelectTrigger><SelectValue placeholder="اختر درساً" /></SelectTrigger>
                            <SelectContent>
                            {lessonsForSelectedChapter.map(lesson => (
                                    <SelectItem key={lesson.id} value={lesson.id!}>{lesson.title}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="question-text">نص السؤال</Label>
                    <Textarea id="question-text" placeholder="ما هي محطة الطاقة في الخلية؟" value={questionText} onChange={e => setQuestionText(e.target.value)} />
                </div>
                <div className="space-y-2">
                    <Label>الخيارات والإجابة الصحيحة</Label>
                    <RadioGroup value={String(correctChoiceIndex)} onValueChange={val => setCorrectChoiceIndex(Number(val))} className="space-y-2">
                    {choices.map((_, i) => (
                        <div key={i} className="flex items-center gap-2">
                        <RadioGroupItem value={String(i)} id={`option-${i}`} />
                        <Input placeholder={`خيار ${i+1}`} value={choices[i]} onChange={e => handleChoiceChange(i, e.target.value)} />
                        </div>
                    ))}
                    </RadioGroup>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="explanation">شرح (اختياري)</Label>
                    <Textarea id="explanation" placeholder="اشرح لماذا الإجابة الصحيحة هي الصحيحة." value={explanation} onChange={e => setExplanation(e.target.value)}/>
                </div>
                </div>
                <DialogFooter>
                <Button type="submit">حفظ السؤال</Button>
                </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

       {loading ? (
            <div className="flex justify-center items-center h-48">
                <Loader2 className="h-8 w-8 animate-spin" />
                <p className="ml-2">جارٍ تحميل بنك الأسئلة...</p>
            </div>
        ) : questionBank.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-12 text-center">
                <Info className="h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-semibold">بنك الأسئلة فارغ</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                لم تتم إضافة أي أسئلة بعد. ابدأ بإضافة سؤال جديد.
                </p>
          </div>
        ) : (
      <Accordion type="multiple" className="w-full space-y-4">
        {questionBank.map((group) => (
          <AccordionItem key={group.chapterId} value={group.chapterId} className="rounded-lg border bg-card px-4">
            <AccordionTrigger className="font-headline text-lg hover:no-underline">
              {group.chapterTitle}
            </AccordionTrigger>
            <AccordionContent>
              <div className="space-y-4 pt-2">
                {group.lessons.map(lesson => (
                    <div key={lesson.lessonId}>
                        <h4 className='font-semibold text-base mb-2'>{lesson.lessonTitle}</h4>
                        {lesson.questions.map((q) => (
                        <div key={q.id} className="rounded-md border p-4 mb-3">
                            <div className="flex items-start justify-between">
                                <p className="font-semibold">{q.text}</p>
                                <div className="flex items-center gap-2">
                                    <Button variant="ghost" size="icon"><Edit className="h-4 w-4" /></Button>
                                    <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive"><Trash2 className="h-4 w-4" /></Button>
                                </div>
                            </div>
                            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                                {q.choices.map((choice, i) => (
                                    <div key={i} className={`flex items-center gap-2 rounded-md p-2 text-sm ${
                                        choice === q.answer
                                        ? 'bg-green-500/10 text-green-300'
                                        : 'bg-muted/50'
                                    }`}>
                                        {choice === q.answer && <CheckCircle className="h-4 w-4" />}
                                        <span>{choice}</span>
                                    </div>
                                ))}
                            </div>
                            {q.explanation && (
                                <div className="mt-4 rounded-md border border-dashed border-primary/50 bg-primary/10 p-3 text-sm">
                                    <p className="font-semibold text-primary">شرح:</p>
                                    <p className="text-muted-foreground">{q.explanation}</p>
                                </div>
                            )}
                        </div>
                        ))}
                    </div>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
      )}
    </div>
  );
}
