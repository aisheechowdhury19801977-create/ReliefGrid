require("dotenv").config();
const express = require("express");
const fs = require("fs/promises");
const path = require("path");
const { runReliefWorkflow } = require("./agents/orchestrator");

const app = express();
const PORT = process.env.PORT || 3000;
const DATA = path.join(__dirname, "data");
const SUPPLY_KEYS = ["foodPackets", "waterPacks", "firstAidKits"];
let writeQueue = Promise.resolve();

app.use(express.json({ limit: "25kb" }));
app.use(express.static(path.join(__dirname, "public")));

async function readJson(file) {
  return JSON.parse(await fs.readFile(path.join(DATA, file), "utf8"));
}
async function writeJson(file, value) {
  const target = path.join(DATA, file);
  const temporary = target + ".tmp";
  await fs.writeFile(temporary, JSON.stringify(value, null, 2));
  await fs.rename(temporary, target);
}
function serializeWrite(task) {
  const next = writeQueue.then(task, task);
  writeQueue = next.catch(() => {});
  return next;
}
async function audit(event, details = {}) {
  const entry = { timestamp: new Date().toISOString(), event, ...details };
  await fs.appendFile(path.join(DATA, "audit.log"), JSON.stringify(entry) + "\n");
}
function validateIncident(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) return "A report is required.";
  if (typeof body.location !== "string" || !body.location.trim() || body.location.trim().length > 120) return "Enter a location (maximum 120 characters).";
  if (typeof body.disasterType !== "string" || !["Flood", "Fire", "Earthquake", "Cyclone", "Other"].includes(body.disasterType)) return "Choose a valid disaster type.";
  if (!Number.isInteger(Number(body.peopleAffected)) || Number(body.peopleAffected) < 1 || Number(body.peopleAffected) > 1000000) return "People affected must be a whole number between 1 and 1,000,000.";
  if (body.notes !== undefined && (typeof body.notes !== "string" || body.notes.length > 1000)) return "Notes must be 1,000 characters or fewer.";
  if (body.supplies !== undefined && (!body.supplies || typeof body.supplies !== "object" || Array.isArray(body.supplies))) return "Supply requirements are invalid.";
  for (const key of SUPPLY_KEYS) {
    const value = body.supplies?.[key] ?? 0;
    if (!Number.isInteger(Number(value)) || Number(value) < 0 || Number(value) > 1000000) return `Supply quantity for ${key} must be a whole number between 0 and 1,000,000.`;
  }
  return null;
}

app.get("/api/health", (_req, res) => res.json({ status: "ok", mode: "demo", realDispatch: false }));

app.get("/api/demo", async (_req, res) => {
  try {
    res.json({ inventory: await readJson("inventory.json"), centres: await readJson("centres.json") });
  } catch {
    res.status(500).json({ error: "Could not load demo data." });
  }
});

app.post("/api/coordinate", async (req, res) => {
  const validationError = validateIncident(req.body);
  if (validationError) return res.status(400).json({ error: validationError });
  try {
    const incidentInput = {
      location: req.body.location.trim(),
      disasterType: req.body.disasterType,
      peopleAffected: Number(req.body.peopleAffected),
      supplies: Object.fromEntries(SUPPLY_KEYS.map(key => [key, Number(req.body.supplies?.[key] ?? 0)])),
      notes: req.body.notes || ""
    };
    const [inventory, centres, volunteers] = await Promise.all([
      readJson("inventory.json"), readJson("centres.json"), readJson("volunteers.json")
    ]);
    const result = await runReliefWorkflow(incidentInput, {
      inventory, centres, volunteers, simulateFailure: req.body.simulateFailure === true
    });
    await serializeWrite(async () => {
      const records = await readJson("incidents.json");
      records.unshift({ id: result.incident.id, createdAt: new Date().toISOString(), incident: result.incident, result, approval: "PENDING" });
      await writeJson("incidents.json", records);
      await audit("INCIDENT_CREATED", { incidentId: result.incident.id, location: result.incident.location, priority: result.assessment.priority });
    });
    res.status(201).json(result);
  } catch (error) {
    console.error("Coordination error:", error.message);
    res.status(500).json({ error: "Coordination failed safely. Please retry or review the data." });
  }
});

app.post("/api/approval", async (req, res) => {
  const { id, decision } = req.body || {};
  if (typeof id !== "string" || !/^RG-[A-F0-9-]{8,36}$/i.test(id) || !["APPROVED", "REJECTED"].includes(decision)) {
    return res.status(400).json({ error: "Invalid approval decision." });
  }
  try {
    const outcome = await serializeWrite(async () => {
      const records = await readJson("incidents.json");
      const item = records.find(record => record.id === id);
      if (!item) return { status: 404, body: { error: "Incident not found." } };
      if (item.approval !== "PENDING") return { status: 409, body: { error: "This proposal has already been reviewed." } };
      if (decision === "APPROVED" && !item.result?.safety?.safeToPropose) {
        return { status: 409, body: { error: "Safety checks did not clear this proposal. It must remain under manual review." } };
      }
      item.approval = decision;
      item.reviewedAt = new Date().toISOString();
      await writeJson("incidents.json", records);
      await audit("HUMAN_REVIEW", { incidentId: id, decision });
      return { status: 200, body: { id, approval: decision, message: decision === "APPROVED" ? "Demo proposal approved by a human reviewer. No real dispatch occurred." : "Proposal rejected; no dispatch authorized." } };
    });
    res.status(outcome.status).json(outcome.body);
  } catch (error) {
    console.error("Approval error:", error.message);
    res.status(500).json({ error: "Could not save the review." });
  }
});

app.get("/api/incidents", async (_req, res) => {
  try {
    const records = await readJson("incidents.json");
    res.json(records.map(({ id, createdAt, incident, result, approval, reviewedAt }) => ({
      id, createdAt, incident, result, approval, reviewedAt
    })));
  } catch {
    res.status(500).json({ error: "Could not load incident history." });
  }
});

app.use((error, _req, res, _next) => {
  if (error instanceof SyntaxError && "body" in error) return res.status(400).json({ error: "Request body must contain valid JSON." });
  if (error.type === "entity.too.large") return res.status(413).json({ error: "Request is too large." });
  res.status(500).json({ error: "Unexpected server error." });
});

if (require.main === module) {
  app.listen(PORT, () => console.log(`ReliefGrid running at http://localhost:${PORT}`));
}
module.exports = { app, validateIncident };