
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { BioMinaLogo } from '@/components/icons';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { getStudentByAccessCode } from '@/services/students';
import { setCurrentStudent } from '@/services/auth';
import { Loader2 } from 'lucide-react';

export default function StudentLoginPage() {
  const [accessCode, setAccessCode] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!accessCode) return;
    setLoading(true);
    try {
      const student = await getStudentByAccessCode(accessCode.trim().toUpperCase());
      if (student) {
        setCurrentStudent(student);
        toast({
            title: `أهلاً بك، ${student.name}`,
            description: "تم تسجيل دخولك بنجاح. سيتم توجيهك الآن...",
        });
        router.push('/student/dashboard');
      } else {
        toast({
            title: "رمز وصول غير صالح",
            description: "الرجاء التأكد من الرمز والمحاولة مرة أخرى.",
            variant: "destructive",
        });
        setLoading(false);
      }
    } catch (error) {
        console.error("Login error:", error);
        toast({
            title: "حدث خطأ",
            description: "فشل في تسجيل الدخول. الرجاء المحاولة مرة أخرى.",
            variant: "destructive",
        });
        setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background">
      <div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[350px]">
        <div className="flex flex-col space-y-2 text-center">
          <BioMinaLogo className="mx-auto size-12 text-primary" />
          <h1 className="font-headline text-2xl font-semibold tracking-tight">
            أهلاً بك في منصة BioMina
          </h1>
          <p className="text-sm text-muted-foreground">
            أدخل رمز الوصول الخاص بك لبدء الاختبار.
          </p>
        </div>
        <Card>
          <form onSubmit={handleLogin}>
            <CardHeader>
              <CardTitle className="text-xl">تسجيل دخول الطالب</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="access-code">رمز الوصول</Label>
                <Input
                  id="access-code"
                  type="text"
                  placeholder="ادخل الرمز هنا"
                  required
                  value={accessCode}
                  onChange={(e) => setAccessCode(e.target.value)}
                  className="font-mono text-center"
                  dir="ltr"
                />
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-4">
              <Button type="submit" className="w-full" disabled={loading}>
                 {loading && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
                دخول
              </Button>
               <Button variant="link" size="sm" onClick={() => router.push('/admin/login')}>
                تسجيل دخول المشرف
              </Button>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
}
