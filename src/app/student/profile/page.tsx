
'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Award, Download, TrendingUp, CheckCircle, Camera, Loader2 } from "lucide-react";
import Image from "next/image";
import { getCurrentStudent, StudentWithId } from '@/services/auth';
import { useToast } from '@/hooks/use-toast';
import { getStudentBadges, StudentBadge } from '@/services/student-badges';
import { getStudentAttempts, QuizAttempt } from '@/services/quiz-attempts';
import { getAllQuizzes } from '@/services/curriculum';
import { format } from 'date-fns';

interface ProfileStats {
    averageScore: number;
    completedQuizzes: number;
    totalQuizzes: number;
    totalBadges: number;
}


export default function StudentProfilePage() {
    const [student, setStudent] = useState<StudentWithId | null>(null);
    const [avatarUrl, setAvatarUrl] = useState('https://placehold.co/100x100.png');
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [loading, setLoading] = useState(true);
    const [badges, setBadges] = useState<StudentBadge[]>([]);
    const [stats, setStats] = useState<ProfileStats | null>(null);
    const { toast } = useToast();

    const fetchData = useCallback(async (studentId: string) => {
        setLoading(true);
        try {
            const [studentBadges, studentAttempts, allQuizzes] = await Promise.all([
                getStudentBadges(studentId),
                getStudentAttempts(studentId),
                getAllQuizzes(),
            ]);
            
            setBadges(studentBadges);

            // Calculate stats
            const completedQuizzes = studentAttempts.length;
            const totalQuizzes = allQuizzes.length;
            const totalBadges = studentBadges.length;
            const averageScore = completedQuizzes > 0 
                ? Math.round(studentAttempts.reduce((acc, attempt) => acc + attempt.score, 0) / completedQuizzes)
                : 0;
            
            setStats({ averageScore, completedQuizzes, totalQuizzes, totalBadges });

        } catch (error) {
            console.error("Failed to fetch profile data:", error);
            toast({ title: 'خطأ', description: 'فشل في تحميل بيانات الملف الشخصي.', variant: 'destructive' });
        } finally {
            setLoading(false);
        }
    }, [toast]);

    useEffect(() => {
        const currentStudent = getCurrentStudent();
        setStudent(currentStudent);
        if (currentStudent) {
            setAvatarUrl(`https://placehold.co/100x100.png?text=${currentStudent.name.substring(0,2)}`)
            fetchData(currentStudent.id);
        } else {
            setLoading(false);
        }
    }, [fetchData])

    const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files && event.target.files[0]) {
            const file = event.target.files[0];
            setAvatarUrl(URL.createObjectURL(file));
            // Here you would typically call a service to upload the file
            // e.g., uploadProfilePicture(file).then(newUrl => setAvatarUrl(newUrl));
            toast({ title: 'تم تغيير الصورة', description: 'سيتم حفظ صورتك الجديدة.' });
        }
    };

    const handleAvatarClick = () => {
        fileInputRef.current?.click();
    };

    const handleDownloadBadge = async (badge: StudentBadge) => {
        try {
            const response = await fetch(badge.imageUrl);
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${badge.name}.png`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            window.URL.revokeObjectURL(url);
        } catch (error) {
            toast({ title: "خطأ", description: "فشل في تنزيل الشارة.", variant: "destructive"})
        }
    }


    if (!student) {
        return (
             <div className="flex h-full items-center justify-center">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
            </div>
        )
    }

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row items-center gap-6">
                <div className="relative">
                    <Avatar className="w-24 h-24 border-4 border-primary">
                        <AvatarImage src={avatarUrl} alt={student.name} data-ai-hint="female student" />
                        <AvatarFallback>{student.name.substring(0,2)}</AvatarFallback>
                    </Avatar>
                    <Button 
                        variant="outline" 
                        size="icon" 
                        className="absolute bottom-0 right-0 rounded-full w-8 h-8 bg-background/80"
                        onClick={handleAvatarClick}
                    >
                        <Camera className="w-4 h-4"/>
                        <span className="sr-only">تغيير الصورة</span>
                    </Button>
                    <input 
                        type="file" 
                        ref={fileInputRef} 
                        className="hidden" 
                        accept="image/*"
                        onChange={handleImageChange}
                    />
                </div>
                <div>
                    <h1 className="text-3xl font-bold font-headline">{student.name}</h1>
                    <p className="text-muted-foreground">طالب في منصة BioMina</p>
                    <Badge variant="secondary" className="mt-2">{student.group}</Badge>
                </div>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">متوسط الأداء</CardTitle>
                        <TrendingUp className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        {loading || !stats ? <Loader2 className="h-6 w-6 animate-spin"/> : <div className="text-2xl font-bold">{stats.averageScore}%</div>}
                        <p className="text-xs text-muted-foreground">متوسط الدرجات في جميع الاختبارات</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">الاختبارات المكتملة</CardTitle>
                        <CheckCircle className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        {loading || !stats ? <Loader2 className="h-6 w-6 animate-spin"/> : <div className="text-2xl font-bold">{stats.completedQuizzes} / {stats.totalQuizzes}</div>}
                        <p className="text-xs text-muted-foreground">اختبار مكتمل من الإجمالي</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">مجموع الشارات</CardTitle>
                        <Award className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                       {loading || !stats ? <Loader2 className="h-6 w-6 animate-spin"/> : <div className="text-2xl font-bold">{stats.totalBadges}</div>}
                        <p className="text-xs text-muted-foreground">أحسنت صنعًا!</p>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle className="font-headline text-2xl">شاراتي المكتسبة</CardTitle>
                    <CardDescription>هذه هي جميع الشارات التي حصلت عليها. عمل رائع!</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {loading ? (
                         Array.from({ length: 3 }).map((_, i) => (
                            <div key={i} className="flex items-center gap-4 rounded-lg border p-4">
                                <Loader2 className="h-16 w-16 animate-spin" />
                                <div className='flex-grow space-y-2'>
                                    <div className='h-4 w-3/4 bg-muted rounded animate-pulse'></div>
                                    <div className='h-3 w-1/2 bg-muted rounded animate-pulse'></div>
                                </div>
                            </div>
                        ))
                    ) : badges.length > 0 ? (
                        badges.map(badge => (
                            <div key={badge.id} className="flex items-center gap-4 rounded-lg border p-4">
                                <Image src={badge.imageUrl} alt={badge.name} width={64} height={64} className="rounded-full" data-ai-hint="medal" />
                                <div className="flex-grow">
                                    <h3 className="font-semibold">{badge.name}</h3>
                                    <p className="text-sm text-muted-foreground">مكتسبة في: {format(badge.earnedAt.toDate(), 'PPP')}</p>
                                </div>
                                <Button variant="ghost" size="icon" onClick={() => handleDownloadBadge(badge)}>
                                    <Download className="h-5 w-5" />
                                    <span className="sr-only">Download Badge</span>
                                </Button>
                            </div>
                        ))
                    ) : (
                        <p className='text-center text-muted-foreground col-span-full py-8'>لم تكتسب أي شارات بعد. أكمل الاختبارات لتحصل عليها!</p>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
