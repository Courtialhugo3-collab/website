import { isAdminAuthenticated } from "@/lib/admin-auth";
import { services } from "@/lib/content";
import ServicesManager from "../services-manager";

export default async function AdminCategoriesPage() {
  if (!(await isAdminAuthenticated())) return null;
  return <ServicesManager initialItems={services} />;
}
