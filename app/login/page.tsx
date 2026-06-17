// app/login/page.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authService } from "../../lib/auth"; // <-- This is the fix! It now uses the auth service
import styles from "./page.module.css";
import { ShieldCheck, Lock, User, AlertCircle } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    // 1. Call the auth service (which uses the updated MOCK_USERS in lib/auth.ts)
    const response = await authService.login(username, password);

    if (response.success && response.user) {
      // Save to session
      sessionStorage.setItem("currentUser", JSON.stringify(response.user));

      // 2. Route based on role
      if (
        response.user.role === "Branch Manager" ||
        response.user.role === "District Manager"
      ) {
        router.push("/dashboard/manager");
      } else if (response.user.role === "User Admin") {
        router.push("/dashboard/admin");
      } else {
        router.push("/dashboard/employee");
      }
    } else {
      setError(response.error || "Invalid Active Directory credentials.");
    }

    setIsLoading(false);
  };

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.header}>
          <ShieldCheck size={48} className={styles.icon} />
          <h1>
            BankAccess<span className={styles.highlight}>Hub</span>
          </h1>
          <p>Enterprise Access Management & Delegation</p>
        </div>

        <form onSubmit={handleLogin} className={styles.form}>
          {error && (
            <div className={styles.error}>
              <AlertCircle size={16} /> {error}
            </div>
          )}

          <div className={styles.inputGroup}>
            <label>Company Email (AD)</label>
            <div className={styles.inputWrapper}>
              <User size={18} />
              <input
                type="email"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="user@bank.com"
                required
              />
            </div>
          </div>

          <div className={styles.inputGroup}>
            <label>Password</label>
            <div className={styles.inputWrapper}>
              <Lock size={18} />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>
          </div>

          <button type="submit" className={styles.button} disabled={isLoading}>
            {isLoading ? "Authenticating..." : "Sign In Securely"}
          </button>
        </form>

        {/* Helper text for testing */}
        <div
          style={{
            marginTop: "1rem",
            fontSize: "0.75rem",
            color: "#94a3b8",
            textAlign: "center",
          }}
        >
          Test Admin: admin@bank.com / 123
        </div>
      </div>
    </div>
  );
}
