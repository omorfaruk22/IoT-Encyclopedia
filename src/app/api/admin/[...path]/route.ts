import { NextResponse } from "next/server";
import type { z } from "zod";
import { withAuth, jsonError } from "@/lib/auth/guard";
import { ApiError, assertKnownKeys, readJsonBody } from "@/lib/http/body";
import {
  automationSourceSchema,
  boardInputSchema,
  categoryInputSchema,
  communicationInputSchema,
  glossaryInputSchema,
  manufacturerInputSchema,
  mediaInputSchema,
  priceInputSchema,
  projectInputSchema,
  sensorInputSchema,
  tutorialInputSchema,
  userInputSchema,
} from "@/lib/validation/schemas";
import { hasRole } from "@/lib/auth/session";
import {
  createCategory,
  createManufacturer,
  createBoard,
  createCommunication,
  deleteCategory,
  deleteManufacturer,
  deleteBoard,
  deleteCommunication,
  listBoards,
  listCategories,
  listCommunicationDevices,
  listManufacturers,
  updateCategory,
  updateManufacturer,
  updateBoard,
  updateCommunication,
  getCategoryById,
  getManufacturerById,
  getBoardById,
  getCommunicationById,
} from "@/lib/data/catalog";
import {
  createSensor,
  deleteSensor,
  getSensorById,
  listSensors,
  parseSensorQuery,
  updateSensor,
} from "@/lib/data/sensors";
import type { SensorInput } from "@/lib/validation/schemas";
import {
  createGlossaryTerm,
  createProject,
  createTutorial,
  deleteGlossaryTerm,
  deleteProject,
  deleteTutorial,
  getGlossaryTermById,
  getProjectById,
  getTutorialById,
  listGlossary,
  listProjects,
  listTutorials,
  updateGlossaryTerm,
  updateProject,
  updateTutorial,
} from "@/lib/data/content";
import {
  createAutomationSource,
  createMedia,
  createUser,
  deleteAutomationSource,
  deleteMedia,
  deleteUser,
  deleteNewsletterSubscriber,
  findUserById,
  getAutomationSource,
  getSettings,
  listActivity,
  listAutomationSources,
  listCollectionRuns,
  listContactMessages,
  listMedia,
  listNewsletterSubscribers,
  listPriceRecords,
  listSubmissions,
  listUsers,
  recordPrice,
  updateAutomationSource,
  updateContactMessageStatus,
  updateSettings,
  updateSubmission,
  updateUser,
} from "@/lib/data/admin";
import { runSource } from "@/lib/collector";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ path: string[] }> };

const RESOURCES = [
  "sensors",
  "categories",
  "manufacturers",
  "boards",
  "communication",
  "projects",
  "tutorials",
  "glossary",
  "users",
  "settings",
  "media",
  "price-history",
  "automation",
  "submissions",
  "contact-messages",
  "newsletter",
  "activity",
  "runs",
] as const;

type Resource = (typeof RESOURCES)[number];

function forbidden(minimum: "admin" | "editor"): NextResponse {
  return jsonError(`Requires ${minimum} role`, 403, undefined, "insufficient_role");
}

/** Write bodies are checked against these shapes; resources without a schema pass through. */
const BODY_SCHEMAS: Partial<Record<Resource, z.ZodObject<z.ZodRawShape>>> = {
  sensors: sensorInputSchema,
  categories: categoryInputSchema,
  manufacturers: manufacturerInputSchema,
  boards: boardInputSchema,
  communication: communicationInputSchema,
  projects: projectInputSchema,
  tutorials: tutorialInputSchema,
  glossary: glossaryInputSchema,
  users: userInputSchema,
  media: mediaInputSchema,
  "price-history": priceInputSchema,
  automation: automationSourceSchema,
};

function validateBody(resource: string, body: Record<string, unknown>): Record<string, unknown> {
  const schema = BODY_SCHEMAS[resource as Resource];
  if (schema) assertKnownKeys(body, schema, resource);
  return body;
}

function errorResponse(error: unknown, fallback: string): NextResponse {
  if (error instanceof ApiError) return jsonError(error.message, error.status, error.details, error.code);
  return jsonError((error as Error).message || fallback, 400);
}

