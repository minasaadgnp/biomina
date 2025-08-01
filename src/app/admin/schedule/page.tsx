
'use client';

import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { PlusCircle, Edit, Trash2, Clock, Calendar as CalendarIcon, Loader2 } from 'lucide-react';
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


export default function SchedulePage() {
    const [date, setDate] = useState<Date | undefined>(new Date());
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [loading, setLoading] = useState(true);
    const [isDialogOpen, setDialogOpen] = useState(false);
    const [editingAppointment, setEditingAppointment] = useState<Appointment | null>(null);
    const [formState, setFormState] = useState({
        title: '',
        startTime: '',
        endTime: '',
        notes: ''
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
        setFormState({ title: '', startTime: '', endTime: '', notes: '' });
        setDialogOpen(true);
    };

    const openEditDialog = (appointment: Appointment) => {
        setEditingAppointment(appointment);
        setDate(appointment.date.toDate());
        setFormState({
            title: appointment.title,
            startTime: appointment.startTime,
            endTime: appointment.endTime,
            notes: appointment.notes || '',
        });
        setDialogOpen(true);
    };

    const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormState({ ...formState, [e.target.id]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!date || !formState.title || !formState.startTime || !formState.endTime) {
            toast({ title: "بيانات ناقصة", description: "الرجاء ملء جميع الحقول المطلوبة.", variant: "destructive"});
            return;
        }

        const appointmentData = { ...formState, date };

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
    
    const appointmentsOnSelectedDate = appointments.filter(
        (app) => date && format(app.date.toDate(), 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')
    );

  return (
    <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2 space-y-6">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                        <CardTitle className="font-headline">جدول المواعيد</CardTitle>
                        <CardDescription>أضف وعدّل المواعيد الدراسية أو ساعات المكتب.</CardDescription>
                    </div>
                     <Dialog open={isDialogOpen} onOpenChange={setDialogOpen}>
                        <DialogTrigger asChild>
                            <Button onClick={openAddDialog}><PlusCircle className="mr-2 h-4 w-4" /> إضافة موعد</Button>
                        </DialogTrigger>
                        <DialogContent>
                            <form onSubmit={handleSubmit}>
                                <DialogHeader>
                                    <DialogTitle>{editingAppointment ? 'تعديل موعد' : 'إضافة موعد جديد'}</DialogTitle>
                                </DialogHeader>
                                <div className="grid gap-4 py-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="title">عنوان الموعد</Label>
                                        <Input id="title" placeholder="مثال: حصة مراجعة للفصل الأول" value={formState.title} onChange={handleFormChange} />
                                    </div>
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
                        </div>
                    ) : (
                        <CalendarComponent
                            mode="single"
                            selected={date}
                            onSelect={setDate}
                            className="p-0"
                            classNames={{
                                month: "w-full space-y-4",
                                table: "w-full border-collapse",
                                head_row: "flex justify-between",
                                row: "flex w-full mt-2 justify-between"
                            }}
                            components={{
                                Day: ({ date, displayMonth }) => {
                                    const dayAppointments = appointments.filter(
                                        (app) => format(app.date.toDate(), 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')
                                    );
                                    const isSelected = format(date, 'yyyy-MM-dd') === (globals.date ? format(globals.date, 'yyyy-MM-dd') : '');
                                    return (
                                        <div className="relative">
                                            <span>{format(date, 'd')}</span>
                                            {dayAppointments.length > 0 && (
                                                <div className={`absolute -bottom-1 left-1/2 -translate-x-1/2 h-1 w-4 rounded-full ${isSelected ? 'bg-primary-foreground' : 'bg-primary'}`}></div>
                                            )}
                                        </div>
                                    );
                                },
                            }}
                        />
                    )}
                </CardContent>
            </Card>
        </div>
        <div>
             <Card>
                <CardHeader>
                    <CardTitle className="font-headline flex items-center gap-2">
                        <CalendarIcon className="h-5 w-5" />
                        مواعيد اليوم
                    </CardTitle>
                    <CardDescription>
                        {date ? format(date, 'PPP') : 'الرجاء اختيار يوم'}
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {loading ? (
                        <div className="text-center text-sm text-muted-foreground">جار التحميل...</div>
                    ) : appointmentsOnSelectedDate.length > 0 ? (
                        appointmentsOnSelectedDate.map(app => (
                            <div key={app.id} className="rounded-lg border p-3">
                                <div className="flex justify-between items-start">
                                    <div className="flex-grow">
                                        <p className="font-semibold">{app.title}</p>
                                        <p className="text-sm text-muted-foreground flex items-center gap-2 mt-1">
                                            <Clock className="h-4 w-4" /> {app.startTime} - {app.endTime}
                                        </p>
                                    </div>
                                    <div className="flex gap-1">
                                        <Button variant="ghost" size="icon" onClick={() => openEditDialog(app)}><Edit className="h-4 w-4" /></Button>
                                        <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => handleDelete(app.id!)}><Trash2 className="h-4 w-4" /></Button>
                                    </div>
                                </div>
                                {app.notes && <p className="text-xs text-muted-foreground mt-2 pt-2 border-t">{app.notes}</p>}
                            </div>
                        ))
                    ) : (
                        <p className="text-center text-sm text-muted-foreground py-8">لا توجد مواعيد في هذا اليوم.</p>
                    )}
                </CardContent>
            </Card>
        </div>
    </div>
  )
}
