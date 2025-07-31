'use client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreHorizontal, PlusCircle, Calendar as CalendarIcon, Edit, Trash2, X } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { useState } from 'react';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Textarea } from '@/components/ui/textarea';

const quizzes = [
  { id: 1, title: 'Advanced Genetics', questions: 25, dueDate: '2024-10-25', status: 'Active' },
  { id: 2, title: 'Cell Biology Basics', questions: 15, dueDate: '2024-10-20', status: 'Active' },
  { id: 3, title: 'Ecosystems Final', questions: 50, dueDate: '2024-09-30', status: 'Completed' },
  { id: 4, title: 'Human Anatomy Intro', questions: 20, dueDate: '2024-11-01', status: 'Draft' },
];

interface Question {
  id: number;
  text: string;
  choices: string[];
  correctAnswer: number;
}

export default function QuizzesPage() {
  const [date, setDate] = useState<Date>();
  const [questions, setQuestions] = useState<Question[]>([]);

  const addQuestion = () => {
    setQuestions([...questions, { id: Date.now(), text: '', choices: ['', '', '', ''], correctAnswer: 0 }]);
  };

  const removeQuestion = (id: number) => {
    setQuestions(questions.filter(q => q.id !== id));
  };

  const handleQuestionChange = (id: number, field: keyof Question, value: any) => {
    setQuestions(questions.map(q => q.id === id ? { ...q, [field]: value } : q));
  };

  const handleChoiceChange = (id: number, choiceIndex: number, value: string) => {
    setQuestions(questions.map(q => {
      if (q.id === id) {
        const newChoices = [...q.choices];
        newChoices[choiceIndex] = value;
        return { ...q, choices: newChoices };
      }
      return q;
    }));
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="font-headline">إدارة الاختبارات</CardTitle>
        <Dialog>
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="ml-2 h-4 w-4" /> إنشاء اختبار
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-4xl">
            <DialogHeader>
              <DialogTitle className="font-headline">إنشاء اختبار جديد</DialogTitle>
              <DialogDescription>قم بتهيئة تفاصيل اختبارك الجديد وأضف الأسئلة مباشرة.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-6 py-4 max-h-[70vh] overflow-y-auto pr-6">
              <div className="space-y-2">
                <Label htmlFor="title">عنوان الاختبار</Label>
                <Input id="title" placeholder="مثال: الاختبار النهائي في علم البيئة" />
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-2">
                    <Label>تاريخ الاستحقاق</Label>
                    <Popover>
                        <PopoverTrigger asChild>
                        <Button
                            variant={'outline'}
                            className={cn('w-full justify-start text-left font-normal', !date && 'text-muted-foreground')}
                        >
                            <CalendarIcon className="ml-2 h-4 w-4" />
                            {date ? format(date, 'PPP') : <span>اختر تاريخًا</span>}
                        </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                        <Calendar mode="single" selected={date} onSelect={setDate} initialFocus />
                        </PopoverContent>
                    </Popover>
                </div>
                <div className="space-y-2">
                    <Label>قاعدة التوقيت</Label>
                    <RadioGroup defaultValue="total" className="flex items-center space-x-4">
                        <div className="flex items-center space-x-2">
                            <Label htmlFor="r1">الوقت الإجمالي</Label>
                            <RadioGroupItem value="total" id="r1" />
                        </div>
                        <div className="flex items-center space-x-2">
                            <Label htmlFor="r2">وقت لكل سؤال</Label>
                            <RadioGroupItem value="per_question" id="r2" />
                        </div>
                    </RadioGroup>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="time">الوقت (بالدقائق/بالثواني)</Label>
                <Input id="time" type="number" placeholder="مثال: 30 (لمدة 30 دقيقة) أو 60 (لمدة 60 ثانية/سؤال)" />
              </div>

              <div className="space-y-4">
                <Label className="text-lg font-semibold">أسئلة الاختبار</Label>
                {questions.map((q, qIndex) => (
                  <div key={q.id} className="space-y-3 rounded-md border bg-card p-4 relative">
                    <Button variant="ghost" size="icon" className="absolute top-2 right-2 text-destructive" onClick={() => removeQuestion(q.id)}>
                      <X className="h-4 w-4" />
                    </Button>
                    <div className="space-y-2">
                      <Label htmlFor={`question-${q.id}`}>نص السؤال {qIndex + 1}</Label>
                      <Textarea id={`question-${q.id}`} placeholder="ما هي وظيفة الميتوكوندريا؟" value={q.text} onChange={e => handleQuestionChange(q.id, 'text', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                      <Label>الخيارات والإجابة الصحيحة</Label>
                      <RadioGroup value={String(q.correctAnswer)} onValueChange={value => handleQuestionChange(q.id, 'correctAnswer', parseInt(value, 10))} className="space-y-2">
                        {q.choices.map((choice, i) => (
                          <div key={i} className="flex items-center gap-2">
                            <RadioGroupItem value={String(i)} id={`option-${q.id}-${i}`} />
                            <Input placeholder={`خيار ${i + 1}`} value={choice} onChange={e => handleChoiceChange(q.id, i, e.target.value)} />
                          </div>
                        ))}
                      </RadioGroup>
                    </div>
                  </div>
                ))}
                <Button variant="outline" onClick={addQuestion}>
                  <PlusCircle className="ml-2 h-4 w-4" /> أضف سؤالاً جديداً
                </Button>
              </div>

            </div>
            <DialogFooter>
              <Button type="submit">حفظ الاختبار</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>العنوان</TableHead>
              <TableHead>الأسئلة</TableHead>
              <TableHead>تاريخ الاستحقاق</TableHead>
              <TableHead>الحالة</TableHead>
              <TableHead>
                <span className="sr-only">الإجراءات</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {quizzes.map((quiz) => (
              <TableRow key={quiz.id}>
                <TableCell className="font-medium">{quiz.title}</TableCell>
                <TableCell>{quiz.questions}</TableCell>
                <TableCell>{quiz.dueDate}</TableCell>
                <TableCell>
                  <Badge
                    variant={
                      quiz.status === 'Active'
                        ? 'default'
                        : quiz.status === 'Completed'
                        ? 'secondary'
                        : 'outline'
                    }
                    className={quiz.status === 'Active' ? "bg-green-500/80 text-primary-foreground" : ""}
                  >
                    {quiz.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button aria-haspopup="true" size="icon" variant="ghost">
                        <MoreHorizontal className="h-4 w-4" />
                        <span className="sr-only">تبديل القائمة</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem><Edit className="ml-2 h-4 w-4" /> تعديل</DropdownMenuItem>
                      <DropdownMenuItem className="text-destructive">
                        <Trash2 className="ml-2 h-4 w-4" /> حذف
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
