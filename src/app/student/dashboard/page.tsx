
'use client';
import { useState, useEffect, useCallback } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, XAxis, YAxis } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { Button } from '@/components/ui/button';
import { Award, BookOpen, CheckCircle, Clock, FileText, Info, Target, TrendingUp, Loader2 } from 'lucide-react';
import Image from 'next/image';
import { getAllQuizzes, QuizWithContext } from '@/services/curriculum';
import { useToast } from '@/hooks/use-toast';
import { format, isPast } from 'date-fns';

const performanceData = [
  { month: 'يونيو', score: 0 },
  { month: 'يوليو', score: 0 },
  { month: 'أغسطس', score: 0 },
  { month: 'سبتمبر', score: 0 },
];

const chartConfig = {
  score: {
    label: 'متوسط الدرجات',
    color: 'hsl(var(--primary))',
  },
};

export default function StudentDashboardPage() {
    const [activeQuizzes, setActiveQuizzes] = useState<QuizWithContext[]>([]);
    const [loading, setLoading] = useState(true);
    const { toast } = useToast();

    const fetchActiveQuizzes = useCallback(async () => {
        setLoading(true);
        try {
            const allQuizzes = await getAllQuizzes();
            // Later, we'll need to check if the student has already completed it.
            const filteredQuizzes = allQuizzes.filter(quiz => {
                if (!quiz.dueDate) return false; // Must have a due date
                const dueDate = (quiz.dueDate as any).toDate ? (quiz.dueDate as any).toDate() : new Date(quiz.dueDate);
                return !isPast(dueDate);
            });
            setActiveQuizzes(filteredQuizzes);
        } catch (error) {
             console.error("Failed to fetch quizzes:", error);
             toast({ title: 'خطأ', description: 'فشل في تحميل الاختبارات النشطة.', variant: 'destructive'});
        } finally {
            setLoading(false);
        }
    }, [toast]);
    
    useEffect(() => {
        fetchActiveQuizzes();
    }, [fetchActiveQuizzes]);


  return (
    <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
            <div>
                <h2 className="text-2xl font-headline font-semibold mb-4">الاختبارات النشطة</h2>
                <div className='space-y-4'>
                    {loading ? (
                        <Card className="flex justify-center items-center h-48 rounded-lg border border-dashed">
                            <Loader2 className="h-8 w-8 animate-spin" />
                            <p className="ml-2">جارٍ تحميل الاختبارات...</p>
                        </Card>
                    ) : activeQuizzes.length === 0 ? (
                        <Card className='text-center p-8 border-dashed'>
                            <CardContent>
                                <CheckCircle className='w-12 h-12 mx-auto text-green-400' />
                                <h3 className="mt-4 text-lg font-semibold">لا توجد اختبارات نشطة!</h3>
                                <p className="mt-2 text-sm text-muted-foreground">
                                    أنت على اطلاع دائم. لا توجد اختبارات متاحة في الوقت الحالي.
                                </p>
                            </CardContent>
                        </Card>
                    ) : (
                        activeQuizzes.map(quiz => (
                            <Card key={quiz.id}>
                                <CardHeader>
                                    <CardTitle className='text-lg'>{quiz.title}</CardTitle>
                                    <CardDescription>{quiz.chapterTitle} / {quiz.lessonTitle}</CardDescription>
                                </CardHeader>
                                <CardContent className='flex items-center gap-6 text-sm text-muted-foreground'>
                                    {/* <div className='flex items-center gap-2'><FileText className='w-4 h-4'/> {quiz.questions} سؤال</div> We need to fetch question count */}
                                    <div className='flex items-center gap-2'><Clock className='w-4 h-4'/> {quiz.timing?.totalTime || 'N/A'} دقيقة</div>
                                    <div className='flex items-center gap-2'><CheckCircle className='w-4 h-4'/> ينتهي في: {format((quiz.dueDate as any).toDate(), 'PPP')}</div>
                                </CardContent>
                                <CardFooter>
                                    <Button>ابدأ الاختبار</Button>
                                </CardFooter>
                            </Card>
                        ))
                    )}
                </div>
            </div>
        </div>

        <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="font-headline flex items-center gap-2"><TrendingUp className='w-5 h-5' /> نظرة عامة على الأداء</CardTitle>
              </CardHeader>
              <CardContent>
                 <ChartContainer config={chartConfig} className="h-[200px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={performanceData} margin={{ top: 20, right: 10, bottom: 0, left: -20 }}>
                      <CartesianGrid vertical={false} />
                      <XAxis
                        dataKey="month"
                        tickLine={false}
                        axisLine={false}
                        tickMargin={8}
                      />
                       <YAxis tickLine={false} axisLine={false} domain={[0, 100]} />
                      <ChartTooltip
                        cursor={false}
                        content={<ChartTooltipContent indicator="dot" />}
                      />
                      <Bar dataKey="score" fill="var(--color-score)" radius={4} />
                    </BarChart>
                  </ResponsiveContainer>
                </ChartContainer>
                 <p className="text-center text-sm text-muted-foreground mt-4">
                    لا توجد بيانات أداء لعرضها حتى الآن.
                </p>
              </CardContent>
            </Card>
        </div>
    </div>
  );
}
