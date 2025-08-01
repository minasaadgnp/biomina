'use client';

import { usePathname } from 'next/navigation';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { Search } from 'lucide-react';
import { Input } from './ui/input';

const getTitle = (pathname: string) => {
  if (pathname.startsWith('/admin/dashboard')) return 'لوحة التحكم';
  if (pathname.startsWith('/admin/students')) return 'إدارة الطلاب';
  if (pathname.startsWith('/admin/curriculum')) return 'خريطة المنهج';
  if (pathname.startsWith('/admin/questions')) return 'بنك الأسئلة';
  if (pathname.startsWith('/admin/quizzes')) return 'إدارة الاختبارات';
  if (pathname.startsWith('/admin/badges')) return 'إدارة الشارات';
  if (pathname.startsWith('/admin/leaderboard')) return 'لوحة الصدارة';
  if (pathname.startsWith('/admin/schedule')) return 'الجدول الزمني';
  return 'BioMina';
};

export function Header() {
  const pathname = usePathname();
  const title = getTitle(pathname);

  return (
    <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 px-4 backdrop-blur-sm lg:px-6">
      <div className="md:hidden">
        <SidebarTrigger />
      </div>
      <h1 className="hidden font-headline text-2xl font-semibold md:block">{title}</h1>
      <div className="mr-auto flex items-center gap-4">
        <div className="relative">
          <Search className="absolute right-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="بحث..."
            className="w-full rounded-lg bg-card pr-8 md:w-[200px] lg:w-[320px]"
          />
        </div>
      </div>
    </header>
  );
}
