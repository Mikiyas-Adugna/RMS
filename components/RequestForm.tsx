// components/RequestForm.tsx
"use client";

import { useState } from "react";
import { RequestType, DelegationType } from "../types";
import { t24Service } from "../services/t24Service";
import { generateDescription } from "../lib/descriptionGenerator";
import styles from "./RequestForm.module.css";

interface RequestFormProps {
  currentUser: any;
  onSubmit: (data: any) => void;
}

const BRANCH_LIST = [
  "ዋና ቅርንጫፍ Main Branch",
  "ጎተራ ቅርንጫፍ Gotera Branch",
  "ምዕራብ ከተማ ቅርንጫፍ Westside Branch",
  "አውሮፕላን ማረፊያ ቅርንጫፍ Airport Branch",
  "ክልላዊ መቀመጫ Regional HQ",
];

const EMPLOYEE_LIST = [
  { id: "EMP-001", name: "John Doe (You)", role: "Branch Employee" },
  { id: "EMP-002", name: "Jane Smith", role: "Branch Manager" },
  { id: "EMP-004", name: "Alice Cover", role: "Business Banking Officer" },
  { id: "EMP-005", name: "Bob Builder", role: "Teller" },
];

export default function RequestForm({
  currentUser,
  onSubmit,
}: RequestFormProps) {
  const [reqType, setReqType] = useState<RequestType>("Password Reset");
  const [delType, setDelType] = useState<DelegationType>("Time-Limited");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [targetRole, setTargetRole] = useState("");
  const [targetBranch, setTargetBranch] = useState("");
  const [referenceUser, setReferenceUser] = useState("");

  const [suspendedUserId, setSuspendedUserId] = useState(currentUser.id);
  const [delegateUserId, setDelegateUserId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [delegationToUpdateId, setDelegationToUpdateId] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg("");

    try {
      // 1. T24 Attempt Check (ONLY for Password Reset)
      if (reqType === "Password Reset") {
        const attemptCheck = await t24Service.checkPasswordAttempts(
          currentUser.t24UserId,
        );
        if (!attemptCheck.isValid) {
          throw new Error(
            "T24 Sync Failed: User attempts are less than 4. Please contact IT.",
          );
        }
      }

      // 2. Delegation Profile & CURR Check
      if (reqType.includes("Delegation")) {
        const profileCheck = await t24Service.validateDelegationProfile(
          currentUser,
          endDate,
        );
        if (!profileCheck.isValid) {
          throw new Error(profileCheck.message);
        }
      }

      // 3. Teller Till Check
      if (
        currentUser.isTeller &&
        (reqType === "Role Change" ||
          reqType === "Transfer" ||
          reqType === "Role Change with Transfer" ||
          reqType.includes("Delegation"))
      ) {
        const tillClosed = await t24Service.manageTellerTill(
          currentUser,
          "CLOSE",
        );
        if (!tillClosed) throw new Error("Failed to close Teller Till in T24.");
      }

      // 4. Determine District Approval Requirement
      const requiresDistrict =
        reqType === "Role Change" ||
        reqType === "Transfer" ||
        reqType === "Role Change with Transfer" ||
        reqType.includes("Delegation");

      // 5. Get Delegate Name for Description Generation
      const delegateUserName = reqType.includes("Delegation")
        ? EMPLOYEE_LIST.find((e) => e.id === delegateUserId)?.name
        : undefined;

      // 6. Generate Auto-Description SILENTLY IN THE BACKGROUND
      const autoDescription = generateDescription({
        requestType: reqType,
        requesterName: currentUser.fullName,
        branch: currentUser.branch,
        targetRole:
          reqType.includes("Role") && reqType !== "Transfer"
            ? targetRole
            : undefined,
        targetBranch:
          reqType === "Transfer" || reqType === "Role Change with Transfer"
            ? targetBranch
            : undefined,
        delegateUserName: delegateUserName,
      });

      // 7. Build and Submit Final Payload
      const finalPayload = {
        requestType: reqType,
        requesterId: currentUser.id,
        requesterName: currentUser.fullName,
        branch: currentUser.branch,
        targetRole:
          reqType.includes("Role") && reqType !== "Transfer"
            ? targetRole
            : undefined,
        targetBranch:
          reqType === "Transfer" || reqType === "Role Change with Transfer"
            ? targetBranch
            : undefined,
        referenceUserId: referenceUser || undefined,
        suspendedUserId: reqType.includes("Delegation")
          ? suspendedUserId
          : undefined,
        delegateUserId: reqType.includes("Delegation")
          ? delegateUserId
          : undefined,
        delegateUserName: delegateUserName,
        delegationType: reqType === "Delegation" ? delType : undefined,
        delegationStartDate:
          reqType === "Delegation" && delType === "Time-Limited"
            ? startDate
            : undefined,
        delegationEndDate:
          reqType === "Delegation" && delType === "Time-Limited"
            ? endDate
            : undefined,
        delegationToUpdateId:
          reqType === "Delegation Date Update"
            ? delegationToUpdateId
            : undefined,
        newDelegationEndDate:
          reqType === "Delegation Date Update" ? endDate : undefined,
        requiresDistrictApproval: requiresDistrict,
        status: "Pending Branch" as const,
        description: autoDescription, // Automatically attached!
      };

      onSubmit(finalPayload);
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <h2 className={styles.title}>Create Access Request</h2>

      {errorMsg && <div className={styles.error}>{errorMsg}</div>}

      <div className={styles.field}>
        <label className={styles.label}>Request Type *</label>
        <select
          value={reqType}
          onChange={(e) => setReqType(e.target.value as RequestType)}
          className={styles.select}
          required
        >
          <option value="Password Reset">Password Reset</option>
          <option value="Role Change">Role Change</option>
          <option value="Transfer">Transfer (Same Role)</option>
          <option value="Role Change with Transfer">
            Role Change with Transfer
          </option>
          <option value="Delegation">Delegation</option>
          <option value="Delegation Date Update">Delegation Date Update</option>
        </select>
      </div>

      {/* Transfer (Same Role) */}
      {reqType === "Transfer" && (
        <>
          <div className={styles.field}>
            <label className={styles.label}>Target Branch *</label>
            <select
              value={targetBranch}
              onChange={(e) => setTargetBranch(e.target.value)}
              className={styles.select}
              required
            >
              <option value="">-- Select Target Branch --</option>
              {BRANCH_LIST.filter((b) => b !== currentUser.branch).map(
                (branch) => (
                  <option key={branch} value={branch}>
                    {branch}
                  </option>
                ),
              )}
            </select>
          </div>
          <div className={styles.warningBox}>
            <strong>⚠️ Important Reminder:</strong> If a user in the target
            branch already holds your current role, they will be automatically
            suspended upon your transfer.
            <br />
            <em>
              Exception: Tellers (multiple tellers are permitted per branch).
            </em>
          </div>
        </>
      )}

      {/* Role Change (Local) */}
      {reqType === "Role Change" && (
        <>
          <div className={styles.field}>
            <label className={styles.label}>Target Role *</label>
            <select
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              className={styles.select}
              required
            >
              <option value="">-- Select Target Role --</option>
              <option value="Teller">Teller</option>
              <option value="Business Banking Officer">
                Business Banking Officer
              </option>
              <option value="Business Banking Manager">
                Business Banking Manager
              </option>
              <option value="ACCOUNTANT">ACCOUNTANT</option>
            </select>
          </div>
          <div className={styles.field}>
            <label className={styles.label}>Reference User (Optional)</label>
            <input
              type="text"
              value={referenceUser}
              onChange={(e) => setReferenceUser(e.target.value)}
              className={styles.input}
              placeholder="e.g., John Doe (System will copy their exact role permissions)"
            />
          </div>
        </>
      )}

      {/* Role Change with Transfer */}
      {reqType === "Role Change with Transfer" && (
        <>
          <div className={styles.field}>
            <label className={styles.label}>Target Role *</label>
            <select
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              className={styles.select}
              required
            >
              <option value="">-- Select Target Role --</option>
              <option value="Teller">Teller</option>
              <option value="Business Banking Officer">
                Business Banking Officer
              </option>
              <option value="Business Banking Manager">
                Business Banking Manager
              </option>
              <option value="ACCOUNTANT">ACCOUNTANT</option>
            </select>
          </div>
          <div className={styles.field}>
            <label className={styles.label}>Target Branch *</label>
            <select
              value={targetBranch}
              onChange={(e) => setTargetBranch(e.target.value)}
              className={styles.select}
              required
            >
              <option value="">-- Select Target Branch --</option>
              {BRANCH_LIST.filter((b) => b !== currentUser.branch).map(
                (branch) => (
                  <option key={branch} value={branch}>
                    {branch}
                  </option>
                ),
              )}
            </select>
          </div>
        </>
      )}

      {/* Delegation */}
      {reqType === "Delegation" && (
        <>
          <div className={styles.row}>
            <div className={styles.field}>
              <label className={styles.label}>
                User to be Covered (Suspended) *
              </label>
              <select
                value={suspendedUserId}
                onChange={(e) => setSuspendedUserId(e.target.value)}
                className={styles.select}
                required
              >
                {EMPLOYEE_LIST.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.name} ({emp.role})
                  </option>
                ))}
              </select>
            </div>
            <div className={styles.field}>
              <label className={styles.label}>Covering User (Delegate) *</label>
              <select
                value={delegateUserId}
                onChange={(e) => setDelegateUserId(e.target.value)}
                className={styles.select}
                required
              >
                <option value="">-- Select Delegate --</option>
                {EMPLOYEE_LIST.filter((e) => e.id !== suspendedUserId).map(
                  (emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} ({emp.role})
                    </option>
                  ),
                )}
              </select>
            </div>
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Delegation Type *</label>
            <select
              value={delType}
              onChange={(e) => setDelType(e.target.value as DelegationType)}
              className={styles.select}
              required
            >
              <option value="Time-Limited">Time-Limited</option>
              <option value="Normal">Normal (Indefinite)</option>
            </select>
          </div>

          {delType === "Time-Limited" && (
            <div className={styles.row}>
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
              <div className={styles.field}>
                <label className={styles.label}>End Date *</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className={styles.input}
                  required
                />
              </div>
            </div>
          )}
        </>
      )}

      {/* Delegation Date Update */}
      {reqType === "Delegation Date Update" && (
        <>
          <div className={styles.field}>
            <label className={styles.label}>
              Select Active Delegation to Update *
            </label>
            <select
              value={delegationToUpdateId}
              onChange={(e) => setDelegationToUpdateId(e.target.value)}
              className={styles.select}
              required
            >
              <option value="">-- Select Delegation --</option>
              <option value="DEL-001">
                DEL-001: John Doe covered by Alice Cover (Ends: 2026-06-15)
              </option>
            </select>
          </div>
          <div className={styles.field}>
            <label className={styles.label}>New End Date *</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className={styles.input}
              required
            />
          </div>
        </>
      )}

      <div className={styles.infoBox}>
        <strong>Workflow Note:</strong>{" "}
        {reqType.includes("Role") ||
        reqType === "Transfer" ||
        reqType.includes("Delegation")
          ? "This request requires Branch Manager AND District Manager approval."
          : "This request requires Branch Manager approval only."}
        {currentUser.isTeller &&
          (reqType.includes("Role") ||
            reqType === "Transfer" ||
            reqType.includes("Delegation")) && (
            <>
              <br />
              ⚠️ Your Teller Till will be automatically CLOSED in T24 upon
              approval.
            </>
          )}
      </div>

      <button type="submit" className={styles.submitBtn} disabled={isLoading}>
        {isLoading ? "Validating with T24..." : "Submit Request"}
      </button>
    </form>
  );
}
