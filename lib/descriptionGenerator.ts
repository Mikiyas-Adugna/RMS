// lib/descriptionGenerator.ts
import { RequestPayload } from "../types";

export const generateDescription = (data: Partial<RequestPayload>): string => {
  const name = data.requesterName || "the employee";
  const currentBranch = data.branch || "current branch";
  const targetBranch = data.targetBranch || "the target branch";
  const targetRole = data.targetRole || "the new role";
  const delegateName = data.delegateUserName || "the delegate";

  switch (data.requestType) {
    case "Password Reset":
      return `Employee **${name}** has reported being unable to access company systems due to a forgotten password and multiple failed login attempts. The branch requests a password reset for the employee's account to restore access to business applications and enable continuation of daily work activities. Please verify the employee's identity and reset the password according to company security procedures.`;

    case "Role Change":
      return `Employee **${name}** has been assigned new job responsibilities that require different system access and permissions. The branch requests an update to the employee's role profile to align with current duties and ensure access to the appropriate applications, reports, and resources needed for the position. Please review and apply the required role changes in accordance with company policies.`;

    case "Transfer":
      return `Employee **${name}** is being transferred from ${currentBranch} to ${targetBranch}. The branch requests the transfer of the employee's organizational assignment and related system access to reflect the new department. Please update all relevant records, reporting structures, and permissions to support the employee's transition.`;

    case "Role Change with Transfer":
      return `Employee **${name}** is transferring from ${currentBranch} to ${targetBranch} and will assume a new role with different responsibilities. The branch requests both the departmental transfer and role update to ensure the employee has the appropriate access rights and system permissions required for the new position. Please process the transfer and role change simultaneously to avoid any disruption to business operations.`;

    case "Delegation":
      return `Employee **${name}** will be temporarily unavailable due to leave and requests delegation of specific responsibilities and system approvals to employee **${delegateName}** during the absence period. The branch requests the creation of a delegation arrangement to ensure continuity of operations and timely processing of business activities. Please grant the necessary delegated permissions for the approved period.`;

    case "Delegation Date Update":
      return `The branch requests an update to the existing delegation assigned from employee **${name}** to employee **${delegateName}**. Due to a change in business requirements or leave schedules, the delegation period needs to be extended or modified. Please update the delegation start and/or end dates while maintaining the existing delegated responsibilities and access permissions.`;

    default:
      return `Request submitted for ${data.requestType} by ${name}.`;
  }
};
