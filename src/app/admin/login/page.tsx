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

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const router = useRouter();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: Implement Firebase Authentication
    console.log('Logging in with:', email, password);
    // On successful login, redirect to dashboard
    router.push('/admin/dashboard');
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background">
      <div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[350px]">
        <div className="flex flex-col space-y-2 text-center">
            <BioMinaLogo className="mx-auto size-12 text-primary" />
          <h1 className="font-headline text-2xl font-semibold tracking-tight">
            لوحة تحكم المشرف
          </h1>
          <p className="text-sm text-muted-foreground">
            أدخل بياناتك للوصول إلى لوحة التحكم.
          </p>
        </div>
        <Card>
            <form onSubmit={handleLogin}>
          <CardHeader>
            <CardTitle className="text-xl">تسجيل الدخول</CardTitle>
            <CardDescription>
              الرجاء إدخال البريد الإلكتروني وكلمة المرور.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">البريد الإلكتروني</Label>
              <Input
                id="email"
                type="email"
                placeholder="admin@biomina.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">كلمة المرور</Label>
              <Input 
                id="password" 
                type="password" 
                required 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </CardContent>
          <CardFooter>
            <Button type="submit" className="w-full">
              تسجيل الدخول
            </Button>
          </CardFooter>
          </form>
        </Card>
         <Button variant="link" size="sm" onClick={() => router.push('/')}>
            العودة إلى صفحة الطالب
        </Button>
      </div>
    </div>
  );
}
