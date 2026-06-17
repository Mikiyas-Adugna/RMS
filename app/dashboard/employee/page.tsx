// app/dashboard/employee/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { authService } from "../../../lib/auth";
import RequestForm from "../../../components/RequestForm";
import { User, RequestPayload } from "../../../types";
import Sidebar from "../../../components/Sidebar";
import styles from "./page.module.css";
import { LogOut, PlusCircle, FileText, AlertCircle } from "lucide-react";

export default function EmployeeDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  // Mock database of requests for this specific user
  const [myRequests, setMyRequests] = useState<RequestPayload[]>([
    {
      requestId: "REQ-1001",
      requestType: "Password Reset",
      requesterId: "EMP-001",
      branch: "Main Branch",
      requiresDistrictApproval: false,
      status: "Completed",
      // ... other fields omitted for brevity in mock
    } as RequestPayload,
  ]);

  // 1. Authentication Check on Load
  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    if (!currentUser) {
      router.push("/login"); // Redirect if not logged in
    } else {
      setUser(currentUser);
    }
  }, [router]);

  // 2. Handle Logout
  const handleLogout = () => {
    authService.logout();
    router.push("/login");
  };

  // 3. Handle Form Submission
  const handleRequestSubmit = (data: any) => {
    const newRequest: RequestPayload = {
      ...data,
      requestId: `REQ-${Math.floor(1000 + Math.random() * 9000)}`, // Generate mock ID
      status: "Pending Branch", // All requests start here
    };

    // Add to the top of the list
    setMyRequests([newRequest, ...myRequests]);
    setIsFormOpen(false); // Close form after submission
    alert("Request submitted successfully! Routing to Branch Manager.");
  };

  // Helper to get badge color based on status
  const getStatusClass = (status: string) => {
    switch (status) {
      case "Pending Branch":
        return styles.statusPending;
      case "Pending District":
        return styles.statusDistrict;
      case "Completed":
        return styles.statusCompleted;
      case "Rejected":
        return styles.statusRejected;
      default:
        return styles.statusDefault;
    }
  };

  if (!user)
    return <div className={styles.loading}>Loading secure session...</div>;

  return (
    <div className={styles.container}>
      <Sidebar user={user} />
      {/* Header */}
      <header className={styles.header}>
        <h1 className={styles.pageTitle}>Pending Approvals</h1>

        {/* Optional: Just show the branch context */}
        <div className={styles.branchBadge}>{user.branch}</div>
      </header>

      <div style={{ marginLeft: "260px", minHeight: "100vh" }}>
        {/* Main Content */}
        <main className={styles.main}>
          {/* Action Bar */}
          <div className={styles.actionBar}>
            <h1 className={styles.pageTitle}>My Access Requests</h1>
            {!isFormOpen && (
              <button
                onClick={() => setIsFormOpen(true)}
                className={styles.createBtn}
              >
                <PlusCircle size={20} /> Create New Request
              </button>
            )}
          </div>

          {/* Dynamic Request Form (Toggles visibility) */}
          {isFormOpen && (
            <div className={styles.formWrapper}>
              <RequestForm currentUser={user} onSubmit={handleRequestSubmit} />
              <button
                onClick={() => setIsFormOpen(false)}
                className={styles.cancelBtn}
              >
                Cancel
              </button>
            </div>
          )}

          {/* Requests Table */}
          <div className={styles.tableContainer}>
            <h3 className={styles.tableTitle}>Recent Activity</h3>
            {myRequests.length === 0 ? (
              <div className={styles.emptyState}>
                <FileText size={40} />
                <p>You haven't submitted any requests yet.</p>
              </div>
            ) : (
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Request ID</th>
                    <th>Type</th>
                    <th>Branch</th>
                    <th>District Approval?</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {myRequests.map((req) => (
                    <tr key={req.requestId}>
                      <td className={styles.mono}>{req.requestId}</td>
                      <td>{req.requestType}</td>
                      <td>{req.branch}</td>
                      <td>{req.requiresDistrictApproval ? "Yes" : "No"}</td>
                      <td>
                        <span
                          className={`${styles.badge} ${getStatusClass(req.status)}`}
                        >
                          {req.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
