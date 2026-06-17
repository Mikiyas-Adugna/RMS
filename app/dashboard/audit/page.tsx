// app/dashboard/audit/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { authService } from "../../../lib/auth";
import { auditLogs } from "../../../lib/workflowEngine";
import { User } from "../../../types";
import Sidebar from "../../../components/Sidebar";
import styles from "./page.module.css";
import { ScrollText, ShieldCheck, Clock, UserCheck } from "lucide-react";

export default function AuditTrailPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [logs, setLogs] = useState<any[]>([]);

  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    // Only User Admins should see this, but Managers can view it in read-only if needed
    if (
      !currentUser ||
      (currentUser.role !== "User Admin" &&
        currentUser.role !== "Branch Manager" &&
        currentUser.role !== "District Manager")
    ) {
      router.push("/login");
    } else {
      setUser(currentUser);
      // Load logs, newest first
      setLogs([...auditLogs].reverse());
    }
  }, [router]);

  if (!user)
    return <div className={styles.loading}>Loading secure session...</div>;

  return (
    <div className={styles.container}>
      {/* Global Sidebar */}
      <Sidebar user={user} />

      {/* Main Content Area */}
      <div
        style={{
          marginLeft: "260px",
          minHeight: "100vh",
          padding: "2rem",
          backgroundColor: "#f8fafc",
        }}
      >
        <header className={styles.header}>
          <div className={styles.titleWrapper}>
            <ScrollText size={28} className={styles.icon} />
            <h1 className={styles.pageTitle}>System Audit Trail</h1>
          </div>
          <p className={styles.subtitle}>
            Immutable log of all workflow, approval, and delegation actions.
          </p>
        </header>

        <div className={styles.card}>
          {logs.length === 0 ? (
            <div className={styles.emptyState}>
              <ShieldCheck size={40} />
              <p>No audit logs recorded yet.</p>
            </div>
          ) : (
            <div className={styles.tableContainer}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Timestamp</th>
                    <th>Action</th>
                    <th>Executed By</th>
                    <th>Details</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log) => (
                    <tr key={log.id}>
                      <td className={styles.mono}>#{log.id}</td>
                      <td>
                        <div className={styles.dateCell}>
                          <Clock size={14} />
                          {new Date(log.timestamp).toLocaleString()}
                        </div>
                      </td>
                      <td>
                        <span
                          className={`${styles.badge} ${styles.badgeAction}`}
                        >
                          {log.action}
                        </span>
                      </td>
                      <td>
                        <div className={styles.userCell}>
                          <UserCheck size={14} />
                          {log.user}
                        </div>
                      </td>
                      <td className={styles.detailsCell}>{log.details}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
