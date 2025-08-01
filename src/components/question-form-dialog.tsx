
'use client';
import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, ImagePlus, Type, PlusCircle, X } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { addQuestion, updateQuestion, uploadImage, Question, Choice, SubQuestion } from '@/services/questions';
import { Chapter as CurriculumChapter } from '@/services/curriculum';
import { useToast } from '@/hooks/use-toast';
import { Switch } from '@/components/ui/switch';
import Image from 'next/image';

interface QuestionFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children?: React.ReactNode;
  initialData?: Question | null;
  curriculum?: CurriculumChapter[];
  onSave?: (data: Omit<Question, 'id' | 'serialId'>) => void; // For quiz page usage
  isSaving?: boolean;
  chapterId?: string; // Pre-filled from quiz page
  lessonId?: string; // Pre-filled from quiz page
}

export function QuestionFormDialog({
  open,
  onOpenChange,
  children,
  initialData,
  curriculum = [],
  onSave,
  isSaving: externalIsSaving,
  chapterId: prefilledChapterId,
  lessonId: prefilledLessonId,
}: QuestionFormDialogProps) {
  const { toast } = useToast();
  
  const [selectedChapter, setSelectedChapter] = useState('');
  const [selectedLesson, setSelectedLesson] = useState('');
  const [questionType, setQuestionType] = useState<'simple' | 'composite'>('simple');
  const [questionText, setQuestionText] = useState('');
  const [questionImageFile, setQuestionImageFile] = useState<File | null>(null);
  const [questionImageUrl, setQuestionImageUrl] = useState<string>('');
  
  const [subQuestions, setSubQuestions] = useState<SubQuestion[]>([{text: ''}]);

  const [choices, setChoices] = useState<Choice[]>([
    { type: 'text', value: '' }, { type: 'text', value: '' },
    { type: 'text', value: '' }, { type: 'text', value: '' },
  ]);
  const [choiceImageFiles, setChoiceImageFiles] = useState<(File | null)[]>([null, null, null, null]);
  const [correctChoiceIndex, setCorrectChoiceIndex] = useState(0);
  const [explanation, setExplanation] = useState('');
  const [internalIsSaving, setInternalIsSaving] = useState(false);
  
  const isSaving = onSave ? externalIsSaving : internalIsSaving;
  const isEditMode = !!initialData;

  const resetForm = () => {
    setSelectedChapter(prefilledChapterId || '');
    setSelectedLesson(prefilledLessonId || '');
    setQuestionType('simple');
    setQuestionText('');
    setQuestionImageFile(null);
    setQuestionImageUrl('');
    setSubQuestions([{ text: ''}]);
    setChoices([
      { type: 'text', value: '' }, { type: 'text', value: '' },
      { type: 'text', value: '' }, { type: 'text', value: '' },
    ]);
    setChoiceImageFiles([null, null, null, null]);
    setCorrectChoiceIndex(0);
    setExplanation('');
  };

  useEffect(() => {
    if (open) {
      if (initialData) {
        // Edit mode
        setSelectedChapter(initialData.chapterId);
        setSelectedLesson(initialData.lessonId);
        setQuestionType(initialData.questionType || 'simple');
        setQuestionText(initialData.text);
        setQuestionImageUrl(initialData.imageUrl || '');
        setQuestionImageFile(null);
        setSubQuestions(initialData.subQuestions && initialData.subQuestions.length > 0 ? initialData.subQuestions : [{text: ''}]);
        setChoices(initialData.choices);
        setChoiceImageFiles([null, null, null, null]);
        const correctIndex = initialData.choices.findIndex(c => c.value === initialData.answer);
        setCorrectChoiceIndex(correctIndex !== -1 ? correctIndex : 0);
        setExplanation(initialData.explanation || '');
      } else {
        // Add mode
        resetForm();
      }
    }
  }, [open, initialData]);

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
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setQuestionImageUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setQuestionImageUrl('');
    }
  };
  
  const handleSubQuestionChange = (index: number, text: string) => {
    const newSubQuestions = [...subQuestions];
    newSubQuestions[index] = { text };
    setSubQuestions(newSubQuestions);
  };

  const addSubQuestion = () => {
    setSubQuestions([...subQuestions, { text: '' }]);
  };

  const removeSubQuestion = (index: number) => {
    if (subQuestions.length > 1) {
      const newSubQuestions = subQuestions.filter((_, i) => i !== index);
      setSubQuestions(newSubQuestions);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedChapter || !selectedLesson || !questionText || choices.some(c => !c.value)) {
      toast({ title: "بيانات ناقصة", description: "الرجاء ملء جميع الحقول المطلوبة.", variant: "destructive" });
      return;
    }

    if (onSave) {
        // When used from quiz page, the parent component controls saving state
    } else {
        setInternalIsSaving(true);
    }

    try {
      let finalImageUrl = initialData?.imageUrl || '';
      if (questionImageFile) {
        finalImageUrl = await uploadImage(questionImageFile);
      } else if (!questionImageUrl) {
        // Handle case where image was present and then removed
        finalImageUrl = '';
      }

      const finalChoices = [...choices];
      for (let i = 0; i < choiceImageFiles.length; i++) {
        if (choiceImageFiles[i]) {
          finalChoices[i].value = await uploadImage(choiceImageFiles[i]!);
        }
      }
      
      const finalSubQuestions = questionType === 'composite' ? subQuestions.filter(sq => sq.text.trim() !== '') : [];

      const questionData = {
        chapterId: selectedChapter,
        lessonId: selectedLesson,
        questionType: questionType,
        text: questionText,
        imageUrl: finalImageUrl,
        subQuestions: finalSubQuestions,
        choices: finalChoices,
        answer: finalChoices[correctChoiceIndex].value,
        explanation,
      };

      if (onSave) {
        onSave(questionData);
      } else {
        if (isEditMode) {
          await updateQuestion(initialData.id, questionData);
          toast({ title: "نجاح", description: "تم تحديث السؤال بنجاح." });
        } else {
          await addQuestion(questionData);
          toast({ title: "نجاح", description: "تمت إضافة السؤال بنجاح." });
        }
        onOpenChange(false); // Close dialog on success
      }
    } catch (error) {
      console.error("Failed to save question", error);
      toast({ title: "خطأ", description: "فشل في حفظ السؤال.", variant: "destructive" });
    } finally {
      if (!onSave) {
        setInternalIsSaving(false);
      }
    }
  };

  const lessonsForSelectedChapter = curriculum.find(c => c.id === selectedChapter)?.lessons || [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {children && <DialogTrigger asChild>{children}</DialogTrigger>}
      <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="font-headline">{isEditMode ? 'تعديل السؤال' : 'إضافة سؤال جديد'}</DialogTitle>
            <DialogDescription>
              املأ النموذج لإضافة سؤال جديد إلى البنك.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-6 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="category">الفصل</Label>
                <Select value={selectedChapter} onValueChange={val => { setSelectedChapter(val); setSelectedLesson(''); }} disabled={!!prefilledChapterId}>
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
                <Select value={selectedLesson} onValueChange={setSelectedLesson} disabled={!selectedChapter || !!prefilledLessonId}>
                  <SelectTrigger><SelectValue placeholder="اختر درساً" /></SelectTrigger>
                  <SelectContent>
                    {lessonsForSelectedChapter.map(lesson => (
                      <SelectItem key={lesson.id} value={lesson.id!}>{lesson.title}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex items-center space-x-2 space-x-reverse">
                <Switch id="question-type" checked={questionType === 'composite'} onCheckedChange={(checked) => setQuestionType(checked ? 'composite' : 'simple')} />
                <Label htmlFor="question-type">سؤال مركب؟ (يحتوي على أسئلة فرعية)</Label>
            </div>


            <div className="space-y-2">
              <Label htmlFor="question-text">{questionType === 'composite' ? 'النص الاستهلالي للسؤال' : 'نص السؤال'}</Label>
              <Textarea id="question-text" placeholder={questionType === 'composite' ? "مثال: بناءً على الفقرة التالية، أجب عن الأسئلة أدناه..." : "ما هي محطة الطاقة في الخلية؟"} value={questionText} onChange={e => setQuestionText(e.target.value)} />
            </div>

            {questionType === 'composite' && (
                <div className="space-y-4 rounded-md border p-4">
                    <Label>الأسئلة الفرعية</Label>
                    {subQuestions.map((sq, index) => (
                        <div key={index} className="flex items-center gap-2">
                            <span className="text-sm text-muted-foreground">{index + 1}.</span>
                            <Input 
                                placeholder={`نص السؤال الفرعي ${index + 1}`}
                                value={sq.text}
                                onChange={e => handleSubQuestionChange(index, e.target.value)}
                            />
                             <Button type="button" variant="ghost" size="icon" onClick={() => removeSubQuestion(index)} disabled={subQuestions.length <= 1}>
                                <X className="h-4 w-4 text-destructive"/>
                            </Button>
                        </div>
                    ))}
                    <Button type="button" variant="outline" size="sm" onClick={addSubQuestion}>
                        <PlusCircle className="mr-2 h-4 w-4"/> إضافة سؤال فرعي آخر
                    </Button>
                </div>
            )}


            <div className="space-y-2">
              <Label htmlFor="question-image">صورة السؤال (اختياري)</Label>
              <div className="flex items-center gap-4">
                <Input id="question-image" className="flex-grow" type="file" accept="image/*" onChange={e => handleQuestionImageChange(e.target.files?.[0] || null)} />
                 {questionImageUrl && <Button type="button" variant="outline" size="sm" onClick={() => handleQuestionImageChange(null)}>إزالة الصورة</Button>}
              </div>

              {questionImageUrl && (
                <div className="mt-2 rounded-md border p-2">
                  <Image src={questionImageUrl} alt="معاينة صورة السؤال" width={100} height={100} className="object-contain rounded-md" />
                </div>
              )}
            </div>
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
                        <Label htmlFor={`choice-input-${i}`}>الخيار {i + 1}</Label>
                        <div className="flex items-center gap-2">
                          <Type className={`h-4 w-4 ${choice.type === 'text' ? 'text-primary' : 'text-muted-foreground'}`} />
                          <Switch
                            checked={choice.type === 'image'}
                            onCheckedChange={(checked) => handleChoiceTypeChange(i, checked)}
                          />
                          <ImagePlus className={`h-4 w-4 ${choice.type === 'image' ? 'text-primary' : 'text-muted-foreground'}`} />
                        </div>
                      </div>
                      {choice.type === 'text' ? (
                        <Input id={`choice-input-${i}`} placeholder={`أدخل نص الخيار ${i + 1}`} value={choice.value} onChange={e => handleChoiceValueChange(i, e.target.value)} />
                      ) : (
                        <>
                          <Input id={`choice-input-${i}`} type="file" accept="image/*" onChange={e => handleChoiceImageChange(i, e.target.files?.[0] || null)} />
                          {choice.value && (
                            <div className="mt-2 rounded-md border p-2">
                              <Image src={choice.value} alt={`معاينة الخيار ${i + 1}`} width={80} height={80} className="object-contain rounded-md" />
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </RadioGroup>
            </div>
            <div className="space-y-2">
              <Label htmlFor="explanation">شرح (اختياري)</Label>
              <Textarea id="explanation" placeholder="اشرح لماذا الإجابة الصحيحة هي الصحيحة." value={explanation} onChange={e => setExplanation(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={!!isSaving}>
              {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              {isEditMode ? 'حفظ التعديلات' : 'حفظ السؤال'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
