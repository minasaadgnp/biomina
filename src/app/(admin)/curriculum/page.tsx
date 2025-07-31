'use client';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Edit, FileText, GripVertical, PlusCircle, Trash2 } from 'lucide-react';

const curriculumData = [
  {
    id: 'ch1',
    title: 'الفصل الأول: أساسيات علم الأحياء',
    lessons: [
      {
        id: 'l1-1',
        title: 'الدرس الأول: الخلية وتركيبها',
        quizzes: [
          { id: 'q1', title: 'اختبار قصير عن عضيات الخلية' },
          { id: 'q2', title: 'واجب الانقسام الخلوي' },
        ],
      },
      {
        id: 'l1-2',
        title: 'الدرس الثاني: مقدمة في الوراثة',
        quizzes: [{ id: 'q3', title: 'اختبار أساسيات الوراثة المندلية' }],
      },
    ],
  },
  {
    id: 'ch2',
    title: 'الفصل الثاني: علم البيئة',
    lessons: [
      {
        id: 'l2-1',
        title: 'الدرس الأول: الأنظمة البيئية',
        quizzes: [],
      },
    ],
  },
];

export default function CurriculumPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-headline text-3xl font-bold">خريطة المنهج</h1>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" /> أضف فصلاً جديدًا
        </Button>
      </div>

      <Accordion type="multiple" className="w-full space-y-4">
        {curriculumData.map((chapter) => (
          <AccordionItem key={chapter.id} value={chapter.id} className="rounded-lg border bg-card">
            <AccordionTrigger className="px-6 py-4 font-headline text-lg hover:no-underline">
              <div className='flex items-center gap-4'>
                <GripVertical className="h-5 w-5 text-muted-foreground" />
                <span>{chapter.title}</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-6 pb-4">
              <div className="space-y-4 pt-2">
                {chapter.lessons.map((lesson) => (
                  <Card key={lesson.id}>
                    <CardHeader className='flex-row items-center justify-between'>
                       <div className="flex items-center gap-3">
                        <GripVertical className="h-5 w-5 text-muted-foreground/50" />
                        <CardTitle className='text-base font-medium'>{lesson.title}</CardTitle>
                       </div>
                       <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm"><PlusCircle className="mr-2 h-3 w-3" /> أضف اختبارًا</Button>
                        <Button variant="ghost" size="icon"><Edit className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive"><Trash2 className="h-4 w-4" /></Button>
                       </div>
                    </CardHeader>
                    <CardContent className='pl-12'>
                        {lesson.quizzes.length > 0 ? (
                            <ul className="space-y-2">
                                {lesson.quizzes.map(quiz => (
                                    <li key={quiz.id} className="flex items-center justify-between rounded-md border p-3">
                                        <div className="flex items-center gap-3">
                                            <FileText className="h-4 w-4 text-primary" />
                                            <span className='text-sm'>{quiz.title}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Button variant="ghost" size="sm">عرض النتائج</Button>
                                            <Button variant="ghost" size="icon"><Edit className="h-4 w-4" /></Button>
                                            <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive"><Trash2 className="h-4 w-4" /></Button>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-sm text-muted-foreground">لا توجد اختبارات في هذا الدرس بعد.</p>
                        )}
                    </CardContent>
                  </Card>
                ))}
                 <Button variant="secondary" className="w-full">
                    <PlusCircle className="mr-2 h-4 w-4" /> أضف درسًا جديدًا
                </Button>
                <Card className="border-dashed">
                    <CardHeader>
                        <CardTitle className="text-base font-semibold">الاختبار الشامل للفصل</CardTitle>
                        <CardDescription>هذا الاختبار يغطي جميع الدروس في هذا الفصل.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Button variant="outline"><PlusCircle className="mr-2 h-4 w-4" /> إعداد الاختبار الشامل</Button>
                    </CardContent>
                </Card>
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
