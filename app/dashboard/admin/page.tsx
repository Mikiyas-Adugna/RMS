// app/dashboard/admin/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { authService } from "../../../lib/auth";
import { workflowEngine } from "../../../lib/workflowEngine";
import { User, RequestPayload } from "../../../types";
import Sidebar from "../../../components/Sidebar";
import styles from "./page.module.css";
import { FileCheck, CheckCircle, Briefcase } from "lucide-react";

export default function AdminDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [completedRequests, setCompletedRequests] = useState<RequestPayload[]>(
    [],
  );

  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    if (!currentUser || currentUser.role !== "User Admin") {
      router.push("/login");
    } else {
      setUser(currentUser);
      // Mock completed requests for the admin to review
      setCompletedRequests([
        {
          requestId: "REQ-1005",
          requestType: "Delegation",
          requesterId: "EMP-001",
          requesterName: "John Doe",
          branch: "ጎተራ ቅርንፍ Gotera Branch",
          suspendedUserId: "EMP-001",
          delegateUserId: "EMP-004",
          delegationStartDate: "2026-06-10",
          delegationEndDate: "2026-06-20",
          requiresDistrictApproval: true,
          status: "Pending User Admin",
          description:
            "Employee John Doe requests delegation to Alice Cover...",
        },
      ]);
    }
  }, [router]);

  const handleLogout = () => {
    authService.logout();
    router.push("/login");
  };

  const handleFinalize = (req: RequestPayload) => {
    if (
      confirm(
        `Are you sure you want to finalize Request ${req.requestId}? This will execute all system actions (e.g., suspending users for delegations).`,
      )
    ) {
      const result = workflowEngine.finalizeRequest(
        req.requestId,
        req.requestType,
        req.suspendedUserId,
        req.delegateUserId,
        req.delegationStartDate,
        req.delegationEndDate ?? null,
      );

      alert(result.message);

      // Remove from pending list
      setCompletedRequests((prev) =>
        prev.filter((r) => r.requestId !== req.requestId),
      );
    }
  };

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
            <Briefcase size={28} className={styles.icon} />
            <h1 className={styles.pageTitle}>Pending Finalization</h1>
          </div>
          <p className={styles.subtitle}>
            Review and execute fully approved requests.
          </p>
        </header>

        <div className={styles.card}>
          {completedRequests.length === 0 ? (
            <div className={styles.emptyState}>
              <CheckCircle size={40} />
              <p>No requests pending finalization.</p>
            </div>
          ) : (
            <div className={styles.requestList}>
              {completedRequests.map((req) => (
                <div key={req.requestId} className={styles.requestItem}>
                  <div className={styles.reqHeader}>
                    <span className={styles.reqId}>{req.requestId}</span>
                    <span className={styles.reqType}>{req.requestType}</span>
                    <span className={`${styles.badge} ${styles.badgePending}`}>
                      Pending User Admin
                    </span>
                  </div>
                  <div className={styles.reqDetails}>
                    <p>
                      <strong>Requester:</strong> {req.requesterName} (
                      {req.branch})
                    </p>
                    {req.requestType === "Delegation" && (
                      <p>
                        <strong>Action:</strong> Suspend {req.requesterName} ➔
                        Delegate to {req.delegateUserId} (
                        {req.delegationStartDate} to {req.delegationEndDate})
                      </p>
                    )}
                    <p className={styles.desc}>
                      <em>{req.description}</em>
                    </p>
                  </div>
                  <button
                    onClick={() => handleFinalize(req)}
                    className={styles.finalizeBtn}
                  >
                    Finalize & Execute
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
