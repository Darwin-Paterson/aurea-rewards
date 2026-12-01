/** The owner account allowed to bootstrap administrator access. */
export function getAdminEmail(): string {
  return process.env.AUREA_ADMIN_EMAIL?.trim().toLowerCase() ?? "";
}
