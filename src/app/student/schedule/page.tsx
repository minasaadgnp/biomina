
'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { Clock, Calendar as CalendarIcon, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { getAppointments, Appointment } from '@/services/schedule';
import { useToast } from '@/hooks/use-toast';

export default function StudentSchedulePage() {
    const [date, setDate] = useState<Date | undefined>(new Date());
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [loading, setLoading] = useState(true);
    const { toast } = useToast();

    const fetchAppointments = useCallback(async () => {
        setLoading(true);
        try {
            const data = await getAppointments();
            setAppointments(data);
        } catch (error) {
            console.error(error);
            toast({ title: 'خطأ', description: 'فشل في تحميل جدول المواعيد.', variant: 'destructive' });
        } finally {
            setLoading(false);
        }
    }, [toast]);

    useEffect(() => {
        fetchAppointments();
    }, [fetchAppointments]);

    const appointmentsOnSelectedDate = appointments.filter(
        (app) => date && format(app.date.toDate(), 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')
    );

    return (
        <div className="space-y-6">
            <div>
                <h1 className="font-headline text-3xl font-bold">الجدول الزمني</h1>
                <p className="text-muted-foreground">اطلع على جدول الحصص والمواعيد المهمة.</p>
            </div>
            <div className="grid gap-6 md:grid-cols-3">
                <div className="md:col-span-2">
                    <Card>
                        <CardContent className="p-2 md:p-4">
                            {loading ? (
                                <div className="flex justify-center items-center h-96">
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
                                        Day: ({ date }) => {
                                            const dayAppointments = appointments.filter(
                                                (app) => format(app.date.toDate(), 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')
                                            );
                                             const isSelected = globals.date && format(date, 'yyyy-MM-dd') === format(globals.date, 'yyyy-MM-dd');
                                            return (
                                                <div className="relative flex items-center justify-center h-full w-full">
                                                    <span>{format(date, 'd')}</span>
                                                    {dayAppointments.length > 0 && (
                                                        <div className={`absolute bottom-1 h-1 w-4 rounded-full ${isSelected ? 'bg-primary-foreground' : 'bg-primary'}`}></div>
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
                                    <div key={app.id} className="rounded-lg border bg-card-foreground/5 p-3">
                                        <p className="font-semibold">{app.title}</p>
                                        <p className="text-sm text-muted-foreground flex items-center gap-2 mt-1">
                                            <Clock className="h-4 w-4" /> {app.startTime} - {app.endTime}
                                        </p>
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
        </div>
    );
}
