'use client';
import { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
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
import { CheckCircle, Edit, PlusCircle, Trash2, Loader2, Info, ImagePlus, Type } from 'lucide-react';
import { getCurriculum, Chapter as CurriculumChapter } from '@/services/curriculum';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { addQuestion, getQuestions, Question, QuestionGroup, Choice, updateQuestion, deleteQuestion, uploadImage } from '@/services/questions';
import { useToast } from '@/hooks/use-toast';
import { Switch } from '@/components/ui/switch';

export default function QuestionsPage() {
  const [curriculum, setCurriculum] = useState<CurriculumChapter[]>([]);
  const [questionBank, setQuestionBank] = useState<QuestionGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  // Add/Edit Dialog State
  const [isDialogOpen, setDialogOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  
  const [selectedChapter, setSelectedChapter] = useState('');
  const [selectedLesson, setSelectedLesson] = useState('');
  const [questionText, setQuestionText] = useState('');
  const [questionImageFile, setQuestionImageFile] = useState<File | null>(null);
  const [questionImageUrl, setQuestionImageUrl] = useState<string>('');
  
  const [choices, setChoices] = useState<Choice[]>([
    { type: 'text', value: '' },
    { type: 'text', value: '' },
    { type: 'text', value: '' },
    { type: 'text', value: '' },
  ]);
  const [choiceImageFiles, setChoiceImageFiles] = useState<(File | null)[]>([null, null, null, null]);
  const [correctChoiceIndex, setCorrectChoiceIndex] = useState(0);
  const [explanation, setExplanation] = useState('');
  const [isSaving, setIsSaving] = useState(false);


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
  
  const handleChoiceTypeChange = (index: number, isImage: boolean) => {
    const newChoices = [...choices];
    newChoices[index] = { type: isImage ? 'image' : 'text', value: '' };
    setChoices(newChoices);
    const newChoiceImageFiles = [...choiceImageFiles];
    newChoiceImageFiles[index] = null;
    setChoiceImageFiles(newChoiceImageFiles);
  };

  const handleChoiceValueChange = (index: number, value: string) => {
    const newChoices = [...choices];
    newChoices[index].value = value;
    setChoices(newChoices);
  };

  const handleChoiceImageChange = (index: number, file: File | null) => {
    const newChoiceImageFiles = [...choiceImageFiles];
    newChoiceImageFiles[index] = file;
    setChoiceImageFiles(newChoiceImageFiles);

    if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
            const newChoices = [...choices];
            newChoices[index].value = reader.result as string; // Preview
            setChoices(newChoices);
        };
        reader.readAsDataURL(file);
    }
  };
  
  const handleQuestionImageChange = (file: File | null) => {
    setQuestionImageFile(file);
    if(file){
        const reader = new FileReader();
        reader.onloadend = () => {
            setQuestionImageUrl(reader.result as string);
        }
        reader.readAsDataURL(file);
    } else {
        setQuestionImageUrl('');
    }
  }


  const resetForm = () => {
    setEditingQuestion(null);
    setSelectedChapter('');
    setSelectedLesson('');
    setQuestionText('');
    setQuestionImageFile(null);
    setQuestionImageUrl('');
    setChoices([
        { type: 'text', value: '' }, { type: 'text', value: '' }, 
        { type: 'text', value: '' }, { type: 'text', value: '' }
    ]);
    setChoiceImageFiles([null, null, null, null]);
    setCorrectChoiceIndex(0);
    setExplanation('');
  }

  const openAddDialog = () => {
    resetForm();
    setDialogOpen(true);
  };
  
  const openEditDialog = (question: Question) => {
    setEditingQuestion(question);
    setSelectedChapter(question.chapterId);
    setSelectedLesson(question.lessonId);
    setQuestionText(question.text);
    setQuestionImageUrl(question.imageUrl || '');
    setQuestionImageFile(null);
    setChoices(question.choices);
    setChoiceImageFiles([null, null, null, null]);
    const correctIndex = question.choices.findIndex(c => c.value === question.answer);
    setCorrectChoiceIndex(correctIndex !== -1 ? correctIndex : 0);
    setExplanation(question.explanation || '');
    setDialogOpen(true);
  };


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedChapter || !selectedLesson || !questionText || choices.some(c => !c.value)) {
        toast({ title: "بيانات ناقصة", description: "الرجاء ملء جميع الحقول المطلوبة.", variant: "destructive" });
        return;
    }
    setIsSaving(true);
    try {
        // 1. Upload all images first
        let finalImageUrl = editingQuestion?.imageUrl || '';
        if(questionImageFile) {
            finalImageUrl = await uploadImage(questionImageFile);
        }

        const finalChoices = [...choices];
        for (let i = 0; i < choiceImageFiles.length; i++) {
            if (choiceImageFiles[i]) {
                finalChoices[i].value = await uploadImage(choiceImageFiles[i]!);
            }
        }
        
        // 2. Prepare question data
        const questionData = {
            chapterId: selectedChapter,
            lessonId: selectedLesson,
            text: questionText,
            imageUrl: finalImageUrl,
            choices: finalChoices,
            answer: finalChoices[correctChoiceIndex].value,
            explanation,
        };

        // 3. Add or Update
        if (editingQuestion) {
            await updateQuestion(editingQuestion.id, questionData);
            toast({ title: "نجاح", description: "تم تحديث السؤال بنجاح." });
        } else {
            await addQuestion(questionData);
            toast({ title: "نجاح", description: "تمت إضافة السؤال بنجاح." });
        }
        
        setDialogOpen(false);
        resetForm();
        fetchPageData(); 
    } catch (error) {
        console.error("Failed to save question", error);
        toast({ title: "خطأ", description: "فشل في حفظ السؤال.", variant: "destructive" });
    } finally {
        setIsSaving(false);
    }
  }

  const handleDelete = async (questionId: string) => {
    if (!window.confirm("هل أنت متأكد من أنك تريد حذف هذا السؤال؟")) return;
    try {
        await deleteQuestion(questionId);
        toast({ title: "نجاح", description: "تم حذف السؤال." });
        fetchPageData();
    } catch (error) {
        console.error("Failed to delete question", error);
        toast({ title: "خطأ", description: "فشل في حذف السؤال.", variant: "destructive" });
    }
  }

  const lessonsForSelectedChapter = curriculum.find(c => c.id === selectedChapter)?.lessons || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-headline text-3xl font-bold">بنك الأسئلة</h1>
        <Dialog open={isDialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={openAddDialog}>
              <PlusCircle className="mr-2 h-4 w-4" /> أضف سؤالاً جديداً
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
            <form onSubmit={handleSubmit}>
                <DialogHeader>
                <DialogTitle className="font-headline">{editingQuestion ? 'تعديل السؤال' : 'أضف سؤالاً جديداً'}</DialogTitle>
                <DialogDescription>
                    املأ النموذج لإضافة سؤال جديد إلى البنك.
                </DialogDescription>
                </DialogHeader>
                <div className="grid gap-6 py-4">
                  {/* Category and Lesson */}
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
                  {/* Question Text */}
                  <div className="space-y-2">
                      <Label htmlFor="question-text">نص السؤال</Label>
                      <Textarea id="question-text" placeholder="ما هي محطة الطاقة في الخلية؟" value={questionText} onChange={e => setQuestionText(e.target.value)} />
                  </div>
                   {/* Question Image */}
                  <div className="space-y-2">
                    <Label htmlFor="question-image">صورة السؤال (اختياري)</Label>
                    <Input id="question-image" type="file" accept="image/*" onChange={e => handleQuestionImageChange(e.target.files?.[0] || null)} />
                    {questionImageUrl && (
                      <div className="mt-2 rounded-md border p-2">
                        <Image src={questionImageUrl} alt="معاينة صورة السؤال" width={100} height={100} className="object-contain rounded-md" />
                      </div>
                    )}
                  </div>
                  {/* Choices */}
                  <div className="space-y-4">
                      <Label>الخيارات والإجابة الصحيحة</Label>
                      <RadioGroup value={String(correctChoiceIndex)} onValueChange={val => setCorrectChoiceIndex(Number(val))} className="space-y-4">
                      {choices.map((choice, i) => (
                          <div key={i} className="flex items-start gap-3 rounded-md border p-3">
                            <div className="mt-2">
                              <RadioGroupItem value={String(i)} id={`option-${i}`} />
                            </div>
                            <div className="flex-grow space-y-2">
                              <div className="flex items-center justify-between">
                                  <Label htmlFor={`choice-input-${i}`}>الخيار {i+1}</Label>
                                  <div className="flex items-center gap-2">
                                    <Type className={`h-4 w-4 ${choice.type === 'text' ? 'text-primary' : 'text-muted-foreground'}`}/>
                                    <Switch
                                      checked={choice.type === 'image'}
                                      onCheckedChange={(checked) => handleChoiceTypeChange(i, checked)}
                                    />
                                    <ImagePlus className={`h-4 w-4 ${choice.type === 'image' ? 'text-primary' : 'text-muted-foreground'}`}/>
                                  </div>
                              </div>
                              {choice.type === 'text' ? (
                                  <Input id={`choice-input-${i}`} placeholder={`أدخل نص الخيار ${i+1}`} value={choice.value} onChange={e => handleChoiceValueChange(i, e.target.value)} />
                              ) : (
                                  <>
                                    <Input id={`choice-input-${i}`} type="file" accept="image/*" onChange={e => handleChoiceImageChange(i, e.target.files?.[0] || null)} />
                                    {choice.value && (
                                      <div className="mt-2 rounded-md border p-2">
                                          <Image src={choice.value} alt={`معاينة الخيار ${i+1}`} width={80} height={80} className="object-contain rounded-md" />
                                      </div>
                                    )}
                                  </>
                              )}
                            </div>
                          </div>
                      ))}
                      </RadioGroup>
                  </div>
                  {/* Explanation */}
                  <div className="space-y-2">
                      <Label htmlFor="explanation">شرح (اختياري)</Label>
                      <Textarea id="explanation" placeholder="اشرح لماذا الإجابة الصحيحة هي الصحيحة." value={explanation} onChange={e => setExplanation(e.target.value)}/>
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit" disabled={isSaving}>
                    {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                    {editingQuestion ? 'حفظ التعديلات' : 'حفظ السؤال'}
                  </Button>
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
                                <div className='flex-grow pr-4'>
                                  <p className="font-semibold">{q.text}</p>
                                  {q.imageUrl && <Image src={q.imageUrl} alt="صورة السؤال" width={150} height={150} className="mt-2 rounded-md object-contain" />}
                                </div>
                                <div className="flex items-center gap-1 flex-shrink-0">
                                    <Button variant="ghost" size="icon" onClick={() => openEditDialog(q)}><Edit className="h-4 w-4" /></Button>
                                    <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => handleDelete(q.id)}><Trash2 className="h-4 w-4" /></Button>
                                </div>
                            </div>
                            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                                {q.choices.map((choice, i) => (
                                    <div key={i} className={`flex items-center gap-2 rounded-md p-2 text-sm ${
                                        choice.value === q.answer
                                        ? 'bg-green-500/10 text-green-300'
                                        : 'bg-muted/50'
                                    }`}>
                                        {choice.value === q.answer && <CheckCircle className="h-4 w-4 flex-shrink-0" />}
                                        {choice.type === 'text' ? (
                                            <span>{choice.value}</span>
                                        ) : (
                                            <Image src={choice.value} alt={`خيار ${i+1}`} width={60} height={60} className="rounded-md object-contain" />
                                        )}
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
