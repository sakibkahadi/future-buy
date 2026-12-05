export function isConfiguredAdminEmail(email: string | null | undefined) {
  if (!email) return false;

  const adminEmails = (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((value) => value.trim().toLowerCase());

  return adminEmails.includes(email.trim().toLowerCase());
}
