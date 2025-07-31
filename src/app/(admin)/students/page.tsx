'use client';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { MoreHorizontal, PlusCircle, User, Edit, Trash2 } from 'lucide-react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
  } from "@/components/ui/dialog"
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';

const students = [
  {
    id: 1,
    name: 'عائشة الفارسي',
    group: 'الصف 12A',
    accessCode: 'BIO-A1B2C3',
    avatar: 'https://placehold.co/40x40.png?text=AA',
    dataAiHint: 'female student'
  },
  {
    id: 2,
    name: 'محمد البلوشي',
    group: 'الصف 12B',
    accessCode: 'BIO-D4E5F6',
    avatar: 'https://placehold.co/40x40.png?text=MA',
    dataAiHint: 'male student'
  },
  {
    id: 3,
    name: 'فاطمة الحبسي',
    group: 'الصف 12A',
    accessCode: 'BIO-G7H8I9',
    avatar: 'https://placehold.co/40x40.png?text=FA',
    dataAiHint: 'female student'
  },
  {
    id: 4,
    name: 'يوسف الخنجري',
    group: 'الصف 12C',
    accessCode: 'BIO-J1K2L3',
    avatar: 'https://placehold.co/40x40.png?text=YA',
    dataAiHint: 'male student'
  },
];

export default function StudentsPage() {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="font-headline">إدارة الطلاب</CardTitle>
        <Dialog>
            <DialogTrigger asChild>
                <Button>
                    <PlusCircle className="mr-2 h-4 w-4" /> أضف طالب
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle className="font-headline">إضافة طالب جديد</DialogTitle>
                    <DialogDescription>
                        أدخل تفاصيل الطالب لإنشاء حساب جديد. سيتم إنشاء رمز وصول تلقائياً.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="name" className="text-right">الاسم</Label>
                        <Input id="name" placeholder="الاسم الكامل للطالب" className="col-span-3" />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="group" className="text-right">المجموعة</Label>
                        <Input id="group" placeholder="مثال: الصف 12A" className="col-span-3" />
                    </div>
                </div>
                <DialogFooter>
                    <Button type="submit">حفظ الطالب</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>الطالب</TableHead>
              <TableHead>المجموعة</TableHead>
              <TableHead>رمز الوصول</TableHead>
              <TableHead>
                <span className="sr-only">الإجراءات</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {students.map((student) => (
              <TableRow key={student.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <img src={student.avatar} alt={student.name} className="h-8 w-8 rounded-full" data-ai-hint={student.dataAiHint} />
                    <span className="font-medium">{student.name}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant="outline">{student.group}</Badge>
                </TableCell>
                <TableCell>
                  <span className="font-mono text-sm">{student.accessCode}</span>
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
                      <DropdownMenuLabel>الإجراءات</DropdownMenuLabel>
                      <DropdownMenuItem><Edit className="mr-2 h-4 w-4" /> تعديل</DropdownMenuItem>
                      <DropdownMenuItem className="text-destructive">
                        <Trash2 className="mr-2 h-4 w-4" /> حذف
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
