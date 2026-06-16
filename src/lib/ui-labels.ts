const systemRoleLabels = {
  SYSTEM_ADMIN: "ادمین اصلی",
  USER: "کاربر",
} as const;

const projectRoleLabels = {
  PROJECT_MANAGER: "مدیر پروژه",
  EDITOR: "ویرایش‌گر",
  VIEWER: "بیننده",
} as const;

const syncStatusLabels = {
  PENDING: "در انتظار",
  RUNNING: "در حال اجرا",
  SUCCESS: "موفق",
  FAILED: "ناموفق",
} as const;

export function getSystemRoleLabel(role: keyof typeof systemRoleLabels) {
  return systemRoleLabels[role];
}

export function getProjectRoleLabel(role: keyof typeof projectRoleLabels) {
  return projectRoleLabels[role];
}

export function getSyncStatusLabel(status: keyof typeof syncStatusLabels) {
  return syncStatusLabels[status];
}
