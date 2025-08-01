
'use client';

import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { PlusCircle, Edit, Trash2, Clock, Calendar as CalendarIcon, Loader2, Info, Repeat } from 'lucide-react';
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
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { getAppointments, addAppointment, updateAppointment, deleteAppointment, Appointment } from '@/services/schedule';
import { Textarea } from '@/components/ui/textarea';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const weekDays = [
  { value: '0', label: 'الأحد' },
  { value: '1', label: 'الاثنين' },
  { value: '2', label: 'الثلاثاء' },
  { value: '3', label: 'الأربعاء' },
  { value: '4', label: 'الخميس' },
  { value: '5', label: 'الجمعة' },
  { value: '6', label: 'السبت' },
];

export default function SchedulePage() {
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [loading, setLoading] = useState(true);
    const [isDialogOpen, setDialogOpen] = useState(false);
    const [editingAppointment, setEditingAppointment] = useState<Appointment | null>(null);
    const [formState, setFormState] = useState<{
        title: string;
        date: Date | undefined;
        startTime: string;
        endTime: string;
        notes: string;
        isRecurring: boolean;
        dayOfWeek: string;
    }>({
        title: '',
        date: new Date(),
        startTime: '',
        endTime: '',
        notes: '',
        isRecurring: false,
        dayOfWeek: '0'
    });

    const { toast } = useToast();

    const fetchAppointments = useCallback(async () => {
        setLoading(true);
        try {
            const data = await getAppointments();
            setAppointments(data);
        } catch (error) {
            console.error(error);
            toast({ title: 'خطأ', description: 'فشل في تحميل المواعيد.', variant: 'destructive' });
        } finally {
            setLoading(false);
        }
    }, [toast]);

    useEffect(() => {
        fetchAppointments();
    }, [fetchAppointments]);
    
    const openAddDialog = () => {
        setEditingAppointment(null);
        setFormState({ title: '', date: new Date(), startTime: '', endTime: '', notes: '', isRecurring: false, dayOfWeek: '0' });
        setDialogOpen(true);
    };

    const openEditDialog = (appointment: Appointment) => {
        setEditingAppointment(appointment);
        setFormState({
            title: appointment.title,
            date: appointment.date ? (appointment.date as any).toDate() : new Date(),
            startTime: appointment.startTime || '',
            endTime: appointment.endTime || '',
            notes: appointment.notes || '',
            isRecurring: appointment.isRecurring || false,
            dayOfWeek: String(appointment.dayOfWeek ?? '0'),
        });
        setDialogOpen(true);
    };

    const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormState({ ...formState, [e.target.id]: e.target.value });
    };

     const handleDateChange = (date: Date | undefined) => {
        setFormState({ ...formState, date: date });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const { title, startTime, endTime, isRecurring, date, dayOfWeek, notes } = formState;

        if (!title || !startTime || !endTime) {
            toast({ title: "بيانات ناقصة", description: "الرجاء ملء حقول العنوان والوقت.", variant: "destructive"});
            return;
        }

        const baseAppointmentData = {
          title,
          notes,
          startTime,
          endTime,
          isRecurring,
        };

        let appointmentData: Omit<Appointment, 'id' | 'createdAt'>;

        if (isRecurring) {
          appointmentData = {
            ...baseAppointmentData,
            dayOfWeek: Number(dayOfWeek)
          };
        } else {
          if (!date) {
            toast({ title: "بيانات ناقصة", description: "الرجاء تحديد تاريخ للموعد غير المتكرر.", variant: "destructive"});
            return;
          }
          appointmentData = {
            ...baseAppointmentData,
            date: date
          };
        }

        try {
            if (editingAppointment) {
                await updateAppointment(editingAppointment.id!, appointmentData);
                toast({ title: "نجاح", description: "تم تحديث الموعد بنجاح." });
            } else {
                await addAppointment(appointmentData);
                toast({ title: "نجاح", description: "تمت إضافة الموعد بنجاح." });
            }
            setDialogOpen(false);
            fetchAppointments();
        } catch (error) {
            console.error(error);
            toast({ title: "خطأ", description: "فشل في حفظ الموعد.", variant: "destructive" });
        }
    };

    const handleDelete = async (id: string) => {
        if (!window.confirm("هل أنت متأكد من أنك تريد حذف هذا الموعد؟")) return;
        try {
            await deleteAppointment(id);
            toast({ title: "نجاح", description: "تم حذف الموعد." });
            fetchAppointments();
        } catch (error) {
            console.error(error);
            toast({ title: "خطأ", description: "فشل في حذف الموعد.", variant: "destructive" });
        }
    };
    

  return (
    <div className="space-y-6">
       <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <div>
                    <CardTitle className="font-headline">جدول المواعيد</CardTitle>
                    <CardDescription>أضف وعدّل المواعيد الدراسية (لمرة واحدة أو متكررة أسبوعيًا).</CardDescription>
                </div>
                <Dialog open={isDialogOpen} onOpenChange={setDialogOpen}>
                    <DialogTrigger asChild>
                        <Button onClick={openAddDialog}><PlusCircle className="mr-2 h-4 w-4" /> إضافة موعد</Button>
                    </DialogTrigger>
                    <DialogContent>
                        <form onSubmit={handleSubmit}>
                            <DialogHeader>
                                <DialogTitle className="font-headline">{editingAppointment ? 'تعديل موعد' : 'إضافة موعد جديد'}</DialogTitle>
                            </DialogHeader>
                            <div className="grid gap-4 py-4">
                                <div className="space-y-2">
                                    <Label htmlFor="title">عنوان الموعد</Label>
                                    <Input id="title" placeholder="مثال: حصة مراجعة للفصل الأول" value={formState.title} onChange={handleFormChange} />
                                </div>
                                
                                <div className="flex items-center space-x-2 space-x-reverse">
                                    <Switch id="isRecurring" checked={formState.isRecurring} onCheckedChange={(checked) => setFormState({...formState, isRecurring: checked})} />
                                    <Label htmlFor="isRecurring">موعد متكرر أسبوعيًا؟</Label>
                                </div>

                                {formState.isRecurring ? (
                                    <div className="space-y-2">
                                        <Label>اليوم</Label>
                                        <Select value={formState.dayOfWeek} onValueChange={(value) => setFormState({...formState, dayOfWeek: value})}>
                                            <SelectTrigger>
                                                <SelectValue placeholder="اختر يومًا" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {weekDays.map(day => (
                                                    <SelectItem key={day.value} value={String(day.value)}>{day.label}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                ) : (
                                    <div className="space-y-2">
                                        <Label>التاريخ</Label>
                                        <Popover>
                                            <PopoverTrigger asChild>
                                            <Button
                                                variant={'outline'}
                                                className={cn('w-full justify-start text-left font-normal', !formState.date && 'text-muted-foreground')}
                                            >
                                                <CalendarIcon className="mr-2 h-4 w-4" />
                                                {formState.date ? format(formState.date, 'PPP') : <span>اختر تاريخًا</span>}
                                            </Button>
                                            </PopoverTrigger>
                                            <PopoverContent className="w-auto p-0">
                                            <Calendar mode="single" selected={formState.date} onSelect={handleDateChange} initialFocus />
                                            </PopoverContent>
                                        </Popover>
                                    </div>
                                )}

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="startTime">وقت البدء</Label>
                                        <Input id="startTime" type="time" value={formState.startTime} onChange={handleFormChange} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="endTime">وقت الانتهاء</Label>
                                        <Input id="endTime" type="time" value={formState.endTime} onChange={handleFormChange} />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="notes">ملاحظات (اختياري)</Label>
                                    <Textarea id="notes" placeholder="أي تفاصيل إضافية عن الموعد" value={formState.notes} onChange={handleFormChange} />
                                </div>
                            </div>
                            <DialogFooter>
                                <Button type="submit">حفظ</Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </CardHeader>
            <CardContent>
                    {loading ? (
                         <div className="flex justify-center items-center h-48">
                            <Loader2 className="h-8 w-8 animate-spin" />
                            <p className="ml-2">جارٍ تحميل المواعيد...</p>
                        </div>
                    ) : appointments.length > 0 ? (
                        <div className="space-y-4">
                            {appointments.map(app => (
                                <div key={app.id} className="rounded-lg border p-4 flex items-center justify-between">
                                    <div className="flex-grow">
                                        <p className="font-semibold text-lg">{app.title}</p>
                                        <div className="flex items-center gap-6 text-sm text-muted-foreground mt-2">
                                            {app.isRecurring ? (
                                                <div className="flex items-center gap-2">
                                                    <Repeat className="h-4 w-4" />
                                                    <span>كل يوم {weekDays.find(d => d.value === String(app.dayOfWeek))?.label}</span>
                                                </div>
                                            ) : (
                                                <div className="flex items-center gap-2">
                                                    <CalendarIcon className="h-4 w-4" /> 
                                                    <span>{format((app.date as any).toDate(), 'PPP')}</span>
                                                </div>
                                            )}
                                            <div className="flex items-center gap-2">
                                                <Clock className="h-4 w-4" /> 
                                                <span>{app.startTime} - {app.endTime}</span>
                                            </div>
                                        </div>
                                        {app.notes && <p className="text-xs text-muted-foreground mt-2 pt-2 border-t">{app.notes}</p>}
                                    </div>
                                    <div className="flex gap-1">
                                        <Button variant="ghost" size="icon" onClick={() => openEditDialog(app)}><Edit className="h-4 w-4" /></Button>
                                        <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => handleDelete(app.id!)}><Trash2 className="h-4 w-4" /></Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-12 text-center">
                            <Info className="h-12 w-12 text-muted-foreground" />
                            <h3 className="mt-4 text-lg font-semibold">لا توجد مواعيد قادمة</h3>
                            <p className="mt-2 text-sm text-muted-foreground">
                            انقر على "إضافة موعد" لإنشاء حصة أو موعد جديد.
                            </p>
                        </div>
                    )}
            </CardContent>
        </Card>
    </div>
  )
}

    