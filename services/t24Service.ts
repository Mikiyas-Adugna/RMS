// services/t24Service.ts
import { User } from '../types';

export const t24Service = {
  // Rule: Attempt check ONLY for Password Reset
  checkPasswordAttempts: async (t24UserId: string): Promise<{ attempts: number; isValid: boolean }> => {
    // Mock: Simulate fetching from T24
    const mockAttempts = 5; 
    return { attempts: mockAttempts, isValid: mockAttempts >= 4 };
  },

  // Rule: Auto-extend password validity by 3 months ONLY if already passed
  extendPasswordValidity: async (t24UserId: string, currentExpiry: string): Promise<string> => {
    const today = new Date();
    const expiryDate = new Date(currentExpiry);
    if (expiryDate < today) {
      expiryDate.setMonth(expiryDate.getMonth() + 3);
      return expiryDate.toISOString().split('T')[0]; // Return new date
    }
    return currentExpiry;
  },

  // Rule: Teller Till Management
  manageTellerTill: async (user: User, action: 'CLOSE' | 'REOPEN'): Promise<boolean> => {
    if (!user.isTeller) return true;
    
    if (action === 'CLOSE') {
      console.log(`[T24 API] Closing Till registered to User ID: ${user.t24UserId}`);
      return true; // Simulate successful close
    } else if (action === 'REOPEN') {
      console.log(`[T24 API] Reopening EXISTING Till for User ID: ${user.t24UserId} (No new Till created)`);
      return true; // Simulate successful reopen
    }
    return false;
  },

  // Rule: Delegation Profile & CURR Number Check
  validateDelegationProfile: async (user: User, requestedEndDate: string): Promise<{ isValid: boolean; message: string }> => {
    if (user.profileEndDate && new Date(requestedEndDate) > new Date(user.profileEndDate)) {
      return { isValid: false, message: "Delegation end date cannot exceed T24 Profile End Date." };
    }
    // Mock CURR check
    if (user.currRoleNumber !== "ACTIVE") {
      return { isValid: false, message: "T24 CURR number mismatch. Delegation date must be increased or profile corrected." };
    }
    return { isValid: true, message: "Profile validated." };
  }
};