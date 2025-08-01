
'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowRight, Book, ChevronLeft, PlusCircle, Trash2 } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useToast } from '@/hooks/use-toast';
import { useSearchParams } from 'next/navigation';

// Mock data for now
const questions = [
    { id: 'q1', text: 'ما هي الوظيفة الرئيسية للميتوكوندريا؟', type: 'اختيار من متعدد' },
    { id: 'q2', text: 'أي عضية مسؤولة عن تغليف البروتينات؟', type: 'اختيار من متعدد' },
    { id: 'q3', text: 'اشرح باختصار عملية البناء الضوئي.', type: 'سؤال مقالي' },
];


export default function ManageQuizPage({ params }: { params: { quizId: string } }) {
    const { quizId } = params;
    const searchParams = useSearchParams();
    const [quiz, setQuiz] = useState<{ title: string, lessonTitle: string, chapterTitle: string } | null>(null);
    const { toast } = useToast();

    useEffect(() => {
        const fetchQuizDetails = async () => {
             const chapterId = searchParams.get('chapterId');
             const lessonId = searchParams.get('lessonId');
             if (!chapterId || !lessonId || !quizId) return;

             try {
                const chapterSnap = await getDoc(doc(db, "curriculum", chapterId));
                const lessonSnap = await getDoc(doc(db, "curriculum", chapterId, "lessons", lessonId));
                const quizSnap = await getDoc(doc(db, "curriculum", chapterId, "lessons", lessonId, "quizzes", quizId));

                if (!quizSnap.exists() || !lessonSnap.exists() || !chapterSnap.exists()) {
                    toast({ title: "خطأ", description: "لم يتم العثور على الاختبار أو الدرس.", variant: "destructive" });
                    return;
                }
                
                setQuiz({
                    title: quizSnap.data().title,
                    lessonTitle: lessonSnap.data().title,
                    chapterTitle: chapterSnap.data().title,
                });

             } catch (error) {
                console.error(error);
                toast({ title: "خطأ", description: "فشل في تحميل تفاصيل الاختبار.", variant: "destructive" });
             }
        }

        fetchQuizDetails();

    }, [quizId, searchParams, toast]);

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                 <Button variant="outline" size="icon" asChild>
                    <Link href="/admin/curriculum">
                        <ArrowRight className="h-4 w-4" />
                    </Link>
                </Button>
                <div>
                     <h1 className="text-2xl font-bold font-headline">إدارة أسئلة الاختبار: {quiz?.title || '...'}</h1>
                     <div className="text-sm text-muted-foreground flex items-center gap-2">
                        <Book className="h-4 w-4" />
                        <span>{quiz?.chapterTitle || '...'} / {quiz?.lessonTitle || '...'}</span>
                     </div>
                </div>
            </div>

            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                        <CardTitle>أسئلة الاختبار</CardTitle>
                        <CardDescription>أضف أو أزل الأسئلة من هذا الاختبار.</CardDescription>
                    </div>
                     <Button>
                        <PlusCircle className="mr-2 h-4 w-4" /> أضف سؤالاً من البنك
                    </Button>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>نص السؤال</TableHead>
                                <TableHead className="w-[150px]">نوع السؤال</TableHead>
                                <TableHead className="w-[100px] text-right">الإجراءات</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {questions.map((question) => (
                                <TableRow key={question.id}>
                                    <TableCell className="font-medium">{question.text}</TableCell>
                                    <TableCell>
                                        <Badge variant="outline">{question.type}</Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                         <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive">
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    )
}
