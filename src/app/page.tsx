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
import { BioExamLogo } from '@/components/icons';
import { useRouter } from 'next/navigation';

export default function StudentLoginPage() {
  const [accessCode, setAccessCode] = useState('');
  const router = useRouter();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: Implement student authentication with access code
    console.log('Logging in with access code:', accessCode);
    // On successful login, redirect to student dashboard
    router.push('/student/dashboard');
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background">
      <div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[350px]">
        <div className="flex flex-col space-y-2 text-center">
          <BioExamLogo className="mx-auto size-12 text-primary" />
          <h1 className="font-headline text-2xl font-semibold tracking-tight">
            أهلاً بك في منصة BioExam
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
                  className="font-mono"
                />
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-4">
              <Button type="submit" className="w-full">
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
