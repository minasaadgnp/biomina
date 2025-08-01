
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

import { CheckCircle, Edit, PlusCircle, Trash2, Loader2, Info, BadgeAlert } from 'lucide-react';
import { getCurriculum, Chapter as CurriculumChapter } from '@/services/curriculum';
import { getQuestions, Question, QuestionGroup, deleteQuestion } from '@/services/questions';
import { useToast } from '@/hooks/use-toast';
import { QuestionFormDialog } from '@/components/question-form-dialog';
import { Badge } from '@/components/ui/badge';


export default function QuestionsPage() {
  const [curriculum, setCurriculum] = useState<CurriculumChapter[]>([]);
  const [questionBank, setQuestionBank] = useState<QuestionGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  // Dialog State
  const [isDialogOpen, setDialogOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);


  const fetchPageData = useCallback(async () => {
    setLoading(true);
    try {
      const [curriculumData, questionsData] = await Promise.all([
        getCurriculum(),
        getQuestions()
      ]);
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
  
  const openAddDialog = () => {
    setEditingQuestion(null);
    setDialogOpen(true);
  };
  
  const openEditDialog = (question: Question) => {
    setEditingQuestion(question);
    setDialogOpen(true);
  };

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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-headline text-3xl font-bold">بنك الأسئلة</h1>

        <QuestionFormDialog 
          open={isDialogOpen}
          onOpenChange={setDialogOpen}
          initialData={editingQuestion}
          curriculum={curriculum}
          onSave={() => {
            setDialogOpen(false);
            fetchPageData();
          }}
        >
          <Button onClick={openAddDialog}>
            <PlusCircle className="mr-2 h-4 w-4" /> أضف سؤالاً جديداً
          </Button>
        </QuestionFormDialog>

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
                                      <div className='flex items-center gap-2 mb-2'>
                                        <p className="font-semibold">{q.serialId} - {q.text}</p>
                                        {q.questionType === 'composite' && <Badge variant="secondary">مركب</Badge>}
                                      </div>

                                      {q.questionType === 'composite' && q.subQuestions && (
                                        <ul className="list-decimal list-inside space-y-1 mb-2 pr-4 text-muted-foreground">
                                          {q.subQuestions.map((sq, i) => (
                                            <li key={i}>{sq.text}</li>
                                          ))}
                                        </ul>
                                      )}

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
                          )
                        )}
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
