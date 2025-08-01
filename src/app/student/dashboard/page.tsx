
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
  { month: 'يونيو', score: 88 },
  { month: 'يوليو', score: 92 },
  { month: 'أغسطس', score: 90 },
  { month: 'سبتمبر', score: 95 },
];

const chartConfig = {
  score: {
    label: 'متوسط الدرجات',
    color: 'hsl(var(--primary))',
  },
};

const recentBadges = [
    {id: 1, name: "عبقري الوراثة", image: "https://placehold.co/128x128/e6730d/FFFFFF.png", dataAiHint: "golden medal"},
    {id: 2, name: "مستكشف الخلية", image: "https://placehold.co/128x128/bdac38/FFFFFF.png", dataAiHint: "silver medal"},
]

export default function StudentDashboardPage() {
    const [activeQuizzes, setActiveQuizzes] = useState<QuizWithContext[]>([]);
    const [loading, setLoading] = useState(true);
    const { toast } = useToast();

    const fetchActiveQuizzes = useCallback(async () => {
        setLoading(true);
        try {
            const allQuizzes = await getAllQuizzes();
            // For now, we'll consider quizzes with a future due date as active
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
            <Card className='bg-primary/10 border-primary/40'>
                <CardHeader className='flex-row items-start gap-4'>
                    <div className='mt-1'>
                        <Info className='h-6 w-6 text-primary' />
                    </div>
                    <div>
                        <CardTitle className='font-headline text-lg'>إشعار جديد!</CardTitle>
                        <CardDescription>تم إضافة اختبار جديد: "الاختبار الشامل للفصل الأول". آخر موعد للتسليم يوم 1 نوفمبر.</CardDescription>
                    </div>
                </CardHeader>
                <CardFooter>
                    <Button size="sm">اذهب للاختبار</Button>
                </CardFooter>
            </Card>

            <div>
                <h2 className="text-2xl font-headline font-semibold mb-4">الاختبارات النشطة</h2>
                <div className='space-y-4'>
                    {loading ? (
                        <div className="flex justify-center items-center h-48 rounded-lg border border-dashed">
                            <Loader2 className="h-8 w-8 animate-spin" />
                            <p className="ml-2">جارٍ تحميل الاختبارات...</p>
                        </div>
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
                       <YAxis tickLine={false} axisLine={false} />
                      <ChartTooltip
                        cursor={false}
                        content={<ChartTooltipContent indicator="dot" />}
                      />
                      <Bar dataKey="score" fill="var(--color-score)" radius={4} />
                    </BarChart>
                  </ResponsiveContainer>
                </ChartContainer>
              </CardContent>
            </Card>
             <Card>
                <CardHeader>
                    <CardTitle className="font-headline flex items-center gap-2"><Award className='w-5 h-5'/> أحدث الشارات</CardTitle>
                </CardHeader>
                <CardContent className='grid grid-cols-3 gap-4'>
                    {recentBadges.map(badge => (
                        <div key={badge.id} className='flex flex-col items-center gap-2 text-center'>
                            <Image src={badge.image} alt={badge.name} width={64} height={64} className="rounded-full" data-ai-hint={badge.dataAiHint} />
                            <p className='text-xs font-medium'>{badge.name}</p>
                        </div>
                    ))}
                </CardContent>
                <CardFooter>
                    <Button variant="secondary" size="sm" className='w-full'>عرض كل الشارات</Button>
                </CardFooter>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle className="font-headline flex items-center gap-2"><Target className='w-5 h-5'/> إحصائيات سريعة</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                    <div className='flex justify-between'><span>الاختبارات المكتملة</span><span className='font-bold'>8</span></div>
                    <div className='flex justify-between'><span>متوسط الدرجات</span><span className='font-bold'>91%</span></div>
                    <div className='flex justify-between'><span>الشارات المكتسبة</span><span className='font-bold'>2</span></div>
                </CardContent>
             </Card>
        </div>
    </div>
  );
}
