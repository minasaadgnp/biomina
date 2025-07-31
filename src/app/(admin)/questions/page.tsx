'use client';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Textarea } from '@/components/ui/textarea';
import { CheckCircle, Edit, PlusCircle, Trash2 } from 'lucide-react';

const questionBank = [
  {
    category: 'الفصل الأول: بيولوجيا الخلية',
    questions: [
      {
        id: 'q1',
        text: 'ما هي الوظيفة الرئيسية للميتوكوندريا؟',
        choices: ['البناء الضوئي', 'التنفس الخلوي', 'تخليق البروتين', 'التخلص من الفضلات'],
        answer: 'التنفس الخلوي',
        explanation: 'تُعرف الميتوكوندريا بأنها "محطات الطاقة" للخلية لأنها تولد معظم إمدادات الخلية من أدينوسين ثلاثي الفوسفات (ATP)، الذي يستخدم كمصدر للطاقة الكيميائية.',
      },
      {
        id: 'q2',
        text: 'أي عضية مسؤولة عن تغليف البروتينات؟',
        choices: ['النواة', 'الريبوسوم', 'جهاز جولجي', 'الشبكة الإندوبلازمية'],
        answer: 'جهاز جولجي',
        explanation: 'يقوم جهاز جولجي بتعديل وفرز وتغليف البروتينات للإفراز. كما يشارك في نقل الدهون حول الخلية.',
      },
    ],
  },
  {
    category: 'الفصل الثاني: علم الوراثة',
    questions: [
      {
        id: 'q3',
        text: 'ماذا يمثل اختصار DNA؟',
        choices: ['الحمض النووي الريبوزي منقوص الأكسجين', 'حمض الديرونوكليك', 'حمض الريبوسوم المشوه', 'المغذيات الريبوزية منقوصة الأكسجين'],
        answer: 'الحمض النووي الريبوزي منقوص الأكسجين',
        explanation: 'الحمض النووي (DNA) هو جزيء يتكون من سلسلتين من عديد النوكليوتيد تلتفان حول بعضهما البعض لتشكيل لولب مزدوج يحمل التعليمات الوراثية.',
      },
    ],
  },
];

export default function QuestionsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-headline text-3xl font-bold">بنك الأسئلة</h1>
        <Dialog>
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" /> أضف سؤالاً جديداً
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle className="font-headline">أضف سؤالاً جديداً</DialogTitle>
              <DialogDescription>
                املأ النموذج لإضافة سؤال جديد إلى البنك.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="category">الفئة/الفصل</Label>
                <Input id="category" placeholder="مثال: الفصل الثالث: علم البيئة" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="question-text">نص السؤال</Label>
                <Textarea id="question-text" placeholder="ما هي محطة الطاقة في الخلية؟" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="question-image">صورة (اختياري)</Label>
                <Input id="question-image" type="file" />
              </div>
              <div className="space-y-2">
                <Label>الخيارات والإجابة الصحيحة</Label>
                <RadioGroup defaultValue="option-1" className="space-y-2">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <RadioGroupItem value={`option-${i+1}`} id={`option-${i+1}`} />
                      <Input placeholder={`خيار ${i+1}`} />
                    </div>
                  ))}
                </RadioGroup>
              </div>
              <div className="space-y-2">
                <Label htmlFor="explanation">شرح (اختياري)</Label>
                <Textarea id="explanation" placeholder="اشرح لماذا الإجابة الصحيحة هي الصحيحة." />
              </div>
            </div>
            <DialogFooter>
              <Button type="submit">حفظ السؤال</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Accordion type="multiple" className="w-full space-y-4">
        {questionBank.map((group, index) => (
          <AccordionItem key={index} value={`item-${index}`} className="rounded-lg border bg-card px-4">
            <AccordionTrigger className="font-headline text-lg hover:no-underline">
              {group.category}
            </AccordionTrigger>
            <AccordionContent>
              <div className="space-y-4 pt-2">
                {group.questions.map((q) => (
                  <div key={q.id} className="rounded-md border p-4">
                    <div className="flex items-start justify-between">
                        <p className="font-semibold">{q.text}</p>
                        <div className="flex items-center gap-2">
                            <Button variant="ghost" size="icon"><Edit className="h-4 w-4" /></Button>
                            <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive"><Trash2 className="h-4 w-4" /></Button>
                        </div>
                    </div>
                    <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {q.choices.map((choice, i) => (
                            <div key={i} className={`flex items-center gap-2 rounded-md p-2 text-sm ${
                                choice === q.answer
                                ? 'bg-green-500/10 text-green-300'
                                : 'bg-muted/50'
                            }`}>
                                {choice === q.answer && <CheckCircle className="h-4 w-4" />}
                                <span>{choice}</span>
                            </div>
                        ))}
                    </div>
                    {q.explanation && (
                        <div className="mt-4 rounded-md border border-dashed border-primary/50 bg-primary/10 p-3 text-sm">
                            <p className="font-semibold text-primary">شرح:</p>
                            <p className="text-muted-foreground">{q.explanation}</p>
                        </div>
                    )}
                  </div>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
