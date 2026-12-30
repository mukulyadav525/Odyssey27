import { write } from "@/app/api/(common)/config/database.config";
import { getStaffRequest } from "@/app/api/(common)/middleware/staff-context";
import ApiError from "@/app/api/(common)/utils/api-error.utils";
import { updateUserRole } from "./users.staff.queries";
import type { RoleChange, UserAccount } from "./users.types";

export function changeUserRole(id: number, change: RoleChange): Promise<UserAccount> {
  const staff = getStaffRequest();
  if (staff?.actor.role !== "admin") throw ApiError.forbidden("Only admins can assign roles.");
  if (staff.actor.id === id) throw ApiError.forbidden("Ask a different admin to change your role.");

  return write(async (transaction): Promise<UserAccount> => {
    const account = await updateUserRole(transaction, id, change.previousRole, change.role);
    if (!account) throw ApiError.conflict("The user or role changed. Reload the list.");
    staff.detail = `${change.previousRole} → ${change.role}`;
    return account;
  });
}

export function clearStaffAudit(): Promise<{ success: true }> {
  if (getStaffRequest()?.actor.role !== "admin") throw ApiError.forbidden("Only admins can clear the audit log.");

  return write(async (transaction): Promise<{ success: true }> => {
    await transaction.execute("DELETE FROM staff_audit");
    return { success: true };
  }, { recordAudit: false });
}