export const GET = withAuth<Params>("viewer", async (session, request, context) => {
  const { path } = await context.params;
  const [resource, id] = path;
  const url = new URL(request.url);

  switch (resource as Resource) {
    case "sensors": {
      if (id) {
        const sensor = await getSensorById(id);
        return sensor ? NextResponse.json(sensor) : jsonError("Sensor not found", 404);
      }
      const raw: Record<string, string> = {};
      url.searchParams.forEach((value, key) => {
        if (key !== "page" && key !== "pageSize") raw[key] = value;
      });
      const page = Number(url.searchParams.get("page") ?? 1) || 1;
      const pageSize = Number(url.searchParams.get("pageSize") ?? 25) || 25;
      return NextResponse.json(await listSensors({ ...parseSensorQuery(raw), page, pageSize }, true));
    }
    case "categories":
      if (id) {
        const item = await getCategoryById(id);
        return item ? NextResponse.json(item) : jsonError("Category not found", 404);
      }
      return NextResponse.json(await listCategories({ includeDraft: true }));
    case "manufacturers":
      if (id) {
        const item = await getManufacturerById(id);
        return item ? NextResponse.json(item) : jsonError("Manufacturer not found", 404);
      }
      return NextResponse.json(await listManufacturers({ includeDraft: true }));
    case "boards":
      if (id) {
        const item = await getBoardById(id);
        return item ? NextResponse.json(item) : jsonError("Board not found", 404);
      }
      return NextResponse.json(await listBoards({ includeDraft: true }));
    case "communication":
      if (id) {
        const item = await getCommunicationById(id);
        return item ? NextResponse.json(item) : jsonError("Module not found", 404);
      }
      return NextResponse.json(await listCommunicationDevices({ includeDraft: true }));
    case "projects":
      if (id) {
        const item = await getProjectById(id);
        return item ? NextResponse.json(item) : jsonError("Project not found", 404);
      }
      return NextResponse.json(await listProjects({ includeDraft: true }));
    case "tutorials":
      if (id) {
        const item = await getTutorialById(id);
        return item ? NextResponse.json(item) : jsonError("Tutorial not found", 404);
      }
      return NextResponse.json(await listTutorials({ includeDraft: true }));
    case "glossary":
      if (id) {
        const item = await getGlossaryTermById(id);
        return item ? NextResponse.json(item) : jsonError("Term not found", 404);
      }
      return NextResponse.json(await listGlossary({ includeDraft: true }));
    case "users":
      return NextResponse.json(await listUsers());
    case "settings":
      return NextResponse.json(await getSettings());
    case "media":
      return NextResponse.json(await listMedia(url.searchParams.get("folder") ?? undefined));
    case "price-history":
      return NextResponse.json(
        await listPriceRecords({
          sensorId: url.searchParams.get("sensorId") ?? undefined,
          limit: Number(url.searchParams.get("limit") ?? 100) || 100,
        }),
      );
    case "automation":
      if (id) {
        const item = await getAutomationSource(id);
        return item ? NextResponse.json(item) : jsonError("Source not found", 404);
      }
      return NextResponse.json(await listAutomationSources());
    case "submissions":
      return NextResponse.json(await listSubmissions(url.searchParams.get("status") ?? undefined));
    case "contact-messages":
      return NextResponse.json(await listContactMessages());
    case "newsletter":
      return NextResponse.json(await listNewsletterSubscribers());
    case "activity":
      return NextResponse.json(await listActivity(Number(url.searchParams.get("limit") ?? 25) || 25));
    case "runs":
      return NextResponse.json(await listCollectionRuns(Number(url.searchParams.get("limit") ?? 50) || 50));
    default:
      return jsonError(`Unknown resource "${resource}"`, 404);
  }
});

export const POST = withAuth<Params>("viewer", async (session, request, context) => {
  const { path } = await context.params;
  const [resource, id, action] = path;

  if (resource === "automation" && id && action === "run") {
    if (!hasRole(session, "editor")) return forbidden("editor");
    const source = await getAutomationSource(id);
    if (!source) return jsonError("Source not found", 404);
    const result = await runSource(source, "manual", session.email);
    return NextResponse.json({ ok: true, ...result });
  }

  if (!hasRole(session, "editor")) return forbidden("editor");
  if (!RESOURCES.includes(resource as Resource)) return jsonError("Unknown resource", 404);

  try {
    const body = validateBody(resource, await readJsonBody(request));
    switch (resource as Resource) {
      case "sensors":
        return NextResponse.json(await createSensor(body as unknown as SensorInput, session.email), { status: 201 });
      case "categories":
        return NextResponse.json(await createCategory(body, session.email), { status: 201 });
      case "manufacturers":
        return NextResponse.json(await createManufacturer(body, session.email), { status: 201 });
      case "boards":
        return NextResponse.json(await createBoard(body, session.email), { status: 201 });
      case "communication":
        return NextResponse.json(await createCommunication(body, session.email), { status: 201 });
      case "projects":
        return NextResponse.json(await createProject(body, session.email), { status: 201 });
      case "tutorials":
        return NextResponse.json(await createTutorial(body, session.email), { status: 201 });
      case "glossary":
        return NextResponse.json(await createGlossaryTerm(body, session.email), { status: 201 });
      case "users": {
        if (!hasRole(session, "admin")) return forbidden("admin");
        return NextResponse.json(await createUser(body as never, session.email), { status: 201 });
      }
      case "settings": {
        if (!hasRole(session, "admin")) return forbidden("admin");
        return NextResponse.json(await updateSettings(body as never, session.email));
      }
      case "media":
        return NextResponse.json(await createMedia(body as never, session.email), { status: 201 });
      case "price-history":
        return NextResponse.json(await recordPrice(body as never, session.email), { status: 201 });
      case "automation":
        return NextResponse.json(await createAutomationSource(body as never, session.email), { status: 201 });
      default:
        return jsonError("This resource does not accept POST", 405);
    }
  } catch (error) {
    return errorResponse(error, "Create failed");
  }
});

