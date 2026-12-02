import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parseEnv } from "node:util";

/** Read only the local admin allowlist; never import other .env values here. */
function getLocalAdminEmail(): string {
  if (process.env.NODE_ENV === "production") return "";
  try {
    return (
      parseEnv(readFileSync(join(process.cwd(), ".env"), "utf8"))
        .AUREA_ADMIN_EMAIL?.trim()
        .toLowerCase() ?? ""
    );
  } catch {
    return "";
  }
}

/** The owner account allowed to bootstrap administrator access. */
export function getAdminEmail(): string {
  return (
    process.env.AUREA_ADMIN_EMAIL?.trim().toLowerCase() ||
    getLocalAdminEmail()
  );
}
