
'use client';

import { usePathname } from 'next/navigation';
import { LayoutDashboard, FileText, Award, User, Trophy } from 'lucide-react';

const navItems = [
  { href: '/student/dashboard', label: 'لوحة التحكم' },
  { href: '/student/quizzes', label: 'اختباراتي' },
  { href: '/student/leaderboard', label: 'لوحة الصدارة' },
  { href: '/student/profile', label: 'ملفي الشخصي' },
];

export function StudentNav() {
  const pathname = usePathname();

  return (
    <>
      {navItems.map((item) => (
        <a
          key={item.href}
          href={item.href}
          className={`transition-colors hover:text-foreground ${
            pathname.startsWith(item.href) ? 'text-foreground' : 'text-muted-foreground'
          }`}
        >
          {item.label}
        </a>
      ))}
    </>
  );
}
