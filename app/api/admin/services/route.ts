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
  SERVICES_FILE,
  repoPath,
  slugify,
  uniqueSlug,
  type ServiceItem,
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

type LoadResult = { items: ServiceItem[] } | { error: NextResponse };

async function loadServices(): Promise<LoadResult> {
  const res = await readJsonFile<ServiceItem[]>(SERVICES_FILE);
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

async function saveServices(
  items: ServiceItem[],
  message: string
): Promise<NextResponse | null> {
  const result = await writeJsonFile(SERVICES_FILE, items, message);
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
    const title = String(form.get("title") ?? "").trim();
    const spec = String(form.get("spec") ?? "").trim();
    const file = form.get("image");
    const textError =
      validText(title, 80, "Le titre", true) ?? validText(spec, 40, "Le badge", false);
    if (textError) return NextResponse.json({ error: textError }, { status: 400 });
    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json({ error: "Image requise." }, { status: 400 });
    }
    const imgError = imageError(file);
    if (imgError) return NextResponse.json({ error: imgError }, { status: 400 });

    const loaded = await loadServices();
    if ("error" in loaded) return loaded.error;
    const items = loaded.items;
    const id = uniqueSlug(slugify(title), items.map((i) => i.id));
    const publicPath = `/images/services/${id}.jpg`;
    const imageCommit = await commitFileToMain({
      path: repoPath(publicPath),
      contentBase64: Buffer.from(await file.arrayBuffer()).toString("base64"),
      message: `Admin : ajout image ${publicPath}`,
    });
    if (!imageCommit.ok) return commitError(imageCommit);

    const error = await saveServices(
      [...items, { id, title, spec, image: publicPath }],
      `Admin : ajout catégorie « ${title} »`
    );
    if (error) return error;
    return NextResponse.json({
      ok: true,
      item: { id, title, spec, image: publicPath },
      message: "Catégorie ajoutée. Le site sera à jour dans environ une minute.",
    });
  }

  if (action === "update") {
    const id = String(form.get("id") ?? "");
    const title = String(form.get("title") ?? "").trim();
    const spec = String(form.get("spec") ?? "").trim();
    const file = form.get("image");
    const textError =
      validText(title, 80, "Le titre", true) ?? validText(spec, 40, "Le badge", false);
    if (textError) return NextResponse.json({ error: textError }, { status: 400 });
    if (file instanceof File && file.size > 0) {
      const imgError = imageError(file);
      if (imgError) return NextResponse.json({ error: imgError }, { status: 400 });
    }

    const loaded = await loadServices();
    if ("error" in loaded) return loaded.error;
    const items = loaded.items;
    const index = items.findIndex((i) => i.id === id);
    if (index === -1) {
      return NextResponse.json({ error: "Catégorie introuvable." }, { status: 404 });
    }

    const current = items[index];
    if (file instanceof File && file.size > 0) {
      const imageCommit = await commitFileToMain({
        path: repoPath(current.image),
        contentBase64: Buffer.from(await file.arrayBuffer()).toString("base64"),
        message: `Admin : remplacement image ${current.image}`,
      });
      if (!imageCommit.ok) return commitError(imageCommit);
    }

    const error = await saveServices(
      items.map((i) => (i.id === id ? { ...i, title, spec } : i)),
      `Admin : modification catégorie « ${title} »`
    );
    if (error) return error;
    return NextResponse.json({
      ok: true,
      message: "Catégorie mise à jour. Le site sera à jour dans environ une minute.",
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
  const loaded = await loadServices();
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
  const error = await saveServices(
    ids.map((id) => byId.get(id)!),
    "Admin : réordonnancement des catégories"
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
  const loaded = await loadServices();
  if ("error" in loaded) return loaded.error;
  const items = loaded.items;
  const item = items.find((i) => i.id === id);
  if (!item) {
    return NextResponse.json({ error: "Catégorie introuvable." }, { status: 404 });
  }
  const error = await saveServices(
    items.filter((i) => i.id !== id),
    `Admin : suppression catégorie « ${item.title} »`
  );
  if (error) return error;
  // Best effort : un échec laisse un fichier orphelin, sans casser le site.
  await deleteFileFromMain({
    path: repoPath(item.image),
    message: `Admin : suppression image ${item.image}`,
  });
  return NextResponse.json({
    ok: true,
    message: "Catégorie supprimée. Le site sera à jour dans environ une minute.",
  });
}
