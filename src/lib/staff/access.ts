export const STAFF_ROLES = ["admin", "events", "marketing"] as const;
export const USER_ROLES = ["user", ...STAFF_ROLES] as const;
export type UserRole = (typeof USER_ROLES)[number];
export type StaffRole = (typeof STAFF_ROLES)[number];

export const STAFF_SECTIONS = {
  Events: ["events"],
  Schedule: ["events"],
  Artists: ["events"],
  Notices: ["events", "marketing"],
  Submissions: [],
  Newsletter: ["marketing"],
  Passes: [],
  "Staff access": [],
  "Audit log": [],
} satisfies Record<string, StaffRole[]>;

export type StaffSection = keyof typeof STAFF_SECTIONS;

export function isStaffRole(role: UserRole): role is StaffRole {
  return STAFF_ROLES.some((staffRole) => staffRole === role);
}

export function canUseStaffSection(role: UserRole, section: StaffSection): boolean {
  return role === "admin" || (isStaffRole(role) && (STAFF_SECTIONS[section] as readonly StaffRole[]).includes(role));
}

export function getStaffSections(role: StaffRole): StaffSection[] {
  return (Object.keys(STAFF_SECTIONS) as StaffSection[]).filter((section) => canUseStaffSection(role, section));
}

export const STAFF_RESOURCES = {
  events: "Events", schedule: "Schedule", artists: "Artists", announcements: "Notices",
  newsletter: "Newsletter", passes: "Passes", users: "Staff access", audit: "Audit log",
  "accommodation-requests": "Submissions", "ambassador-applications": "Submissions", "press-requests": "Submissions",
  "lost-reports": "Submissions", "found-items": "Submissions", feedback: "Submissions",
} satisfies Record<string, StaffSection>;

export function canUseStaffResource(role: StaffRole, resource: string): boolean {
  if (resource === "workspace") return true;
  if (!Object.hasOwn(STAFF_RESOURCES, resource)) return false;
  return canUseStaffSection(role, STAFF_RESOURCES[resource as keyof typeof STAFF_RESOURCES]);
}
