import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE, verifySessionToken } from "@/lib/admin-auth";
import {
  commitFileToMain,
  deleteFileFromMain,
  readJsonFile,
  writeJsonFile,
  type CommitResult,
} from "@/lib/github-commit";
import {
  TESTIMONIALS_FILE,
  repoPath,
  slugify,
  uniqueSlug,
  type TestimonialItem,
} from "@/lib/content";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

function commitError(result: CommitResult) {
  const notConfigured = !result.ok && result.reason === "not_configured";
  return NextResponse.json(
    {
      error: notConfigured
        ? "Opération non configurée (GITHUB_TOKEN / GITHUB_REPO manquants)."
        : "Échec du commit GitHub. Vérifie le token et réessaie.",
    },
    { status: notConfigured ? 500 : 502 }
  );
}

type LoadResult = { items: TestimonialItem[] } | { error: NextResponse };

async function loadTestimonials(): Promise<LoadResult> {
  const res = await readJsonFile<TestimonialItem[]>(TESTIMONIALS_FILE);
  if (!res.ok) {
    return {
      error: NextResponse.json(
        { error: "Lecture du contenu impossible (GitHub)." },
        { status: res.reason === "not_configured" ? 500 : 502 }
      ),
    };
  }
  return { items: res.data };
}

async function saveTestimonials(
  items: TestimonialItem[],
  message: string
): Promise<NextResponse | null> {
  const result = await writeJsonFile(TESTIMONIALS_FILE, items, message);
  return result.ok ? null : commitError(result);
}

function imageError(file: File): string | null {
  if (file.type !== "image/jpeg") return "Format non supporté (attendu : JPEG).";
  if (file.size > MAX_IMAGE_BYTES) return "Image trop lourde (5 Mo maximum).";
  return null;
}

function validText(value: string, max: number, label: string, required: boolean) {
  if (required && !value) return `${label} est obligatoire.`;
  if (value.length > max) return `${label} : ${max} caractères maximum.`;
  return null;
}

export async function POST(request: NextRequest) {
  if (!verifySessionToken(request.cookies.get(ADMIN_COOKIE)?.value)) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }
  const action = String(form.get("action") ?? "");

  if (action === "create") {
    const quote = String(form.get("quote") ?? "").trim();
    const author = String(form.get("author") ?? "").trim();
    const role = String(form.get("role") ?? "").trim();
    const file = form.get("photo");
    const textError =
      validText(quote, 500, "La citation", true) ??
      validText(author, 80, "L'auteur", true) ??
      validText(role, 80, "Le rôle", false);
    if (textError) return NextResponse.json({ error: textError }, { status: 400 });
    if (file instanceof File && file.size > 0) {
      const imgError = imageError(file);
      if (imgError) return NextResponse.json({ error: imgError }, { status: 400 });
    }

    const loaded = await loadTestimonials();
    if ("error" in loaded) return loaded.error;
    const items = loaded.items;
    const id = uniqueSlug(slugify(author), items.map((i) => i.id));
    let photo: string | null = null;
    if (file instanceof File && file.size > 0) {
      photo = `/images/avis/${id}.jpg`;
      const imageCommit = await commitFileToMain({
        path: repoPath(photo),
        contentBase64: Buffer.from(await file.arrayBuffer()).toString("base64"),
        message: `Admin : ajout photo ${photo}`,
      });
      if (!imageCommit.ok) return commitError(imageCommit);
    }

    const error = await saveTestimonials(
      [...items, { id, quote, author, role, photo }],
      `Admin : ajout avis de « ${author} »`
    );
    if (error) return error;
    return NextResponse.json({
      ok: true,
      item: { id, quote, author, role, photo },
      message: "Avis ajouté. Le site sera à jour dans environ une minute.",
    });
  }

  if (action === "update") {
    const id = String(form.get("id") ?? "");
    const quote = String(form.get("quote") ?? "").trim();
    const author = String(form.get("author") ?? "").trim();
    const role = String(form.get("role") ?? "").trim();
    const file = form.get("photo");
    const removePhoto = String(form.get("removePhoto") ?? "") === "true";
    const textError =
      validText(quote, 500, "La citation", true) ??
      validText(author, 80, "L'auteur", true) ??
      validText(role, 80, "Le rôle", false);
    if (textError) return NextResponse.json({ error: textError }, { status: 400 });
    if (file instanceof File && file.size > 0) {
      const imgError = imageError(file);
      if (imgError) return NextResponse.json({ error: imgError }, { status: 400 });
    }

    const loaded = await loadTestimonials();
    if ("error" in loaded) return loaded.error;
    const items = loaded.items;
    const index = items.findIndex((i) => i.id === id);
    if (index === -1) {
      return NextResponse.json({ error: "Avis introuvable." }, { status: 404 });
    }

    const current = items[index];
    let photo = current.photo;
    let oldPhotoToDelete: string | null = null;

    if (file instanceof File && file.size > 0) {
      // Remplace au même chemin si une photo existe déjà, sinon nouveau chemin.
      photo = current.photo ?? `/images/avis/${id}.jpg`;
      const imageCommit = await commitFileToMain({
        path: repoPath(photo),
        contentBase64: Buffer.from(await file.arrayBuffer()).toString("base64"),
        message: `Admin : remplacement photo ${photo}`,
      });
      if (!imageCommit.ok) return commitError(imageCommit);
    } else if (removePhoto && current.photo) {
      oldPhotoToDelete = current.photo;
      photo = null;
    }

    const error = await saveTestimonials(
      items.map((i) => (i.id === id ? { ...i, quote, author, role, photo } : i)),
      `Admin : modification avis de « ${author} »`
    );
    if (error) return error;
    if (oldPhotoToDelete) {
      await deleteFileFromMain({
        path: repoPath(oldPhotoToDelete),
        message: `Admin : suppression photo ${oldPhotoToDelete}`,
      });
    }
    return NextResponse.json({
      ok: true,
      message: "Avis mis à jour. Le site sera à jour dans environ une minute.",
    });
  }

  return NextResponse.json({ error: "Action inconnue." }, { status: 400 });
}

