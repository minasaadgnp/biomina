
'use client';
import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { BioExamLogo } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { LogOut, Bell } from 'lucide-react';
import { StudentNav } from '@/components/student-nav';
import { useToast } from '@/hooks/use-toast';
import { getCurrentStudent, clearCurrentStudent, StudentWithId } from '@/services/auth';

export default function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [student, setStudent] = React.useState<StudentWithId | null>(null);
  const [isClient, setIsClient] = React.useState(false);

  React.useEffect(() => {
    setIsClient(true);
    const currentStudent = getCurrentStudent();
    if (!currentStudent) {
      router.replace('/');
    } else {
      setStudent(currentStudent);
    }
  }, [router]);

  const handleLogout = () => {
    clearCurrentStudent();
    toast({ title: 'نجاح', description: 'تم تسجيل خروجك بنجاح.' });
    router.push('/');
  };

  if (!isClient || !student) {
    // You can return a loader here
    return null;
  }

  return (
    <div className="flex min-h-screen w-full flex-col">
      <header className="sticky top-0 flex h-16 items-center gap-4 border-b bg-background px-4 md:px-6 z-20">
        <nav className="hidden flex-col gap-6 text-lg font-medium md:flex md:flex-row md:items-center md:gap-5 md:text-sm lg:gap-6">
          <a
            href="/student/dashboard"
            className="flex items-center gap-2 text-lg font-semibold md:text-base"
          >
            <BioExamLogo className="h-6 w-6 text-primary" />
            <span className="font-headline text-xl">BioExam</span>
          </a>
          <StudentNav />
        </nav>
        {/* Mobile menu could be added here */}
        <div className="flex w-full items-center gap-4 md:ml-auto md:gap-2 lg:gap-4">
           <div className="ml-auto flex-1 sm:flex-initial">
             {/* Search could go here if needed */}
           </div>
           <Button variant="ghost" size="icon" className="relative">
            <Bell className="h-5 w-5" />
            <span className="absolute -top-0.5 -right-0.5 flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-accent/80"></span>
            </span>
            <span className="sr-only">Toggle notifications</span>
          </Button>
          <div className="flex items-center gap-3">
            <div className='text-right'>
                <p className="text-sm font-medium">{student.name}</p>
                <p className="text-xs text-muted-foreground">{student.group}</p>
            </div>
             <Avatar className="size-9">
                <AvatarImage src={`https://placehold.co/100x100.png?text=${student.name.substring(0,2)}`} alt={student.name} data-ai-hint="female student" />
                <AvatarFallback>{student.name.substring(0,2)}</AvatarFallback>
            </Avatar>
            <Button variant="ghost" size="icon" onClick={handleLogout}>
                <LogOut className="size-5" />
            </Button>
           </div>
        </div>
      </header>
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        {children}
      </main>
    </div>
  );
}
