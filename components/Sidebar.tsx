// components/Sidebar.tsx
"use client";

import { useRouter, usePathname } from "next/navigation";
import { User } from "../types";
import { authService } from "../lib/auth";
import styles from "./Sidebar.module.css";
import {
  FileText,
  Users,
  ShieldCheck,
  ScrollText,
  LogOut,
  Briefcase,
  LayoutDashboard,
} from "lucide-react";

interface SidebarProps {
  user: User;
}

export default function Sidebar({ user }: SidebarProps) {
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = () => {
    authService.logout();
    router.push("/login");
  };

  // Role-Based Navigation Links
  const getLinks = () => {
    if (user.role === "Branch Employee") {
      return [
        { name: "My Requests", href: "/dashboard/employee", icon: FileText },
        { name: "Delegations", href: "/dashboard/delegation", icon: Users },
      ];
    }
    if (user.role === "Branch Manager" || user.role === "District Manager") {
      return [
        {
          name: "Pending Approvals",
          href: "/dashboard/manager",
          icon: ShieldCheck,
        },
        {
          name: "Team Delegations",
          href: "/dashboard/delegation",
          icon: Users,
        },
      ];
    }
      if (user.role === 'User Admin') {
      return [
        { name: 'Finalize Requests', href: '/dashboard/admin', icon: Briefcase },
        { name: 'Audit Trail', href: '/dashboard/audit', icon: ScrollText }, // <-- NEW ROUTE
      ];
    }
    return [];
  };

  const links = getLinks();

  return (
    <aside className={styles.sidebar}>
      <div className={styles.logo}>
        <LayoutDashboard size={24} />
        <span>BankAccessHub</span>
      </div>

      <nav className={styles.nav}>
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = pathname === link.href;
          return (
            <a
              key={link.name}
              href={link.href}
              className={`${styles.navItem} ${isActive ? styles.active : ""}`}
            >
              <Icon size={20} />
              <span>{link.name}</span>
            </a>
          );
        })}
      </nav>

      <div className={styles.footer}>
        <div className={styles.userInfo}>
          <div className={styles.avatar}>{user.fullName.charAt(0)}</div>
          <div className={styles.userDetails}>
            <span className={styles.userName}>{user.fullName}</span>
            <span className={styles.userRole}>{user.role}</span>
          </div>
        </div>
        <button onClick={handleLogout} className={styles.logoutBtn}>
          <LogOut size={18} /> Logout
        </button>
      </div>
    </aside>
  );
}