export async function PUT(request: NextRequest) {
  if (!verifySessionToken(request.cookies.get(ADMIN_COOKIE)?.value)) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }
  let body: { ids?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }
  if (!Array.isArray(body.ids)) {
    return NextResponse.json({ error: "Liste d'identifiants invalide." }, { status: 400 });
  }
  const loaded = await loadTestimonials();
  if ("error" in loaded) return loaded.error;
  const items = loaded.items;

  const ids = Array.isArray(body.ids)
    ? body.ids.filter((x): x is string => typeof x === "string")
    : [];
  const sameSet =
    ids.length === items.length &&
    [...ids].sort().join("") === items.map((i) => i.id).sort().join("");
  if (!sameSet) {
    return NextResponse.json({ error: "Liste d'identifiants invalide." }, { status: 400 });
  }
  const byId = new Map(items.map((i) => [i.id, i]));
  const error = await saveTestimonials(
    ids.map((id) => byId.get(id)!),
    "Admin : réordonnancement des avis"
  );
  if (error) return error;
  return NextResponse.json({
    ok: true,
    message: "Ordre mis à jour. Le site sera à jour dans environ une minute.",
  });
}

export async function DELETE(request: NextRequest) {
  if (!verifySessionToken(request.cookies.get(ADMIN_COOKIE)?.value)) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }
  const id = new URL(request.url).searchParams.get("id") ?? "";
  const loaded = await loadTestimonials();
  if ("error" in loaded) return loaded.error;
  const items = loaded.items;
  const item = items.find((i) => i.id === id);
  if (!item) {
    return NextResponse.json({ error: "Avis introuvable." }, { status: 404 });
  }
  const error = await saveTestimonials(
    items.filter((i) => i.id !== id),
    `Admin : suppression avis de « ${item.author} »`
  );
  if (error) return error;
  if (item.photo) {
    await deleteFileFromMain({
      path: repoPath(item.photo),
      message: `Admin : suppression photo ${item.photo}`,
    });
  }
  return NextResponse.json({
    ok: true,
    message: "Avis supprimé. Le site sera à jour dans environ une minute.",
  });
}
