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
import { MoreHorizontal, PlusCircle, Calendar as CalendarIcon, Edit, Trash2 } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { useState } from 'react';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';

const quizzes = [
  { id: 1, title: 'Advanced Genetics', questions: 25, dueDate: '2024-10-25', status: 'Active' },
  { id: 2, title: 'Cell Biology Basics', questions: 15, dueDate: '2024-10-20', status: 'Active' },
  { id: 3, title: 'Ecosystems Final', questions: 50, dueDate: '2024-09-30', status: 'Completed' },
  { id: 4, title: 'Human Anatomy Intro', questions: 20, dueDate: '2024-11-01', status: 'Draft' },
];

const availableQuestions = [
    { id: "q1", text: "What is the main function of the mitochondria?" },
    { id: "q2", text: "Which organelle is responsible for packaging proteins?" },
    { id: "q3", text: "What does DNA stand for?" },
    { id: "q4", text: "Photosynthesis primarily occurs in which organelle?" },
    { id: "q5", text: "What are the basic building blocks of proteins?" },
];

export default function QuizzesPage() {
  const [date, setDate] = useState<Date>();

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="font-headline">Quiz Management</CardTitle>
        <Dialog>
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" /> Create Quiz
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle className="font-headline">Create New Quiz</DialogTitle>
              <DialogDescription>Configure the details for your new quiz.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-6 py-4">
              <div className="space-y-2">
                <Label htmlFor="title">Quiz Title</Label>
                <Input id="title" placeholder="e.g., Final Exam on Ecology" />
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-2">
                    <Label>Due Date</Label>
                    <Popover>
                        <PopoverTrigger asChild>
                        <Button
                            variant={'outline'}
                            className={cn('w-full justify-start text-left font-normal', !date && 'text-muted-foreground')}
                        >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {date ? format(date, 'PPP') : <span>Pick a date</span>}
                        </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                        <Calendar mode="single" selected={date} onSelect={setDate} initialFocus />
                        </PopoverContent>
                    </Popover>
                </div>
                <div className="space-y-2">
                    <Label>Timing Rule</Label>
                    <RadioGroup defaultValue="total" className="flex items-center space-x-4">
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="total" id="r1" />
                            <Label htmlFor="r1">Total Time</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="per_question" id="r2" />
                            <Label htmlFor="r2">Time Per Question</Label>
                        </div>
                    </RadioGroup>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="time">Time (in minutes/seconds)</Label>
                <Input id="time" type="number" placeholder="e.g., 30 (for 30 min) or 60 (for 60s/question)" />
              </div>
              <div className="space-y-2">
                <Label>Select Questions</Label>
                <ScrollArea className="h-48 w-full rounded-md border p-4">
                    <div className="space-y-2">
                    {availableQuestions.map(q => (
                        <div key={q.id} className="flex items-center space-x-2">
                            <Checkbox id={q.id} />
                            <Label htmlFor={q.id} className="font-normal">{q.text}</Label>
                        </div>
                    ))}
                    </div>
                </ScrollArea>
              </div>
            </div>
            <DialogFooter>
              <Button type="submit">Save Quiz</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Questions</TableHead>
              <TableHead>Due Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>
                <span className="sr-only">Actions</span>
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
                        <span className="sr-only">Toggle menu</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem><Edit className="mr-2 h-4 w-4" /> Edit</DropdownMenuItem>
                      <DropdownMenuItem className="text-destructive">
                        <Trash2 className="mr-2 h-4 w-4" /> Delete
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
