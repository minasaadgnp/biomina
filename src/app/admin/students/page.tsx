
'use client';
import { useState, useEffect, useCallback } from 'react';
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
import { MoreHorizontal, PlusCircle, Edit, Trash2, Loader2 } from 'lucide-react';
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
import { addStudent, getStudents, deleteStudent, Student } from '@/services/students';
import { useToast } from '@/hooks/use-toast';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { format } from 'date-fns';


export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setDialogOpen] = useState(false);
  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentGroup, setNewStudentGroup] = useState('');
  const { toast } = useToast();

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    try {
      const studentsList = await getStudents();
      setStudents(studentsList);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
      console.error("Error fetching students:", error);
      toast({
          title: "خطأ",
          description: `فشل في تحميل قائمة الطلاب: ${errorMessage}`,
          variant: "destructive",
      })
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudentName || !newStudentGroup) {
        toast({
            title: "خطأ",
            description: "الرجاء إدخال اسم الطالب والمجموعة.",
            variant: "destructive",
        })
        return;
    }
    try {
        await addStudent({ name: newStudentName, group: newStudentGroup });
        toast({
            title: "نجاح",
            description: "تمت إضافة الطالب بنجاح.",
        })
        setNewStudentName('');
        setNewStudentGroup('');
        setDialogOpen(false);
        fetchStudents();
    } catch(error) {
        console.error("Error adding student: ", error);
        toast({
            title: "خطأ",
            description: "حدث خطأ أثناء إضافة الطالب.",
            variant: "destructive",
        })
    }
  }

  const handleDeleteStudent = async (id: string) => {
    if(!window.confirm("هل أنت متأكد من أنك تريد حذف هذا الطالب؟")) return;

    try {
        await deleteStudent(id);
        setStudents(prev => prev.filter(s => s.id !== id));
        toast({
            title: "نجاح",
            description: "تم حذف الطالب بنجاح.",
        })
    } catch (error) {
        console.error("Error deleting student: ", error);
        toast({
            title: "خطأ",
            description: "حدث خطأ أثناء حذف الطالب.",
            variant: "destructive",
        })
        fetchStudents();
    }
  }


  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="font-headline">إدارة الطلاب</CardTitle>
        <Dialog open={isDialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
                <Button>
                    <PlusCircle className="mr-2 h-4 w-4" /> أضف طالب
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <form onSubmit={handleAddStudent}>
                    <DialogHeader>
                        <DialogTitle className="font-headline">إضافة طالب جديد</DialogTitle>
                        <DialogDescription>
                            أدخل تفاصيل الطالب لإنشاء حساب جديد. سيتم إنشاء رمز وصول تلقائياً.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="name" className="text-right">الاسم</Label>
                            <Input id="name" placeholder="الاسم الكامل للطالب" className="col-span-3" value={newStudentName} onChange={(e) => setNewStudentName(e.target.value)} />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="group" className="text-right">المجموعة</Label>
                            <Input id="group" placeholder="مثال: الصف 12A" className="col-span-3" value={newStudentGroup} onChange={(e) => setNewStudentGroup(e.target.value)} />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button type="submit">حفظ الطالب</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        {loading ? (
            <div className="flex justify-center items-center h-48">
                <Loader2 className="h-8 w-8 animate-spin" />
                <p className="ml-2">جارٍ تحميل الطلاب...</p>
            </div>
        ) : (
            <Table>
            <TableHeader>
                <TableRow>
                <TableHead className="w-[300px]">الطالب</TableHead>
                <TableHead>المجموعة</TableHead>
                <TableHead>رمز الوصول</TableHead>
                <TableHead>تاريخ الإضافة</TableHead>
                <TableHead className="text-right">الإجراءات</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {students.map((student) => (
                <TableRow key={student.id}>
                    <TableCell>
                    <div className="flex items-center gap-3">
                        <Avatar>
                            <AvatarImage src={`https://placehold.co/40x40/FFFFFF/000000.png?text=${student.name.substring(0,2)}`} alt={student.name} data-ai-hint="student avatar" />
                            <AvatarFallback>{student.name.substring(0,2)}</AvatarFallback>
                        </Avatar>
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
                      {student.createdAt ? format(student.createdAt.toDate(), 'PPP') : 'N/A'}
                    </TableCell>
                    <TableCell className="text-right">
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
                        <DropdownMenuItem className="text-destructive" onClick={() => student.id && handleDeleteStudent(student.id)}>
                            <Trash2 className="mr-2 h-4 w-4" /> حذف
                        </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                    </TableCell>
                </TableRow>
                ))}
            </TableBody>
            </Table>
        )}
      </CardContent>
    </Card>
  );
}
