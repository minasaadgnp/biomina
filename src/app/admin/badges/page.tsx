
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import { PlusCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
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
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { addBadge, getBadges, Badge } from '@/services/badges';
import { getAllQuizzes, QuizWithContext } from '@/services/curriculum';

export default function BadgesPage() {
  const [badges, setBadges] = useState<Badge[]>([]);
  const [allQuizzes, setAllQuizzes] = useState<QuizWithContext[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setDialogOpen] = useState(false);
  const [isQuizzesLoading, setQuizzesLoading] = useState(false);
  const [isSaving, setSaving] = useState(false);
  const { toast } = useToast();

  const [newBadge, setNewBadge] = useState<{
    name: string;
    description: string;
    imageFile: File | null;
    linkedQuizId: string;
  }>({
    name: '',
    description: '',
    imageFile: null,
    linkedQuizId: 'no-quiz',
  });
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const fetchBadges = useCallback(async () => {
    setLoading(true);
    try {
      const badgesData = await getBadges();
      setBadges(badgesData);
    } catch (error) {
      console.error(error);
      toast({
        title: 'خطأ',
        description: 'فشل في تحميل الشارات الموجودة.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchBadges();
  }, [fetchBadges]);

  const fetchQuizzes = useCallback(async () => {
    if (allQuizzes.length > 0) return; // Don't re-fetch if already loaded
    setQuizzesLoading(true);
    try {
        const quizzesData = await getAllQuizzes();
        setAllQuizzes(quizzesData);
    } catch (error) {
        console.error(error);
        toast({
            title: 'خطأ',
            description: 'فشل في تحميل قائمة الاختبارات.',
            variant: 'destructive',
        });
    } finally {
        setQuizzesLoading(false);
    }
  }, [allQuizzes.length, toast]);

  const resetForm = () => {
    setNewBadge({
        name: '',
        description: '',
        imageFile: null,
        linkedQuizId: 'no-quiz',
    });
    setImagePreview(null);
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBadge.name || !newBadge.description || !newBadge.imageFile) {
        toast({ title: "بيانات ناقصة", description: "الرجاء ملء الاسم والوصف واختيار صورة.", variant: "destructive" });
        return;
    }
    setSaving(true);
    try {
        const badgeData: any = {
            name: newBadge.name,
            description: newBadge.description,
            imageFile: newBadge.imageFile,
        };

        // Only include linkedQuizId if it's a real quiz ID
        if (newBadge.linkedQuizId && newBadge.linkedQuizId !== 'no-quiz') {
            badgeData.linkedQuizId = newBadge.linkedQuizId;
        }

        await addBadge(badgeData);
        toast({ title: "نجاح", description: "تمت إضافة الشارة بنجاح."});
        setDialogOpen(false);
        resetForm();
        fetchBadges(); // Refresh list
    } catch (error) {
        console.error(error);
        toast({ title: "خطأ", description: "فشل في حفظ الشارة.", variant: "destructive" });
    } finally {
        setSaving(false);
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
        const file = e.target.files[0];
        setNewBadge(prev => ({...prev, imageFile: file}));
        setImagePreview(URL.createObjectURL(file));
    } else {
        setNewBadge(prev => ({...prev, imageFile: null}));
        setImagePreview(null);
    }
  }

  const handleDialogOpenChange = (isOpen: boolean) => {
    setDialogOpen(isOpen);
    if (isOpen) {
        fetchQuizzes();
    } else {
        resetForm();
    }
  }


  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-headline text-3xl font-bold">إدارة الشارات</h1>
        <Dialog open={isDialogOpen} onOpenChange={handleDialogOpenChange}>
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="ml-2 h-4 w-4" /> أضف شارة جديدة
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <form onSubmit={handleSubmit}>
                <DialogHeader>
                <DialogTitle className="font-headline">أضف شارة جديدة</DialogTitle>
                <DialogDescription>
                    أنشئ شارة جديدة لمكافأة الطلاب على إنجازاتهم.
                </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="name" className="text-right">
                    الاسم
                    </Label>
                    <Input id="name" placeholder="مثال: عبقري الوراثة" className="col-span-3" value={newBadge.name} onChange={e => setNewBadge(prev => ({ ...prev, name: e.target.value }))} />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="description" className="text-right">
                    الوصف
                    </Label>
                    <Textarea id="description" placeholder="صف الإنجاز" className="col-span-3" value={newBadge.description} onChange={e => setNewBadge(prev => ({ ...prev, description: e.target.value }))} />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="picture" className="text-right">
                    الصورة
                    </Label>
                    <Input id="picture" type="file" accept="image/*" className="col-span-3" onChange={handleFileChange} />
                </div>
                 {imagePreview && (
                    <div className="grid grid-cols-4 items-start gap-4">
                        <Label className="text-right col-start-1">معاينة</Label>
                        <div className="col-span-3">
                            <Image src={imagePreview} alt="معاينة الشارة" width={80} height={80} className="rounded-md border p-1" />
                        </div>
                    </div>
                )}
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="quiz" className="text-right">
                    ربط باختبار
                    </Label>
                    <Select value={newBadge.linkedQuizId} onValueChange={value => setNewBadge(prev => ({ ...prev, linkedQuizId: value }))} dir="rtl">
                    <SelectTrigger className="col-span-3">
                        <SelectValue placeholder={isQuizzesLoading ? "جار التحميل..." : "اختر اختباراً (اختياري)"} />
                    </SelectTrigger>
                    <SelectContent>
                        {isQuizzesLoading ? (
                             <div className="flex items-center justify-center p-4">
                                <Loader2 className="h-4 w-4 animate-spin" />
                            </div>
                        ) : (
                        <>
                            <SelectItem value="no-quiz">بلا اختبار</SelectItem>
                            <SelectItem value="perfect_streak_3">سلسلة 3 درجات كاملة</SelectItem>
                            {allQuizzes.map(quiz => (
                                <SelectItem key={quiz.id} value={quiz.id}>{quiz.title}</SelectItem>
                            ))}
                        </>
                        )}
                    </SelectContent>
                    </Select>
                </div>
                </div>
                <DialogFooter>
                <Button type="submit" disabled={isSaving}>
                    {isSaving && <Loader2 className="ml-2 h-4 w-4 animate-spin"/>}
                    حفظ الشارة
                </Button>
                </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

       {loading ? (
            <div className="flex justify-center items-center h-64">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        ) : (
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {badges.map((badge) => (
          <Card key={badge.id} className="flex flex-col items-center text-center">
            <CardHeader>
                <div className="mx-auto rounded-full bg-accent/20 p-4">
                    <Image
                        src={badge.imageUrl}
                        alt={badge.name}
                        width={80}
                        height={80}
                        className="rounded-full"
                    />
                </div>
            </CardHeader>
            <CardContent className="flex-grow">
              <CardTitle className="font-headline text-lg">{badge.name}</CardTitle>
              <CardDescription className="mt-2">{badge.description}</CardDescription>
            </CardContent>
            <CardFooter>
              <Button variant="outline" size="sm">
                تعديل
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
       )}
    </div>
  );
}
