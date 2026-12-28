import { isAdminAuthenticated } from "@/lib/admin-auth";
import { testimonials } from "@/lib/content";
import TestimonialsManager from "../testimonials-manager";

export default async function AdminAvisPage() {
  if (!(await isAdminAuthenticated())) return null;
  return <TestimonialsManager initialItems={testimonials} />;
}
