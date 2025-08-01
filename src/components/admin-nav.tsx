'use client';

import { usePathname } from 'next/navigation';
import {
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from '@/components/ui/sidebar';
import {
  LayoutDashboard,
  Users,
  ClipboardList,
  FileText,
  Award,
  BookCopy,
  Calendar,
} from 'lucide-react';

const navItems = [
  { href: '/admin/dashboard', label: 'لوحة التحكم', icon: LayoutDashboard },
  { href: '/admin/students', label: 'الطلاب', icon: Users },
  { href: '/admin/curriculum', label: 'المنهج', icon: BookCopy },
  { href: '/admin/questions', label: 'بنك الأسئلة', icon: ClipboardList },
  { href: '/admin/quizzes', label: 'الاختبارات', icon: FileText },
  { href: '/admin/schedule', label: 'الجدول الزمني', icon: Calendar },
  { href: '/admin/badges', label: 'شارات', icon: Award },
];

export function AdminNav() {
  const pathname = usePathname();

  return (
    <SidebarMenu>
      {navItems.map((item) => (
        <SidebarMenuItem key={item.href}>
          <SidebarMenuButton
            asChild
            isActive={pathname === item.href || (item.href !== '/admin/dashboard' && pathname.startsWith(item.href))}
            tooltip={item.label}
          >
            <a href={item.href}>
              <item.icon />
              <span>{item.label}</span>
            </a>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );
}
