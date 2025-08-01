
'use client';

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Trophy } from "lucide-react";


const overallLeaderboard = [
    { rank: 1, name: 'عائشة الفارسي', averageScore: 94, quizzesCompleted: 8, avatar: 'AF' },
    { rank: 2, name: 'محمد العامري', averageScore: 92, quizzesCompleted: 8, avatar: 'MA' },
    { rank: 3, name: 'فاطمة الشحي', averageScore: 91, quizzesCompleted: 7, avatar: 'FS' },
    { rank: 4, name: 'أحمد الكندي', averageScore: 88, quizzesCompleted: 8, avatar: 'AK' },
    { rank: 5, name: 'سارة المزروعي', averageScore: 85, quizzesCompleted: 6, avatar: 'SM' },
];

const quizLeaderboard = {
    'quiz-1': [
        { rank: 1, name: 'محمد العامري', score: 100, avatar: 'MA' },
        { rank: 2, name: 'عائشة الفارسي', score: 95, avatar: 'AF' },
        { rank: 3, name: 'أحمد الكندي', score: 95, avatar: 'AK' },
        { rank: 4, name: 'فاطمة الشحي', score: 90, avatar: 'FS' },
    ],
    'quiz-2': [
        { rank: 1, name: 'عائشة الفارسي', score: 98, avatar: 'AF' },
        { rank: 2, name: 'فاطمة الشحي', score: 92, avatar: 'FS' },
        { rank: 3, name: 'سارة المزروعي', score: 90, avatar: 'SM' },
        { rank: 4, name: 'محمد العامري', score: 88, avatar: 'MA' },
    ]
}


export default function StudentLeaderboardPage() {
    // For now, we'll just show one quiz's leaderboard as an example
    const selectedQuizData = quizLeaderboard['quiz-1'];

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
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="w-[80px] text-right">الترتيب</TableHead>
                                        <TableHead className="text-right">الطالب</TableHead>
                                        <TableHead className="text-center">متوسط الدرجة</TableHead>
                                        <TableHead className="text-center">الاختبارات المكتملة</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {overallLeaderboard.map(student => (
                                        <TableRow key={student.rank} className={student.name === 'عائشة الفارسي' ? 'bg-primary/10' : ''}>
                                            <TableCell>
                                                <div className="flex items-center gap-2 justify-end">
                                                    <span className="font-bold text-lg">{student.rank}</span>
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
                                            <TableCell className="text-center font-semibold text-lg">{student.averageScore}%</TableCell>
                                            <TableCell className="text-center text-muted-foreground">{student.quizzesCompleted}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>
                <TabsContent value="quiz">
                    <Card>
                        <CardHeader>
                             <CardTitle>ترتيب اختبار محدد</CardTitle>
                             <CardDescription>اختر اختبارًا لعرض لوحة الصدارة الخاصة به.</CardDescription>
                             <div className="pt-2">
                                <Select defaultValue="quiz-1">
                                    <SelectTrigger className="w-full md:w-[300px]">
                                        <SelectValue placeholder="اختر اختباراً" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="quiz-1">مراجعة الفصل الأول</SelectItem>
                                        <SelectItem value="quiz-2">نهائي النظم البيئية</SelectItem>
                                    </SelectContent>
                                </Select>
                             </div>
                        </CardHeader>
                        <CardContent>
                           <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="w-[80px] text-right">الترتيب</TableHead>
                                        <TableHead className="text-right">الطالب</TableHead>
                                        <TableHead className="text-center">الدرجة</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {selectedQuizData.map(student => (
                                         <TableRow key={student.rank} className={student.name === 'عائشة الفارسي' ? 'bg-primary/10' : ''}>
                                             <TableCell>
                                                <div className="flex items-center gap-2 justify-end">
                                                    <span className="font-bold text-lg">{student.rank}</span>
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
                                            <TableCell className="text-center font-semibold text-lg">{student.score}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                           </Table>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
