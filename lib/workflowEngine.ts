// lib/workflowEngine.ts
import { RequestPayload, User, RequestStatus } from "../types";
import { MOCK_USERS } from "./auth";

// Mutable mock database for delegations
export let activeDelegations = [
  {
    delegationId: "DEL-001",
    fromUserId: "EMP-005",
    toUserId: "EMP-004",
    startDate: "2026-06-01",
    endDate: "2026-06-15",
    status: "Active",
  },
];

// Immutable audit trail
export const auditLogs: any[] = [
  {
    id: 1,
    action: "System Init",
    user: "System",
    timestamp: new Date().toISOString(),
    details: "Workflow engine initialized.",
  },
];

export const workflowEngine = {
  determineApprovalChain: (requestType: string): RequestStatus[] => {
    const chain: RequestStatus[] = ["Pending Branch"];
    const requiresDistrict =
      requestType === "Role Change" ||
      requestType === "Transfer" ||
      requestType === "Role Change with Transfer" ||
      requestType.includes("Delegation");

    if (requiresDistrict) chain.push("Pending District");
    chain.push("Pending User Admin");
    return chain;
  },

  resolveApprover: (role: string, branch: string): User | null => {
    let approver = MOCK_USERS.find(
      (u) => u.role === role && u.branch === branch,
    );
    if (approver && approver.isSuspended && approver.delegateId) {
      return MOCK_USERS.find((u) => u.id === approver.delegateId) || null;
    }
    return approver || null;
  },

  // NEW: Create Delegation with Circular Loop Prevention
  createDelegation: (
    fromUserId: string,
    toUserId: string,
    startDate: string,
    endDate: string | null,
  ): { success: boolean; message: string } => {
    if (fromUserId === toUserId) {
      return { success: false, message: "You cannot delegate to yourself." };
    }

    // 1. Check for Circular Loops (A → B → A)
    const hasLoop = activeDelegations.some(
      (d) =>
        d.fromUserId === toUserId &&
        d.toUserId === fromUserId &&
        d.status === "Active",
    );
    if (hasLoop) {
      return {
        success: false,
        message:
          "Circular delegation detected (A → B → A). System blocks this to prevent infinite routing loops.",
      };
    }

    // 2. Create Delegation
    const newDelegation = {
      delegationId: `DEL-${Math.floor(1000 + Math.random() * 9000)}`,
      fromUserId,
      toUserId,
      startDate,
      endDate: endDate || "Indefinite",
      status: "Active" as const,
    };

    activeDelegations.push(newDelegation);

    // 3. Mark From User as Suspended (as per Knowledge Base rules)
    const fromUser = MOCK_USERS.find((u) => u.id === fromUserId);
    if (fromUser) {
      fromUser.isSuspended = true;
      fromUser.delegateId = toUserId;
    }

    // 4. Add to Audit Trail
    auditLogs.push({
      id: auditLogs.length + 1,
      action: "Delegation Created",
      user: fromUserId,
      timestamp: new Date().toISOString(),
      details: `User ${fromUserId} delegated tasks to ${toUserId} until ${endDate || "Indefinite"}.`,
    });

    return {
      success: true,
      message:
        "Delegation created successfully. The covered user is now marked inactive for workflow actions.",
    };
  },

  // NEW: Revoke Delegation
  revokeDelegation: (delegationId: string): void => {
    const delegation = activeDelegations.find(
      (d) => d.delegationId === delegationId,
    );
    if (delegation) {
      delegation.status = "Revoked";

      // Reactivate the user
      const fromUser = MOCK_USERS.find((u) => u.id === delegation.fromUserId);
      if (fromUser) {
        fromUser.isSuspended = false;
        fromUser.delegateId = undefined;
      }

      auditLogs.push({
        id: auditLogs.length + 1,
        action: "Delegation Revoked",
        user: delegation.fromUserId,
        timestamp: new Date().toISOString(),
        details: `Delegation ${delegationId} was revoked. User ${delegation.fromUserId} is now active.`,
      });
    }
  },

  getDelegationsForUser: (userId: string) => {
    return activeDelegations.filter(
      (d) =>
        (d.fromUserId === userId || d.toUserId === userId) &&
        d.status === "Active",
    );
  },

  processNewRequest: (
    payload: RequestPayload,
  ): { success: boolean; nextStatus: RequestStatus; message: string } => {
    const chain = workflowEngine.determineApprovalChain(payload.requestType);
    return {
      success: true,
      nextStatus: chain[0],
      message: `Request routed to ${chain[0].replace("Pending ", "")}.`,
    };
  },
  // NEW: Finalize Request (Triggered by User Admin)
  // Inside lib/workflowEngine.ts

  finalizeRequest: (
    requestId: string,
    requestType: string,
    fromUserId?: string,
    toUserId?: string,
    startDate?: string,
    endDate?: string | null,
  ): { success: boolean; message: string } => {
    // 1. If it's a Delegation, automatically execute it
    if (requestType === "Delegation" && fromUserId && toUserId) {
      // FIX: Add "?? null" to the end of endDate to satisfy TypeScript
      const result = workflowEngine.createDelegation(
        fromUserId,
        toUserId,
        startDate || "",
        endDate ?? null, // <--- THIS IS THE FIX
      );

      if (!result.success) {
        return {
          success: false,
          message: `Request finalized, but delegation failed: ${result.message}`,
        };
      }
    }

    // 2. Log to Audit Trail
    auditLogs.push({
      id: auditLogs.length + 1,
      action: "Request Finalized",
      user: "User Admin",
      timestamp: new Date().toISOString(),
      details: `Request ${requestId} (${requestType}) was finalized and closed by User Administration.`,
    });

    return {
      success: true,
      message: "Request finalized successfully. System actions executed.",
    };
  },
};
