import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Clock, FileText, CheckCircle, Percent, Star, Calendar } from 'lucide-react';

const quizzes = [
  { 
    id: 1, 
    title: "اختبار دوري: تركيب الخلية", 
    subject: "بيولوجيا الخلية", 
    questions: 15, 
    time: 20, 
    dueDate: "28 أكتوبر 2024",
    status: 'متاح'
  },
  { 
    id: 2, 
    title: "واجب الأسبوع: الوراثة المندلية", 
    subject: "علم الوراثة", 
    questions: 10, 
    time: 15, 
    dueDate: "30 أكتوبر 2024",
    status: 'متاح'
  },
   { 
    id: 3, 
    title: "مراجعة الفصل الأول", 
    subject: "أساسيات علم الأحياء", 
    questions: 25, 
    time: 30, 
    completedDate: "20 أكتوبر 2024",
    score: 93,
    status: 'مكتمل'
  },
   { 
    id: 4, 
    title: "نهائي النظم البيئية", 
    subject: "علم البيئة", 
    questions: 50, 
    time: 60, 
    completedDate: "15 أكتوبر 2024",
    score: 85,
    status: 'مكتمل'
  },
];

export default function StudentQuizzesPage() {
  const availableQuizzes = quizzes.filter(q => q.status === 'متاح');
  const completedQuizzes = quizzes.filter(q => q.status === 'مكتمل');

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-headline text-3xl font-bold mb-4">اختباراتي</h1>
        <p className="text-muted-foreground">هنا يمكنك العثور على جميع اختباراتك المتاحة والمكتملة.</p>
      </div>
      
      <section>
        <h2 className="text-2xl font-headline font-semibold mb-4">الاختبارات المتاحة</h2>
        {availableQuizzes.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2">
            {availableQuizzes.map(quiz => (
              <Card key={quiz.id}>
                <CardHeader>
                  <CardTitle>{quiz.title}</CardTitle>
                  <CardDescription>{quiz.subject}</CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2"><FileText className="w-4 h-4" /> {quiz.questions} سؤال</div>
                  <div className="flex items-center gap-2"><Clock className="w-4 h-4" /> {quiz.time} دقيقة</div>
                  <div className="flex items-center gap-2 col-span-2"><Calendar className="w-4 h-4" /> آخر موعد للتسليم: {quiz.dueDate}</div>
                </CardContent>
                <CardFooter>
                  <Button className="w-full">ابدأ الاختبار الآن</Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground">لا توجد اختبارات متاحة في الوقت الحالي.</p>
        )}
      </section>

      <section>
        <h2 className="text-2xl font-headline font-semibold mb-4">الاختبارات المكتملة</h2>
        <div className="space-y-4">
          {completedQuizzes.map(quiz => (
            <Card key={quiz.id} className="flex flex-col md:flex-row items-center justify-between p-4">
              <div className="flex-grow mb-4 md:mb-0">
                <h3 className="font-semibold text-lg">{quiz.title}</h3>
                <p className="text-sm text-muted-foreground">{quiz.subject}</p>
                 <p className="text-sm text-muted-foreground mt-2 flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-400" />
                    أكملت بتاريخ: {quiz.completedDate}
                 </p>
              </div>
              <div className="flex items-center gap-4 md:gap-8">
                <div className="text-center">
                  <p className="text-2xl font-bold text-primary">{quiz.score}</p>
                  <p className="text-xs text-muted-foreground">الدرجة</p>
                </div>
                 <Button variant="outline">مراجعة الإجابات</Button>
              </div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
