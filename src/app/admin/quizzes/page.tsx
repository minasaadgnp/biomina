
'use client';
import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreHorizontal, ListTree, Trash2, Loader2, Info, FileDown } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { format, isPast } from 'date-fns';
import { getAllQuizzes, deleteQuizAndRefs, QuizWithContext } from '@/services/curriculum';
import { getQuizQuestions } from '@/services/quiz-questions';
import { exportQuizToPdf } from '@/services/pdf';

export default function QuizzesPage() {
  const [quizzes, setQuizzes] = useState<QuizWithContext[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchQuizzes = useCallback(async () => {
    setLoading(true);
    try {
      const allQuizzes = await getAllQuizzes();
      setQuizzes(allQuizzes);
    } catch (error) {
      console.error('Failed to fetch quizzes:', error);
      toast({
        title: 'خطأ',
        description: 'فشل في تحميل قائمة الاختبارات.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchQuizzes();
  }, [fetchQuizzes]);

  const handleDelete = async (quiz: QuizWithContext) => {
    if (!window.confirm(`هل أنت متأكد من أنك تريد حذف اختبار "${quiz.title}" وكل ما يتعلق به من أسئلة؟`)) return;
    try {
        await deleteQuizAndRefs(quiz.chapterId, quiz.lessonId, quiz.id);
        toast({
            title: 'نجاح',
            description: 'تم حذف الاختبار بنجاح.'
        });
        fetchQuizzes(); // Refresh the list
    } catch (error) {
         console.error('Failed to delete quiz:', error);
        toast({
            title: 'خطأ',
            description: 'فشل في حذف الاختبار.',
            variant: 'destructive',
        });
    }
  }

  const handleExport = async (quiz: QuizWithContext) => {
    try {
      toast({ title: 'جاري التصدير...', description: 'يتم الآن إعداد ملف PDF.' });
      const questions = await getQuizQuestions(quiz.id);
      if (questions.length === 0) {
        toast({ title: 'خطأ', description: 'لا يمكن تصدير اختبار فارغ. الرجاء إضافة أسئلة أولاً.', variant: 'destructive'});
        return;
      }
      await exportQuizToPdf(quiz, questions);
    } catch (error) {
      console.error('Failed to export quiz to PDF:', error);
      toast({
        title: 'خطأ في التصدير',
        description: 'حدث خطأ أثناء محاولة إنشاء ملف PDF.',
        variant: 'destructive',
      });
    }
  };

  const getStatus = (quiz: QuizWithContext): { text: string; variant: "default" | "secondary" | "outline" | "destructive" } => {
    if (!quiz.dueDate) return { text: 'مسودة', variant: 'outline' };
    const dueDate = (quiz.dueDate as any).toDate ? (quiz.dueDate as any).toDate() : new Date(quiz.dueDate);
    if (isPast(dueDate)) {
        return { text: 'مكتمل', variant: 'secondary' };
    }
    return { text: 'نشط', variant: 'default' };
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="font-headline">إدارة الاختبارات</CardTitle>
        <Button asChild variant="outline">
          <Link href="/admin/curriculum">
            إنشاء اختبار جديد من المنهج
          </Link>
        </Button>
      </CardHeader>
      <CardContent>
         {loading ? (
            <div className="flex justify-center items-center h-48">
                <Loader2 className="h-8 w-8 animate-spin" />
                <p className="mr-2">جارٍ تحميل الاختبارات...</p>
            </div>
        ) : quizzes.length === 0 ? (
             <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-12 text-center">
                <Info className="h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-semibold">لا توجد اختبارات</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                لم يتم إنشاء أي اختبارات بعد. اذهب إلى صفحة المنهج لإنشاء اختبار جديد.
                </p>
          </div>
        ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>العنوان</TableHead>
              <TableHead>المنهج</TableHead>
              <TableHead>تاريخ الاستحقاق</TableHead>
              <TableHead>الحالة</TableHead>
              <TableHead className="text-left">
                <span className="sr-only">الإجراءات</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {quizzes.map((quiz) => {
              const status = getStatus(quiz);
              const dueDate = quiz.dueDate ? ((quiz.dueDate as any).toDate ? (quiz.dueDate as any).toDate() : new Date(quiz.dueDate)) : null;

              return (
              <TableRow key={quiz.id}>
                <TableCell className="font-medium">{quiz.title}</TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  <div>{quiz.chapterTitle}</div>
                  <div className="text-xs">{quiz.lessonTitle}</div>
                </TableCell>
                <TableCell>{dueDate ? format(dueDate, 'PPP') : 'غير محدد'}</TableCell>
                <TableCell>
                  <Badge
                    variant={status.variant}
                    className={status.text === 'نشط' ? "bg-green-500/80 text-primary-foreground" : ""}
                  >
                    {status.text}
                  </Badge>
                </TableCell>
                <TableCell className="text-left">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button aria-haspopup="true" size="icon" variant="ghost">
                        <MoreHorizontal className="h-4 w-4" />
                        <span className="sr-only">تبديل القائمة</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem asChild>
                        <Link href={`/admin/quizzes/${quiz.id}?chapterId=${quiz.chapterId}&lessonId=${quiz.lessonId}`}>
                          <ListTree className="ml-2 h-4 w-4" /> إدارة الأسئلة
                        </Link>
                      </DropdownMenuItem>
                       <DropdownMenuItem onClick={() => handleExport(quiz)}>
                        <FileDown className="ml-2 h-4 w-4" /> تصدير PDF
                      </DropdownMenuItem>
                      <DropdownMenuItem className="text-destructive" onClick={() => handleDelete(quiz)}>
                        <Trash2 className="ml-2 h-4 w-4" /> حذف
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            )})}
          </TableBody>
        </Table>
        )}
      </CardContent>
    </Card>
  );
}
