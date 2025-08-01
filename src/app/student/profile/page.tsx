
'use client';

import { useState, useRef, useEffect } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Award, Download, TrendingUp, User, Camera } from "lucide-react";
import Image from "next/image";
import { getCurrentStudent, StudentWithId } from '@/services/auth';

const badges = [
  {
    id: 1,
    name: 'عبقري الوراثة',
    description: 'درجة كاملة في اختبار الوراثة المتقدم.',
    image: 'https://placehold.co/128x128/e6730d/FFFFFF.png',
    dataAiHint: 'golden medal',
    date: '20 أكتوبر 2024'
  },
  {
    id: 2,
    name: 'مستكشف الخلية',
    description: 'أتقن أساسيات بيولوجيا الخلية.',
    image: 'https://placehold.co/128x128/bdac38/FFFFFF.png',
    dataAiHint: 'silver medal',
    date: '12 أكتوبر 2024'
  },
   {
    id: 3,
    name: 'سلسلة مثالية',
    description: 'حقق 3 درجات كاملة على التوالي.',
    image: 'https://placehold.co/128x128/8a9a5b/FFFFFF.png',
    dataAiHint: 'trophy icon',
    date: '20 أكتوبر 2024'
  },
];


export default function StudentProfilePage() {
    const [student, setStudent] = useState<StudentWithId | null>(null);
    const [avatarUrl, setAvatarUrl] = useState('https://placehold.co/100x100.png');
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const currentStudent = getCurrentStudent();
        setStudent(currentStudent);
        if (currentStudent) {
            setAvatarUrl(`https://placehold.co/100x100.png?text=${currentStudent.name.substring(0,2)}`)
        }
    }, [])

    const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files && event.target.files[0]) {
            const file = event.target.files[0];
            setAvatarUrl(URL.createObjectURL(file));
            // Here you would typically call a service to upload the file
            // e.g., uploadProfilePicture(file).then(newUrl => setAvatarUrl(newUrl));
        }
    };

    const handleAvatarClick = () => {
        fileInputRef.current?.click();
    };

    if (!student) {
        return null; // or a loading spinner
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
                    <p className="text-muted-foreground">طالب في منصة BioExam</p>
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
                        <div className="text-2xl font-bold">91%</div>
                        <p className="text-xs text-muted-foreground">بناءً على آخر 5 اختبارات</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">الاختبارات المكتملة</CardTitle>
                        <User className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">8</div>
                        <p className="text-xs text-muted-foreground">من أصل 10 اختبارات متاحة</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">مجموع الشارات</CardTitle>
                        <Award className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">3</div>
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
                    {badges.map(badge => (
                        <div key={badge.id} className="flex items-center gap-4 rounded-lg border p-4">
                            <Image src={badge.image} alt={badge.name} width={64} height={64} className="rounded-full" data-ai-hint={badge.dataAiHint} />
                            <div className="flex-grow">
                                <h3 className="font-semibold">{badge.name}</h3>
                                <p className="text-sm text-muted-foreground">مكتسبة في: {badge.date}</p>
                            </div>
                            <Button variant="ghost" size="icon">
                                <Download className="h-5 w-5" />
                                <span className="sr-only">Download Badge</span>
                            </Button>
                        </div>
                    ))}
                </CardContent>
            </Card>
        </div>
    )
}
