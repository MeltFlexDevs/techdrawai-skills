import { KEY_PREFIX, loadConfig } from "./config.js";
import { toImageField } from "./util.js";
/**
 * Per-operation client deadlines, each set a little above the matching
 * `maxDuration` on the server so the server always gets the chance to answer
 * (and to refund) before the client gives up on it.
 */
const DEFAULT_TIMEOUT_MS = 60_000;
/** Server maxDuration 120s for drawing, render, dxf and dwg. */
const GENERATION_TIMEOUT_MS = 150_000;
/** The server gives the image call 150 s and still has to answer after it. */
const TEXT_DRAWING_TIMEOUT_MS = 200_000;
/** Starting a 3D or CAD job reads the images and charges; the work itself is polled. */
const JOB_START_TIMEOUT_MS = 90_000;
/** The CAD part drawing renders the model and drafts it: server maxDuration 300s. */
const CAD_DRAWING_TIMEOUT_MS = 330_000;
const cadPath = (projectId) => `/api/v1/ai-cad/${encodeURIComponent(projectId)}`;
/** Thrown for every non-OK reply, carrying the server's machine-readable code. */
export class ApiError extends Error {
    code;
    status;
    constructor(message, code, status) {
        super(message);
        this.code = code;
        this.status = status;
        this.name = "ApiError";
    }
}
export class TechDrawAiClient {
    apiKey;
    baseUrl;
    constructor(apiKey, baseUrl) {
        this.apiKey = apiKey;
        this.baseUrl = baseUrl;
    }
    static fromConfig() {
        const { apiKey, baseUrl } = loadConfig();
        if (!apiKey) {
            throw new Error(`No TechDraw AI API key configured. Run \`techdrawai auth login\`, or set TECHDRAWAI_API_KEY. Keys are created in Settings at ${DEFAULT_SETTINGS_URL} (an active plan is required).`);
        }
        if (!apiKey.startsWith(KEY_PREFIX)) {
            throw new Error(`That API key does not look right — TechDraw AI keys start with \`${KEY_PREFIX}\`. Run \`techdrawai auth login\` to replace it.`);
        }
        return new TechDrawAiClient(apiKey, baseUrl.replace(/\/$/, ""));
    }
    async request(path, init) {
        let res;
        try {
            res = await fetch(`${this.baseUrl}${path}`, {
                method: init.method,
                headers: {
                    Authorization: `Bearer ${this.apiKey}`,
                    "Content-Type": "application/json",
                },
                body: init.body === undefined ? undefined : JSON.stringify(init.body),
                // Never unbounded. Without this a stalled connection hangs the CLI, or
                // worse, wedges the agent's MCP session with no way to tell why.
                signal: AbortSignal.timeout(init.timeoutMs ?? DEFAULT_TIMEOUT_MS),
            });
        }
        catch (err) {
            if (err instanceof Error && err.name === "TimeoutError") {
                throw new Error(`${this.baseUrl}${path} did not answer within ${Math.round((init.timeoutMs ?? DEFAULT_TIMEOUT_MS) / 1000)}s. Nothing was charged unless the server completed the work.`);
            }
            const message = err instanceof Error ? err.message : String(err);
            throw new Error(`Could not reach ${this.baseUrl}: ${message}`);
        }
        const json = (await res.json().catch(() => null));
        if (!res.ok || json?.success !== true) {
            // A body we could not parse means the reply did not come from the API
            // itself — a platform error page, a proxy, a captive portal. Say so,
            // because "Request failed (HTTP 413)" tells the user nothing.
            if (json === null) {
                throw new ApiError(res.status === 413
                    ? "That request was too large for the server to accept. Send a smaller image."
                    : `The server returned HTTP ${res.status} with no JSON body — this did not come from the TechDraw AI API.`, "http_error", res.status);
            }
            throw new ApiError(json.message || json.error || `Request failed (HTTP ${res.status}).`, json.error ?? "http_error", res.status);
        }
        return json;
    }
    /** Product photo → dimensioned 2D technical drawing. */
    async drawing(params) {
        const { image, ...rest } = params;
        return this.request("/api/v1/drawing", {
            method: "POST",
            body: { ...(await toImageField(image)), ...rest },
            timeoutMs: GENERATION_TIMEOUT_MS,
        });
    }
    /** Written description → dimensioned 2D technical drawing. */
    async textDrawing(params) {
        return this.request("/api/v1/text-to-drawing", {
            method: "POST",
            body: params,
            timeoutMs: TEXT_DRAWING_TIMEOUT_MS,
        });
    }
    /** Technical drawing → photorealistic product render. */
    async render(params) {
        const { image, ...rest } = params;
        return this.request("/api/v1/render", {
            method: "POST",
            body: { ...(await toImageField(image)), ...rest },
            timeoutMs: GENERATION_TIMEOUT_MS,
        });
    }
    /**
     * AI CAD: a description (and up to three images) → an exact CAD part. Starts a
     * job and answers at once; poll `job()`. Studio plan only.
     */
    async aiCad(params) {
        const images = params.images?.length
            ? await Promise.all(params.images.map(async (input) => {
                const field = await toImageField(input);
                return "imageUrl" in field ? field.imageUrl : field.image;
            }))
            : undefined;
        return this.request("/api/v1/ai-cad", {
            method: "POST",
            body: { prompt: params.prompt, ...(images ? { images } : {}), ...(params.projectId ? { projectId: params.projectId } : {}) },
            timeoutMs: JOB_START_TIMEOUT_MS,
        });
    }
    /** Technical drawing → exact CAD part (AI CAD). Starts a job; poll `job()`. Studio plan only. */
    async drawingTo3d(params) {
        const { image, notes } = params;
        return this.request("/api/v1/drawing-to-3d", {
            method: "POST",
            body: { ...(await toImageField(image)), ...(notes ? { notes } : {}) },
            timeoutMs: JOB_START_TIMEOUT_MS,
        });
    }
    /** A dimensioned technical drawing of an AI CAD part. Studio plan only. */
    async cadDrawing(projectId, part) {
        return this.request(`/api/v1/ai-cad/${encodeURIComponent(projectId)}/drawing`, {
            method: "POST",
            body: part ? { part } : {},
            timeoutMs: CAD_DRAWING_TIMEOUT_MS,
        });
    }
    /** An AI CAD part as it is now: its parts, plan, simulations and prices. Free. */
    async cadPart(projectId) {
        return this.request(cadPath(projectId), { method: "GET" });
    }
    /** The build plan as it stands. Free. */
    async buildPlan(projectId) {
        return this.request(`${cadPath(projectId)}/build`, { method: "GET" });
    }
    /** Write the full build plan. A job, or at once the plan this version of the model has. */
    async writeBuildPlan(projectId, opts = {}) {
        return this.request(`${cadPath(projectId)}/build`, { method: "POST", body: opts, timeoutMs: JOB_START_TIMEOUT_MS });
    }
    /** Make parts another way; null goes back to the likeliest. Free. */
    async setBuildProcess(projectId, processes) {
        return this.request(`${cadPath(projectId)}/build`, { method: "PATCH", body: { processes } });
    }
    /** Every simulation of the part. Free. */
    async simulations(projectId, units) {
        return this.request(`${cadPath(projectId)}/simulate${units ? `?units=${units}` : ""}`, { method: "GET" });
    }
    /** Work one question out. A job. */
    async simulate(projectId, opts = {}) {
        return this.request(`${cadPath(projectId)}/simulate`, { method: "POST", body: opts, timeoutMs: JOB_START_TIMEOUT_MS });
    }
    /** A simulation at other slider values. Free, nothing is saved. */
    async adjustSimulation(projectId, simulationId, values, units) {
        return this.request(`${cadPath(projectId)}/simulate/${encodeURIComponent(simulationId)}`, { method: "POST", body: { values, units } });
    }
    async deleteSimulation(projectId, simulationId) {
        return this.request(`${cadPath(projectId)}/simulate/${encodeURIComponent(simulationId)}`, { method: "DELETE" });
    }
    /** One part of the model, several, or all, as a permanent link. Free. */
    async partFiles(projectId, format, parts) {
        return this.request(`${cadPath(projectId)}/files`, { method: "POST", body: { format, parts }, timeoutMs: CAD_DRAWING_TIMEOUT_MS });
    }
    /** Product photo → textured 3D mesh (Meshy). Starts a job; poll `job()`. Studio plan only. */
    async model3d(params) {
        const { image, ...rest } = params;
        return this.request("/api/v1/model-3d", {
            method: "POST",
            body: { ...(await toImageField(image)), ...rest, async: true },
            timeoutMs: JOB_START_TIMEOUT_MS,
        });
    }
    /** Where a 3D or CAD job stands. Free. */
    async job(jobId) {
        return this.request(`/api/v1/jobs/${encodeURIComponent(jobId)}`, {
            method: "GET",
            timeoutMs: 150_000,
        });
    }
    /** Raster image → DXF (optionally DWG too). Free. */
    async dxf(params) {
        const { image, dwg, ...rest } = params;
        return this.request("/api/v1/dxf", {
            method: "POST",
            body: {
                ...(await toImageField(image)),
                ...rest,
                ...(dwg ? { format: "dwg" } : {}),
            },
            timeoutMs: GENERATION_TIMEOUT_MS,
        });
    }
    /** Raster image → 3D printable binary STL (base64). Free. */
    async stl(params) {
        const { image, ...rest } = params;
        return this.request("/api/v1/stl", {
            method: "POST",
            body: { ...(await toImageField(image)), ...rest },
            timeoutMs: GENERATION_TIMEOUT_MS,
        });
    }
    /** Existing DXF document → DWG bytes (base64). Free. */
    async dwg(dxf, filename) {
        return this.request("/api/v1/dwg", {
            method: "POST",
            body: { dxf, filename },
            timeoutMs: GENERATION_TIMEOUT_MS,
        });
    }
    /** Name the object in a photo. Free. */
    async identify(image) {
        return this.request("/api/v1/identify", {
            method: "POST",
            body: await toImageField(image),
        });
    }
    /** Credit balance, plan and per-operation costs. */
    async credits() {
        return this.request("/api/v1/credits", {
            method: "GET",
            timeoutMs: 30_000,
        });
    }
}
const DEFAULT_SETTINGS_URL = "https://techdrawai.com/app?view=settings";
