'use client';

import { usePathname } from 'next/navigation';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { Search } from 'lucide-react';
import { Input } from './ui/input';

const getTitle = (pathname: string) => {
  if (pathname.startsWith('/dashboard')) return 'Dashboard';
  if (pathname.startsWith('/students')) return 'Student Management';
  if (pathname.startsWith('/curriculum')) return 'Curriculum Map';
  if (pathname.startsWith('/questions')) return 'Question Bank';
  if (pathname.startsWith('/quizzes')) return 'Quiz Management';
  if (pathname.startsWith('/badges')) return 'Badge Management';
  return 'BioExam';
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
      <div className="ml-auto flex items-center gap-4">
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search..."
            className="w-full rounded-lg bg-card pl-8 md:w-[200px] lg:w-[320px]"
          />
        </div>
      </div>
    </header>
  );
}
