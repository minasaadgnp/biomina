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
    category: 'Chapter 1: Cell Biology',
    questions: [
      {
        id: 'q1',
        text: 'What is the main function of the mitochondria?',
        choices: ['Photosynthesis', 'Cellular Respiration', 'Protein Synthesis', 'Waste Disposal'],
        answer: 'Cellular Respiration',
        explanation: 'Mitochondria are known as the powerhouses of the cell because they generate most of the cell\'s supply of adenosine triphosphate (ATP), used as a source of chemical energy.',
      },
      {
        id: 'q2',
        text: 'Which organelle is responsible for packaging proteins?',
        choices: ['Nucleus', 'Ribosome', 'Golgi Apparatus', 'Endoplasmic Reticulum'],
        answer: 'Golgi Apparatus',
        explanation: 'The Golgi apparatus modifies, sorts, and packages proteins for secretion. It is also involved in the transport of lipids around the cell.',
      },
    ],
  },
  {
    category: 'Chapter 2: Genetics',
    questions: [
      {
        id: 'q3',
        text: 'What does DNA stand for?',
        choices: ['Deoxyribonucleic Acid', 'Dironucleic Acid', 'Denatured Ribosome Acid', 'Deoxyribo Nutrient Acid'],
        answer: 'Deoxyribonucleic Acid',
        explanation: 'DNA is a molecule composed of two polynucleotide chains that coil around each other to form a double helix carrying genetic instructions.',
      },
    ],
  },
];

export default function QuestionsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-headline text-3xl font-bold">Question Bank</h1>
        <Dialog>
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" /> Add New Question
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle className="font-headline">Add New Question</DialogTitle>
              <DialogDescription>
                Fill out the form to add a new question to the bank.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="category">Category/Chapter</Label>
                <Input id="category" placeholder="e.g., Chapter 3: Ecology" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="question-text">Question Text</Label>
                <Textarea id="question-text" placeholder="What is the powerhouse of the cell?" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="question-image">Image (Optional)</Label>
                <Input id="question-image" type="file" />
              </div>
              <div className="space-y-2">
                <Label>Choices & Correct Answer</Label>
                <RadioGroup defaultValue="option-1" className="space-y-2">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <RadioGroupItem value={`option-${i+1}`} id={`option-${i+1}`} />
                      <Input placeholder={`Choice ${i+1}`} />
                    </div>
                  ))}
                </RadioGroup>
              </div>
              <div className="space-y-2">
                <Label htmlFor="explanation">Explanation (Optional)</Label>
                <Textarea id="explanation" placeholder="Explain why the correct answer is right." />
              </div>
            </div>
            <DialogFooter>
              <Button type="submit">Save Question</Button>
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
                            <p className="font-semibold text-primary">Explanation:</p>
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
