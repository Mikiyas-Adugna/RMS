// app/dashboard/manager/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { authService } from "../../../lib/auth";
import { workflowEngine } from "../../../lib/workflowEngine";
import DigitalStamp from "../../../components/DigitalStamp";
import { User, RequestPayload, RequestStatus } from "../../../types";
import styles from "./page.module.css";
import Sidebar from "../../../components/Sidebar";

import { LogOut, CheckCircle, XCircle, FileText } from "lucide-react";

export default function ManagerDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [requests, setRequests] = useState<RequestPayload[]>([]);
  const [selectedRequest, setSelectedRequest] = useState<RequestPayload | null>(
    null,
  );
  const [actionLoading, setActionLoading] = useState(false);
  const [editedDescription, setEditedDescription] = useState("");

  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    const allowedRoles = ["Branch Manager", "District Manager", "User Admin"];

    if (!currentUser || !allowedRoles.includes(currentUser.role)) {
      router.push("/login");
    } else {
      setUser(currentUser);
      const mockRequests: RequestPayload[] = [
        {
          requestId: "REQ-1002",
          requestType: "Role Change",
          requesterId: "EMP-001",
          requesterName: "John Doe",
          branch: "ጎተራ ቅርንጫ Gotera Branch", // Bilingual branch name
          targetRole: "Business Banking Officer",
          requiresDistrictApproval: true,
          status: "Pending Branch",
          description:
            "Employee **John Doe** has been assigned new job responsibilities...",
        },
        {
          requestId: "REQ-1003",
          requestType: "Transfer",
          requesterId: "EMP-005",
          requesterName: "Bob Builder",
          branch: "ዋና ቅርንጫፍ Main Branch",
          targetBranch: "ምዕራብ ተማ ቅርንጫ Westside Branch",
          requiresDistrictApproval: true,
          status: "Pending District",
          description: "Employee **Bob Builder** is being transferred...",
        },
      ];
      setRequests(mockRequests);
    }
  }, [router]);

  const handleSelectRequest = (req: RequestPayload) => {
    setSelectedRequest(req);
    setEditedDescription(req.description);
  };

  const handleLogout = () => {
    authService.logout();
    router.push("/login");
  };

  // Process Approval / Rejection (No comment required)
  const handleAction = async (action: "APPROVED" | "REJECTED") => {
    if (!selectedRequest || !user) return;

    setActionLoading(true);
    await new Promise((res) => setTimeout(res, 800));

    let newStatus: RequestStatus = selectedRequest.status;
    if (action === "APPROVED") {
      const chain = workflowEngine.determineApprovalChain(
        selectedRequest.requestType,
      );
      const currentIndex = chain.indexOf(selectedRequest.status);
      newStatus =
        currentIndex < chain.length - 1 ? chain[currentIndex + 1] : "Completed";
    } else {
      newStatus = "Rejected";
    }

    const updatedRequests = requests.map((req) =>
      req.requestId === selectedRequest.requestId
        ? { ...req, status: newStatus, description: editedDescription }
        : req,
    );

    const stampedRequest = {
      ...updatedRequests.find(
        (r) => r.requestId === selectedRequest.requestId,
      )!,
      lastActionBy: user.fullName,
      lastActionRole: user.role,
      lastActionDate: new Date().toISOString().split("T")[0],
      lastActionStatus: action,
    };

    setRequests(updatedRequests);
    setSelectedRequest(stampedRequest as any);
    setActionLoading(false);
    alert(
      `Request ${action.toLowerCase()} successfully. Status is now: ${newStatus}`,
    );
  };

  if (!user)
    return <div className={styles.loading}>Loading secure session...</div>;

  const relevantRequests = requests.filter((req) => {
    if (user.role === "Branch Manager" && req.status === "Pending Branch")
      return true;
    if (user.role === "District Manager" && req.status === "Pending District")
      return true;
    if (user.role === "User Admin" && req.status === "Pending User Admin")
      return true;
    return false;
  });

  return (
    <div className={styles.container}>
      <Sidebar user={user} />
      <div style={{ marginLeft: "260px", minHeight: "100vh" }}>
        <header className={styles.header}>
          <h1 className={styles.pageTitle}>Pending Approvals</h1>

          {/* Optional: Just show the branch context */}
          <div className={styles.branchBadge}>{user.branch}</div>
        </header>

        <main className={styles.main}>
          <h1 className={styles.pageTitle}>Pending Approvals</h1>

          <div className={styles.layout}>
            <div className={styles.listPanel}>
              {relevantRequests.length === 0 ? (
                <div className={styles.emptyState}>
                  <CheckCircle size={40} />
                  <p>No pending requests require your approval.</p>
                </div>
              ) : (
                <div className={styles.requestCards}>
                  {relevantRequests.map((req) => (
                    <div
                      key={req.requestId}
                      className={`${styles.card} ${selectedRequest?.requestId === req.requestId ? styles.active : ""}`}
                      onClick={() => handleSelectRequest(req)}
                    >
                      <div className={styles.cardHeader}>
                        <span className={styles.reqId}>{req.requestId}</span>
                        <span className={styles.statusBadge}>{req.status}</span>
                      </div>
                      <div className={styles.cardBody}>
                        <strong>{req.requestType}</strong>
                        <p>Requester: {req.requesterName}</p>
                        <p>Branch: {req.branch}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className={styles.detailPanel}>
              {selectedRequest ? (
                <div className={styles.detailContent}>
                  <h3>Request Details: {selectedRequest.requestId}</h3>
                  <div className={styles.metaGrid}>
                    <div>
                      <strong>Type:</strong> {selectedRequest.requestType}
                    </div>
                    <div>
                      <strong>Requester:</strong>{" "}
                      {selectedRequest.requesterName}
                    </div>
                    <div>
                      <strong>Branch:</strong> {selectedRequest.branch}
                    </div>
                    <div>
                      <strong>Target Role:</strong>{" "}
                      {selectedRequest.targetRole || "N/A"}
                    </div>
                    <div>
                      <strong>Target Branch:</strong>{" "}
                      {selectedRequest.targetBranch || "N/A"}
                    </div>
                    <div>
                      <strong>District Approval:</strong>{" "}
                      {selectedRequest.requiresDistrictApproval ? "Yes" : "No"}
                    </div>
                  </div>

                  <div className={styles.field}>
                    <label className={styles.label}>
                      Request Description (Auto-generated, editable)
                    </label>
                    <textarea
                      className={styles.descriptionBox}
                      value={editedDescription}
                      onChange={(e) => setEditedDescription(e.target.value)}
                      rows={6}
                    />
                  </div>

                  {/* Show Digital Stamp if already processed */}
                  {(selectedRequest as any).lastActionStatus && (
                    <div className={styles.stampSection}>
                      <h4>Official Stamp:</h4>
                      <DigitalStamp
                        branchName={selectedRequest.branch} // Passes "ጎተራ ቅርንፍ Gotera Branch"
                        date={(selectedRequest as any).lastActionDate}
                        status={(selectedRequest as any).lastActionStatus}
                      />
                    </div>
                  )}

                  {/* Simple Approve/Reject Buttons (No comment box) */}
                  {selectedRequest.status !== "Completed" &&
                    selectedRequest.status !== "Rejected" && (
                      <div className={styles.actionForm}>
                        <div className={styles.actionButtons}>
                          <button
                            className={`${styles.btn} ${styles.approve}`}
                            onClick={() => handleAction("APPROVED")}
                            disabled={actionLoading}
                          >
                            <CheckCircle size={18} /> Approve
                          </button>
                          <button
                            className={`${styles.btn} ${styles.reject}`}
                            onClick={() => handleAction("REJECTED")}
                            disabled={actionLoading}
                          >
                            <XCircle size={18} /> Reject
                          </button>
                        </div>
                      </div>
                    )}
                </div>
              ) : (
                <div className={styles.emptyDetail}>
                  <FileText size={48} />
                  <p>
                    Select a request from the left to view details and take
                    action.
                  </p>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
