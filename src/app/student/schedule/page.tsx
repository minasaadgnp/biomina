
'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Clock, Calendar as CalendarIcon, Loader2, Info, Repeat } from 'lucide-react';
import { format } from 'date-fns';
import { getAppointments, Appointment } from '@/services/schedule';
import { useToast } from '@/hooks/use-toast';

const weekDays = [
  { value: 0, label: 'الأحد' },
  { value: 1, label: 'الاثنين' },
  { value: 2, label: 'الثلاثاء' },
  { value: 3, label: 'الأربعاء' },
  { value: 4, label: 'الخميس' },
  { value: 5, label: 'الجمعة' },
  { value: 6, label: 'السبت' },
];

export default function StudentSchedulePage() {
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

    return (
        <div className="space-y-6">
            <div>
                <h1 className="font-headline text-3xl font-bold">الجدول الزمني</h1>
                <p className="text-muted-foreground">اطلع على جدول الحصص والمواعيد المهمة القادمة.</p>
            </div>
             <Card>
                <CardHeader>
                    <CardTitle className="font-headline flex items-center gap-2">
                        <CalendarIcon className="h-5 w-5" />
                        المواعيد القادمة
                    </CardTitle>
                    <CardDescription>
                        قائمة بجميع الحصص والمواعيد القادمة (لمرة واحدة أو متكررة).
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {loading ? (
                        <div className="flex justify-center items-center h-48">
                            <Loader2 className="h-8 w-8 animate-spin" />
                            <p className="ml-2">جارٍ تحميل المواعيد...</p>
                        </div>
                    ) : appointments.length > 0 ? (
                        appointments.map(app => (
                            <div key={app.id} className="rounded-lg border bg-card-foreground/5 p-4">
                                <p className="font-semibold text-lg">{app.title}</p>
                                <div className="flex items-center gap-6 text-sm text-muted-foreground mt-2">
                                     {app.isRecurring ? (
                                        <div className="flex items-center gap-2">
                                            <Repeat className="h-4 w-4" />
                                            <span>كل يوم {weekDays.find(d => d.value === app.dayOfWeek)?.label}</span>
                                        </div>
                                    ) : (
                                        <div className="flex items-center gap-2">
                                            <CalendarIcon className="h-4 w-4" /> 
                                            <span>{format(app.date instanceof Date ? app.date : (app.date as any).toDate(), 'PPP')}</span>
                                        </div>
                                    )}
                                    <div className="flex items-center gap-2">
                                        <Clock className="h-4 w-4" /> 
                                        <span>{app.startTime} - {app.endTime}</span>
                                    </div>
                                </div>
                                {app.notes && <p className="text-sm text-muted-foreground mt-3 pt-3 border-t">{app.notes}</p>}
                            </div>
                        ))
                    ) : (
                         <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-12 text-center">
                            <Info className="h-12 w-12 text-muted-foreground" />
                            <h3 className="mt-4 text-lg font-semibold">لا توجد مواعيد قادمة</h3>
                            <p className="mt-2 text-sm text-muted-foreground">
                                لم يقم المعلم بإضافة أي مواعيد في الوقت الحالي.
                            </p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
