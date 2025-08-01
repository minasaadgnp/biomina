
'use client';
import { useState, useEffect, useCallback } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Trophy, Loader2 } from "lucide-react";
import { useToast } from '@/hooks/use-toast';
import { getStudents } from '@/services/students';
import type { Student } from '@/services/students';
import { getAllAttempts, QuizAttempt } from '@/services/quiz-attempts';
import { getAllQuizzes, QuizWithContext } from '@/services/curriculum';
import { getCurrentStudent, StudentWithId } from '@/services/auth';

interface OverallLeaderboardEntry {
    rank: number;
    studentId: string;
    name: string;
    avatar: string;
    averageScore: number;
    quizzesCompleted: number;
}

interface QuizLeaderboardEntry {
    rank: number;
    studentId: string;
    name: string;
    avatar: string;
    score: number;
}

export default function StudentLeaderboardPage() {
    const [loading, setLoading] = useState(true);
    const [overallLeaderboard, setOverallLeaderboard] = useState<OverallLeaderboardEntry[]>([]);
    const [quizLeaderboard, setQuizLeaderboard] = useState<QuizLeaderboardEntry[]>([]);
    const [allQuizzes, setAllQuizzes] = useState<QuizWithContext[]>([]);
    const [selectedQuizId, setSelectedQuizId] = useState<string>('');
    const [studentsMap, setStudentsMap] = useState<Map<string, Student>>(new Map());
    const [allAttempts, setAllAttempts] = useState<QuizAttempt[]>([]);
    const [currentStudent, setCurrentStudent] = useState<StudentWithId | null>(null);

    const { toast } = useToast();

    useEffect(() => {
        setCurrentStudent(getCurrentStudent());
    }, []);

    // Fetch all data on component mount
    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const [studentsData, attemptsData, quizzesData] = await Promise.all([
                    getStudents(),
                    getAllAttempts(),
                    getAllQuizzes(),
                ]);
                
                setStudentsMap(new Map(studentsData.map(s => [s.id!, s])));
                setAllAttempts(attemptsData);
                setAllQuizzes(quizzesData);

                 const studentCompletedQuizzes = attemptsData.filter(a => a.studentId === currentStudent?.id);
                 if (studentCompletedQuizzes.length > 0) {
                    setSelectedQuizId(studentCompletedQuizzes[0].quizId);
                 } else if (quizzesData.length > 0) {
                    setSelectedQuizId(quizzesData[0].id);
                 }

            } catch (error) {
                console.error(error);
                toast({ title: 'خطأ', description: 'فشل في تحميل بيانات لوحة الصدارة.', variant: 'destructive' });
            } finally {
                setLoading(false);
            }
        };
        if (currentStudent) {
            fetchData();
        }
    }, [toast, currentStudent]);
    
    // Calculate overall leaderboard
    useEffect(() => {
        if (!studentsMap.size || allAttempts.length === 0) {
            if (!loading) setOverallLeaderboard([]);
            return;
        }

        const studentStats: Record<string, { totalScore: number, count: number }> = {};
        allAttempts.forEach(attempt => {
            if (!studentStats[attempt.studentId]) {
                studentStats[attempt.studentId] = { totalScore: 0, count: 0 };
            }
            studentStats[attempt.studentId].totalScore += attempt.score;
            studentStats[attempt.studentId].count += 1;
        });

        const rankedStudents = Object.keys(studentStats).map(studentId => {
            const student = studentsMap.get(studentId);
            return {
                studentId,
                name: student?.name || 'طالب غير معروف',
                avatar: student?.name.substring(0, 2) || '??',
                averageScore: Math.round(studentStats[studentId].totalScore / studentStats[studentId].count),
                quizzesCompleted: studentStats[studentId].count
            };
        }).sort((a, b) => b.averageScore - a.averageScore || b.quizzesCompleted - a.quizzesCompleted);
        
        setOverallLeaderboard(rankedStudents.map((s, i) => ({ ...s, rank: i + 1 })));

    }, [studentsMap, allAttempts, loading]);
    
    // Calculate quiz-specific leaderboard
    useEffect(() => {
        if (!selectedQuizId || !studentsMap.size) {
            if (!loading) setQuizLeaderboard([]);
            return;
        }

        const filteredAttempts = allAttempts.filter(a => a.quizId === selectedQuizId);
        const sortedAttempts = filteredAttempts.sort((a, b) => b.score - a.score);
        
        const leaderboard = sortedAttempts.map((attempt, index) => {
            const student = studentsMap.get(attempt.studentId);
            return {
                rank: index + 1,
                studentId: attempt.studentId,
                name: student?.name || 'طالب غير معروف',
                avatar: student?.name.substring(0, 2) || '??',
                score: attempt.score,
            };
        });
        setQuizLeaderboard(leaderboard);

    }, [selectedQuizId, studentsMap, allAttempts, loading]);


    const getRankColor = (rank: number) => {
        if (rank === 1) return 'text-amber-400';
        if (rank === 2) return 'text-slate-400';
        if (rank === 3) return 'text-amber-600';
        return 'text-muted-foreground';
    }
    
    return (
        <div className="space-y-6">
            <div>
                <h1 className="font-headline text-3xl font-bold">لوحات الصدارة</h1>
                <p className="text-muted-foreground">شاهد ترتيبك بين زملائك وتنافس على المركز الأول.</p>
            </div>
             {loading ? (
                 <div className="flex justify-center items-center h-64">
                    <Loader2 className="h-8 w-8 animate-spin" />
                    <p className="mr-2">جارٍ تحميل البيانات...</p>
                </div>
            ) : (
            <Tabs defaultValue="overall">
                <TabsList className="grid w-full grid-cols-2 md:w-[400px]">
                    <TabsTrigger value="overall">الترتيب العام</TabsTrigger>
                    <TabsTrigger value="quiz">ترتيب الاختبار</TabsTrigger>
                </TabsList>
                <TabsContent value="overall">
                    <Card>
                        <CardHeader>
                            <CardTitle>الترتيب العام</CardTitle>
                            <CardDescription>الترتيب بناءً على متوسط الدرجات في جميع الاختبارات المكتملة.</CardDescription>
                        </CardHeader>
                        <CardContent>
                             {overallLeaderboard.length > 0 ? (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="w-[80px] text-right">الترتيب</TableHead>
                                        <TableHead>الطالب</TableHead>
                                        <TableHead className="text-right">متوسط الدرجة</TableHead>
                                        <TableHead className="text-right">الاختبارات المكتملة</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {overallLeaderboard.map(student => (
                                        <TableRow key={student.studentId} className={student.studentId === currentStudent?.id ? 'bg-primary/10' : ''}>
                                            <TableCell>
                                                <div className="flex items-center justify-end gap-2 font-bold text-lg">
                                                    <span>{student.rank}</span>
                                                    <Trophy className={`w-5 h-5 ${getRankColor(student.rank)}`} />
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-3">
                                                    <Avatar className="w-9 h-9">
                                                        <AvatarImage src={`https://placehold.co/40x40.png?text=${student.avatar}`} alt={student.name} data-ai-hint="student avatar" />
                                                        <AvatarFallback>{student.avatar}</AvatarFallback>
                                                    </Avatar>
                                                    <span className="font-medium">{student.name}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-right font-semibold text-lg">{student.averageScore}%</TableCell>
                                            <TableCell className="text-right text-muted-foreground">{student.quizzesCompleted}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                             ) : (<p className='text-center text-muted-foreground p-8'>لم يكمل أي طالب اختبارًا بعد.</p>)}
                        </CardContent>
                    </Card>
                </TabsContent>
                <TabsContent value="quiz">
                    <Card>
                        <CardHeader>
                             <CardTitle>ترتيب اختبار محدد</CardTitle>
                             <CardDescription>اختر اختبارًا لعرض لوحة الصدارة الخاصة به.</CardDescription>
                             <div className="pt-2">
                                <Select value={selectedQuizId} onValueChange={setSelectedQuizId} dir="rtl">
                                    <SelectTrigger className="w-full md:w-[300px]">
                                        <SelectValue placeholder="اختر اختباراً" />
                                    </SelectTrigger>
                                     <SelectContent>
                                        {allQuizzes.map(quiz => (
                                            <SelectItem key={quiz.id} value={quiz.id}>{quiz.title}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                             </div>
                        </CardHeader>
                        <CardContent>
                             {quizLeaderboard.length > 0 ? (
                           <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="w-[80px] text-right">الترتيب</TableHead>
                                        <TableHead>الطالب</TableHead>
                                        <TableHead className="text-right">الدرجة</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {quizLeaderboard.map(student => (
                                         <TableRow key={student.studentId} className={student.studentId === currentStudent?.id ? 'bg-primary/10' : ''}>
                                             <TableCell>
                                                <div className="flex items-center justify-end gap-2 font-bold text-lg">
                                                    <span>{student.rank}</span>
                                                    <Trophy className={`w-5 h-5 ${getRankColor(student.rank)}`} />
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-3">
                                                    <Avatar className="w-9 h-9">
                                                        <AvatarImage src={`https://placehold.co/40x40.png?text=${student.avatar}`} alt={student.name} data-ai-hint="student avatar" />
                                                        <AvatarFallback>{student.avatar}</AvatarFallback>
                                                    </Avatar>
                                                    <span className="font-medium">{student.name}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-right font-semibold text-lg">{student.score}%</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                           </Table>
                             ) : (<p className='text-center text-muted-foreground p-8'>لا توجد نتائج لهذا الاختبار بعد.</p>)}
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
            )}
        </div>
    );
}
