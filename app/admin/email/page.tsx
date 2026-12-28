import { isAdminAuthenticated } from "@/lib/admin-auth";
import { siteSettings } from "@/lib/site-settings";
import EmailSettings from "../email-settings";

export default async function AdminEmailPage() {
  if (!(await isAdminAuthenticated())) return null;
  return <EmailSettings initialSettings={siteSettings} />;
}
