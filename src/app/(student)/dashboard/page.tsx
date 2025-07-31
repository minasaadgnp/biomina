'use client';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, XAxis, YAxis } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { Button } from '@/components/ui/button';
import { Award, BookOpen, CheckCircle, Clock, FileText, Info, Target, TrendingUp } from 'lucide-react';
import Image from 'next/image';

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

const activeQuizzes = [
    {id: 1, title: "اختبار دوري: تركيب الخلية", subject: "بيولوجيا الخلية", questions: 15, time: 20, dueDate: "28 أكتوبر 2024"},
    {id: 2, title: "واجب الأسبوع: الوراثة المندلية", subject: "علم الوراثة", questions: 10, time: 15, dueDate: "30 أكتوبر 2024"},
];

const recentBadges = [
    {id: 1, name: "عبقري الوراثة", image: "https://placehold.co/128x128/e6730d/FFFFFF.png", dataAiHint: "golden medal"},
    {id: 2, name: "مستكشف الخلية", image: "https://placehold.co/128x128/bdac38/FFFFFF.png", dataAiHint: "silver medal"},
]

export default function StudentDashboardPage() {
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
                    {activeQuizzes.map(quiz => (
                         <Card key={quiz.id}>
                            <CardHeader>
                                <CardTitle className='text-lg'>{quiz.title}</CardTitle>
                                <CardDescription>{quiz.subject}</CardDescription>
                            </CardHeader>
                            <CardContent className='flex items-center gap-6 text-sm text-muted-foreground'>
                                <div className='flex items-center gap-2'><FileText className='w-4 h-4'/> {quiz.questions} سؤال</div>
                                <div className='flex items-center gap-2'><Clock className='w-4 h-4'/> {quiz.time} دقيقة</div>
                                <div className='flex items-center gap-2'><CheckCircle className='w-4 h-4'/> ينتهي في: {quiz.dueDate}</div>
                            </CardContent>
                            <CardFooter>
                                <Button>ابدأ الاختبار</Button>
                            </CardFooter>
                        </Card>
                    ))}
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
