
'use client';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, XAxis, YAxis } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { Users, ClipboardList, FileText, Award, Loader2 } from 'lucide-react';
import { useEffect, useState, useCallback } from 'react';
import { useToast } from '@/hooks/use-toast';
import { getStudents } from '@/services/students';
import { getQuestions } from '@/services/questions';
import { getAllQuizzes, QuizWithContext } from '@/services/curriculum';
import { getBadges } from '@/services/badges';
import { getAllAttempts, QuizAttempt } from '@/services/quiz-attempts';
import { format } from 'date-fns';

interface DashboardStats {
    totalStudents: number;
    totalQuestions: number;
    activeQuizzes: number;
    totalBadges: number;
}

interface QuizDifficultyData {
    name: string;
    score: number;
}

interface StudentPerformanceData {
    month: string;
    score: number;
}

const chartConfig = {
  score: {
    label: 'متوسط الدرجات',
    color: 'hsl(var(--primary))',
  },
};

export default function DashboardPage() {
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [quizDifficulty, setQuizDifficulty] = useState<QuizDifficultyData[]>([]);
    const [studentPerformance, setStudentPerformance] = useState<StudentPerformanceData[]>([]);
    const { toast } = useToast();

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const [students, questionGroups, quizzes, badges, attempts] = await Promise.all([
                getStudents(),
                getQuestions(),
                getAllQuizzes(),
                getBadges(),
                getAllAttempts(),
            ]);

            // 1. Calculate Stats
            const totalStudents = students.length;
            const totalQuestions = questionGroups.reduce((acc, group) => 
                acc + group.lessons.reduce((lessonAcc, lesson) => lessonAcc + lesson.questions.length, 0), 0);
            const activeQuizzes = quizzes.filter(q => q.dueDate && (q.dueDate as any).toDate() > new Date()).length;
            const totalBadges = badges.length;
            setStats({ totalStudents, totalQuestions, activeQuizzes, totalBadges });

            // 2. Calculate Quiz Difficulty
            const quizScores: { [key: string]: { total: number, count: number, title: string } } = {};
            attempts.forEach(attempt => {
                const quizInfo = quizzes.find(q => q.id === attempt.quizId);
                if (quizInfo) {
                    if (!quizScores[attempt.quizId]) {
                        quizScores[attempt.quizId] = { total: 0, count: 0, title: quizInfo.title };
                    }
                    quizScores[attempt.quizId].total += attempt.score;
                    quizScores[attempt.quizId].count++;
                }
            });
            const difficultyData = Object.values(quizScores)
                .map(qs => ({ name: qs.title, score: Math.round(qs.total / qs.count) }))
                .sort((a,b) => a.score - b.score) // Sort from hardest to easiest
                .slice(0, 5); // Take top 5 hardest
            setQuizDifficulty(difficultyData);


            // 3. Calculate Student Performance Trend
            const monthlyScores: { [key: string]: { total: number, count: number } } = {};
            attempts.forEach(attempt => {
                const month = format(attempt.completedAt.toDate(), 'yyyy-MM');
                if (!monthlyScores[month]) {
                    monthlyScores[month] = { total: 0, count: 0 };
                }
                monthlyScores[month].total += attempt.score;
                monthlyScores[month].count++;
            });
             const performanceData = Object.entries(monthlyScores)
                .map(([month, data]) => ({
                    month: format(new Date(month), 'MMMM'), // Format to month name e.g., "January"
                    score: Math.round(data.total / data.count)
                }))
                .sort((a, b) => new Date(a.month + ' 1, 2024').getTime() - new Date(b.month + ' 1, 2024').getTime()); // A bit of a hack to sort by month
            setStudentPerformance(performanceData);


        } catch (error) {
            console.error("Failed to fetch dashboard data:", error);
            toast({ title: 'خطأ', description: 'فشل في تحميل بيانات لوحة التحكم.', variant: 'destructive' });
        } finally {
            setLoading(false);
        }
    }, [toast]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">إجمالي الطلاب</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
             {loading || !stats ? <Loader2 className="h-6 w-6 animate-spin" /> : <div className="text-2xl font-bold">{stats.totalStudents}</div>}
            <p className="text-xs text-muted-foreground">طالب مسجل في النظام</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">الأسئلة في البنك</CardTitle>
            <ClipboardList className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
             {loading || !stats ? <Loader2 className="h-6 w-6 animate-spin" /> : <div className="text-2xl font-bold">{stats.totalQuestions}</div>}
            <p className="text-xs text-muted-foreground">سؤال متاح في البنك</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">الاختبارات النشطة</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loading || !stats ? <Loader2 className="h-6 w-6 animate-spin" /> : <div className="text-2xl font-bold">{stats.activeQuizzes}</div>}
            <p className="text-xs text-muted-foreground">اختبار متاح للطلاب</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">إجمالي الشارات</CardTitle>
            <Award className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loading || !stats ? <Loader2 className="h-6 w-6 animate-spin" /> : <div className="text-2xl font-bold">{stats.totalBadges}</div>}
            <p className="text-xs text-muted-foreground">شارة تم إنشاؤها</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline">اتجاه أداء الطلاب (شهريًا)</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? <div className="h-[250px] w-full flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div> :
            <ChartContainer config={chartConfig} className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={studentPerformance} margin={{ top: 20, right: 20, bottom: 5, left: 0 }}>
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
            }
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="font-headline">أصعب 5 اختبارات (متوسط الدرجات)</CardTitle>
          </CardHeader>
          <CardContent>
             {loading ? <div className="h-[250px] w-full flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div> :
             <ChartContainer config={chartConfig} className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={quizDifficulty} layout="vertical" margin={{ top: 0, right: 30, bottom: 5, left: 20 }}>
                  <CartesianGrid horizontal={false} />
                  <YAxis
                    dataKey="name"
                    type="category"
                    tickLine={false}
                    axisLine={false}
                    tickMargin={8}
                    width={120}
                    tick={{fontSize: 12}}
                  />
                   <XAxis type="number" dataKey="score" domain={[0, 100]} tickLine={false} axisLine={false} />
                  <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent indicator="dot" />}
                  />
                  <Bar dataKey="score" fill="var(--color-score)" radius={4} />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
            }
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
