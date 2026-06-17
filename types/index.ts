// types/index.ts

export type UserRole =
  | "Branch Employee"
  | "Branch Manager"
  | "District Manager"
  | "User Admin";
export type RequestType =
  | "Password Reset"
  | "Role Change"
  | "Transfer"
  | "Role Change with Transfer"
  | "Delegation"
  | "Delegation Date Update";
export type DelegationType = "Normal" | "Time-Limited";
export type RequestStatus =
  | "Pending Branch"
  | "Pending District"
  | "Pending User Admin"
  | "Completed"
  | "Rejected";

export interface User {
  id: string;
  username: string;
  fullName: string;
  branch: string;
  role: UserRole;
  isSuspended: boolean;
  delegateId?: string;
  t24UserId: string;
  currRoleNumber?: string;
  profileEndDate?: string;
  isTeller: boolean;
  password?: string;
}

export interface RequestPayload {
  requestId: string;
  requestType: RequestType;
  requesterId: string;
  requesterName: string; // Added for description generation
  branch: string;

  targetRole?: string;
  targetBranch?: string;
  referenceUserId?: string;

  suspendedUserId?: string;
  delegateUserId?: string;
  delegateUserName?: string; // Added for description generation
  delegationType?: DelegationType;
  delegationStartDate?: string;
  delegationEndDate?: string;
  delegationToUpdateId?: string;
  newDelegationEndDate?: string;

  requiresDistrictApproval: boolean;
  status: RequestStatus;
  description: string; // Added: Auto-generated description
}