export const PATCH = withAuth<Params>("viewer", async (session, request, context) => {
  const { path } = await context.params;
  const [resource, id] = path;
  if (!id) return jsonError("Record id is required", 400);

  if (resource === "settings") {
    if (!hasRole(session, "admin")) return forbidden("admin");
    try {
      const body = await readJsonBody(request);
      return NextResponse.json(await updateSettings(body as never, session.email));
    } catch (error) {
      return errorResponse(error, "Update failed");
    }
  }
  if (!hasRole(session, "editor")) return forbidden("editor");

  try {
    const body = validateBody(resource, await readJsonBody(request));
    switch (resource as Resource) {
      case "sensors": {
        const updated = await updateSensor(id, body as unknown as SensorInput, session.email);
        return updated ? NextResponse.json(updated) : jsonError("Sensor not found", 404);
      }
      case "categories": {
        const updated = await updateCategory(id, body, session.email);
        return updated ? NextResponse.json(updated) : jsonError("Category not found", 404);
      }
      case "manufacturers": {
        const updated = await updateManufacturer(id, body as never, session.email);
        return updated ? NextResponse.json(updated) : jsonError("Manufacturer not found", 404);
      }
      case "boards": {
        const updated = await updateBoard(id, body as never, session.email);
        return updated ? NextResponse.json(updated) : jsonError("Board not found", 404);
      }
      case "communication": {
        const updated = await updateCommunication(id, body as never, session.email);
        return updated ? NextResponse.json(updated) : jsonError("Module not found", 404);
      }
      case "projects": {
        const updated = await updateProject(id, body as never, session.email);
        return updated ? NextResponse.json(updated) : jsonError("Project not found", 404);
      }
      case "tutorials": {
        const updated = await updateTutorial(id, body as never, session.email);
        return updated ? NextResponse.json(updated) : jsonError("Tutorial not found", 404);
      }
      case "glossary": {
        const updated = await updateGlossaryTerm(id, body as never, session.email);
        return updated ? NextResponse.json(updated) : jsonError("Term not found", 404);
      }
      case "users": {
        if (!hasRole(session, "admin")) return forbidden("admin");
        const updated = await updateUser(id, body as never, session.email);
        return updated ? NextResponse.json(updated) : jsonError("User not found", 404);
      }
      case "automation": {
        const updated = await updateAutomationSource(id, body as never, session.email);
        return updated ? NextResponse.json(updated) : jsonError("Source not found", 404);
      }
      case "submissions": {
        const updated = await updateSubmission(id, body as never);
        return updated ? NextResponse.json(updated) : jsonError("Submission not found", 404);
      }
      case "contact-messages": {
        const ok = await updateContactMessageStatus(id, String(body.status ?? "new") as never);
        return ok ? NextResponse.json({ ok: true }) : jsonError("Message not found", 404);
      }
      default:
        return jsonError("This resource does not accept PATCH", 405);
    }
  } catch (error) {
    return errorResponse(error, "Update failed");
  }
});

export const DELETE = withAuth<Params>("viewer", async (session, request, context) => {
  const { path } = await context.params;
  const [resource, id] = path;
  if (!id) return jsonError("Record id is required", 400);
  if (!hasRole(session, "editor")) return forbidden("editor");

  switch (resource as Resource) {
    case "sensors":
      return (await deleteSensor(id, session.email)) ? jsonOk() : jsonError("Sensor not found", 404);
    case "categories": {
      const result = await deleteCategory(id, session.email);
      return result.ok ? jsonOk() : jsonError(result.reason ?? "Cannot delete category", 409);
    }
    case "manufacturers": {
      const result = await deleteManufacturer(id, session.email);
      return result.ok ? jsonOk() : jsonError(result.reason ?? "Cannot delete manufacturer", 409);
    }
    case "boards":
      return (await deleteBoard(id, session.email)) ? jsonOk() : jsonError("Board not found", 404);
    case "communication":
      return (await deleteCommunication(id, session.email)) ? jsonOk() : jsonError("Module not found", 404);
    case "projects":
      return (await deleteProject(id, session.email)) ? jsonOk() : jsonError("Project not found", 404);
    case "tutorials":
      return (await deleteTutorial(id, session.email)) ? jsonOk() : jsonError("Tutorial not found", 404);
    case "glossary":
      return (await deleteGlossaryTerm(id, session.email)) ? jsonOk() : jsonError("Term not found", 404);
    case "users": {
      if (!hasRole(session, "admin")) return forbidden("admin");
      const result = await deleteUser(id, session.email);
      return result.ok ? jsonOk() : jsonError(result.reason ?? "Cannot delete user", 409);
    }
    case "media":
      return (await deleteMedia(id, session.email)) ? jsonOk() : jsonError("Media not found", 404);
    case "automation":
      return (await deleteAutomationSource(id, session.email)) ? jsonOk() : jsonError("Source not found", 404);
    case "newsletter":
      return (await deleteNewsletterSubscriber(id)) ? jsonOk() : jsonError("Subscriber not found", 404);
    default:
      return jsonError("This resource does not accept DELETE", 405);
  }
});

function jsonOk() {
  return NextResponse.json({ ok: true });
}
