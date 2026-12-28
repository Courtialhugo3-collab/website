import { isAdminAuthenticated } from "@/lib/admin-auth";
import { imageSlots } from "@/lib/image-slots";
import ImageManager from "../image-manager";

export default async function AdminImagesPage() {
  if (!(await isAdminAuthenticated())) return null;
  return (
    <div>
      <h2 className="mb-6 font-display text-2xl font-bold">Images du site</h2>
      <ImageManager slots={imageSlots} />
    </div>
  );
}
