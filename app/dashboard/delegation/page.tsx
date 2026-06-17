// app/dashboard/delegation/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { authService, MOCK_USERS } from "../../../lib/auth";
import { workflowEngine } from "../../../lib/workflowEngine";
import { User } from "../../../types";
import styles from "./page.module.css";
import Sidebar from "../../../components/Sidebar";

import {
  LogOut,
  PlusCircle,
  ShieldAlert,
  ShieldCheck,
  Calendar,
} from "lucide-react";

export default function DelegationDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [myDelegations, setMyDelegations] = useState<any[]>([]);

  // Form State
  const [fromUserId, setFromUserId] = useState("");
  const [toUserId, setToUserId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [isIndefinite, setIsIndefinite] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    if (!currentUser) {
      router.push("/login");
    } else {
      setUser(currentUser);
      setFromUserId(currentUser.id); // Default to covering the current user
      loadDelegations(currentUser.id);
    }
  }, [router]);

  const loadDelegations = (userId: string) => {
    const delegations = workflowEngine.getDelegationsForUser(userId);
    // Map IDs to Names for UI display
    const enriched = delegations.map((d) => {
      const fromUser = MOCK_USERS.find((u) => u.id === d.fromUserId);
      const toUser = MOCK_USERS.find((u) => u.id === d.toUserId);
      return {
        ...d,
        fromUserName: fromUser?.fullName || "Unknown",
        toUserName: toUser?.fullName || "Unknown",
      };
    });
    setMyDelegations(enriched);
  };

  const handleLogout = () => {
    authService.logout();
    router.push("/login");
  };

  const handleCreateDelegation = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    const result = workflowEngine.createDelegation(
      fromUserId,
      toUserId,
      startDate,
      isIndefinite ? null : endDate,
    );

    if (result.success) {
      setSuccessMsg(result.message);
      setFromUserId("");
      setToUserId("");
      setStartDate("");
      setEndDate("");
      setIsIndefinite(false);
      if (user) loadDelegations(user.id);
    } else {
      setErrorMsg(result.message);
    }
  };

  const handleRevoke = (delegationId: string) => {
    if (
      confirm(
        "Are you sure you want to revoke this delegation? The covered user will become active again.",
      )
    ) {
      workflowEngine.revokeDelegation(delegationId);
      if (user) loadDelegations(user.id);
    }
  };

  if (!user)
    return <div className={styles.loading}>Loading secure session...</div>;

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
          <h1 className={styles.pageTitle}>User Delegation Management</h1>

          <div className={styles.grid}>
            {/* Left: Create Delegation Form */}
            <div className={styles.card}>
              <h3 className={styles.cardTitle}>
                <PlusCircle size={20} /> Setup New Delegation
              </h3>
              <p className={styles.subtitle}>
                Assign a covering user. The covered user will be marked inactive
                for workflow actions.
              </p>

              {errorMsg && <div className={styles.errorBox}>{errorMsg}</div>}
              {successMsg && (
                <div className={styles.successBox}>{successMsg}</div>
              )}

              <form onSubmit={handleCreateDelegation} className={styles.form}>
                <div className={styles.field}>
                  <label className={styles.label}>
                    User to be Covered (Suspended) *
                  </label>
                  <select
                    value={fromUserId}
                    onChange={(e) => setFromUserId(e.target.value)}
                    className={styles.select}
                    required
                  >
                    <option value="">-- Select User --</option>
                    {MOCK_USERS.filter((u) => u.id !== toUserId).map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.fullName} ({u.role})
                      </option>
                    ))}
                  </select>
                </div>

                <div className={styles.field}>
                  <label className={styles.label}>
                    Covering User (Delegate) *
                  </label>
                  <select
                    value={toUserId}
                    onChange={(e) => setToUserId(e.target.value)}
                    className={styles.select}
                    required
                  >
                    <option value="">-- Select Delegate --</option>
                    {MOCK_USERS.filter((u) => u.id !== fromUserId).map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.fullName} ({u.role})
                      </option>
                    ))}
                  </select>
                </div>

                <div className={styles.field}>
                  <label className={styles.label}>Start Date *</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className={styles.input}
                    required
                  />
                </div>

                <div className={styles.checkboxField}>
                  <input
                    type="checkbox"
                    id="indefinite"
                    checked={isIndefinite}
                    onChange={(e) => setIsIndefinite(e.target.checked)}
                  />
                  <label htmlFor="indefinite">Indefinite (No End Date)</label>
                </div>

                {!isIndefinite && (
                  <div className={styles.field}>
                    <label className={styles.label}>End Date *</label>
                    <input
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className={styles.input}
                      required={!isIndefinite}
                    />
                  </div>
                )}

                <button type="submit" className={styles.submitBtn}>
                  Create Delegation
                </button>
              </form>
            </div>

            {/* Right: Active Delegations List */}
            <div className={styles.card}>
              <h3 className={styles.cardTitle}>
                <ShieldCheck size={20} /> My Active Delegations
              </h3>
              <p className={styles.subtitle}>
                View users you are covering, or who are covering you.
              </p>

              {myDelegations.length === 0 ? (
                <div className={styles.emptyState}>
                  <ShieldAlert size={32} />
                  <p>No active delegations found for your account.</p>
                </div>
              ) : (
                <div className={styles.delegationList}>
                  {myDelegations.map((del) => (
                    <div
                      key={del.delegationId}
                      className={styles.delegationItem}
                    >
                      <div className={styles.delHeader}>
                        <span className={styles.delId}>{del.delegationId}</span>
                        <span
                          className={`${styles.badge} ${styles.badgeActive}`}
                        >
                          Active
                        </span>
                      </div>
                      <div className={styles.delFlow}>
                        <div className={styles.userBox}>
                          <span className={styles.userLabel}>
                            Covered (Suspended)
                          </span>
                          <strong>{del.fromUserName}</strong>
                        </div>
                        <div className={styles.arrow}>→</div>
                        <div className={styles.userBox}>
                          <span className={styles.userLabel}>
                            Covering (Delegate)
                          </span>
                          <strong>{del.toUserName}</strong>
                        </div>
                      </div>
                      <div className={styles.delDates}>
                        <Calendar size={14} />
                        <span>
                          {del.startDate} to {del.endDate}
                        </span>
                      </div>
                      <button
                        onClick={() => handleRevoke(del.delegationId)}
                        className={styles.revokeBtn}
                      >
                        Revoke Delegation
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
