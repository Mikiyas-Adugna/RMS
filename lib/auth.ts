import { User } from "../types";

export const MOCK_USERS: User[] = [
  {
    id: "EMP-001",
    username: "employee@bank.com",
    password: "123",
    fullName: "John Doe",
    branch: "Main Branch",
    role: "Branch Employee",
    isSuspended: false,
    t24UserId: "T24-001",
    isTeller: true,
  },
  {
    id: "EMP-002",
    username: "manager@bank.com",
    password: "123",
    fullName: "Jane Smith",
    branch: "Main Branch",
    role: "Branch Manager",
    isSuspended: false,
    t24UserId: "T24-002",
    isTeller: false,
  },
  {
    id: "EMP-003",
    username: "district@bank.com",
    password: "123",
    fullName: "Mark Regional",
    branch: "Regional HQ",
    role: "District Manager",
    isSuspended: false,
    t24UserId: "T24-003",
    isTeller: false,
  },
  {
    id: "EMP-004",
    username: "delegate@bank.com",
    password: "123",
    fullName: "Alice Cover",
    branch: "Main Branch",
    role: "Branch Employee",
    isSuspended: false,
    t24UserId: "T24-005",
    isTeller: false,
  },
  {
    id: "EMP-005",
    username: "suspended@bank.com",
    password: "123",
    fullName: "Bob Builder",
    branch: "Main Branch",
    role: "Branch Manager",
    isSuspended: true,
    delegateId: "EMP-004",
    t24UserId: "T24-006",
    isTeller: false,
  },
  {
    id: "EMP-006",
    username: "admin@bank.com",
    password: "123",
    fullName: "Diana Admin",
    branch: "Head Office",
    role: "User Admin",
    isSuspended: false,
    t24UserId: "T24-007",
    isTeller: false,
  },
];

export const authService = {
  // 1. Simulate LDAP/OAuth Login
  login: async (
    username: string,
    password: string,
  ): Promise<{ success: boolean; user?: User; error?: string }> => {
    await new Promise((res) => setTimeout(res, 600)); // Simulate network delay

    const user = MOCK_USERS.find(
      (u) => u.username === username && u.password === password,
    );

    if (!user) {
      return { success: false, error: "Invalid Active Directory credentials." };
    }

    // 2. Knowledge Base Rule: "Delegated user is marked inactive for workflow actions"
    if (user.isSuspended) {
      return {
        success: false,
        error: `Access Denied: Your account is currently suspended. Your tasks are delegated to User ID: ${user.delegateId}.`,
      };
    }

    return { success: true, user };
  },

  // Helper to get current user from session
  getCurrentUser: (): User | null => {
    if (typeof window !== "undefined") {
      const stored = sessionStorage.getItem("currentUser");
      return stored ? JSON.parse(stored) : null;
    }
    return null;
  },

  logout: () => {
    if (typeof window !== "undefined") {
      sessionStorage.removeItem("currentUser");
    }
  },
};
