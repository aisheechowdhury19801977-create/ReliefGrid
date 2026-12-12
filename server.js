const express = require("express");
const fs = require("fs/promises");
const path = require("path");
const { runReliefWorkflow } = require("./agents/orchestrator");
const app = express();
const PORT = process.env.PORT || 3000;
const DATA = path.join(__dirname, "data");
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

async function readJson(file) {
  return JSON.parse(await fs.readFile(path.join(DATA, file), "utf8"));
}
async function writeJson(file, value) {
  await fs.writeFile(path.join(DATA, file), JSON.stringify(value, null, 2));
}

app.get("/api/demo", async (_req, res) => {
  try {
    res.json({ inventory: await readJson("inventory.json"), centres: await readJson("centres.json") });
  } catch (error) { res.status(500).json({ error: "Could not load demo data." }); }
});

app.post("/api/coordinate", async (req, res) => {
  try {
    const incident = req.body;
    if (!incident || !incident.location || !incident.disasterType || !Number.isFinite(Number(incident.peopleAffected)) || Number(incident.peopleAffected) < 1) {
      return res.status(400).json({ error: "Enter a location, disaster type, and a valid number of people affected." });
    }
    incident.peopleAffected = Number(incident.peopleAffected);
    incident.supplies = incident.supplies || {};
    const inventory = await readJson("inventory.json");
    const centres = await readJson("centres.json");
    const volunteers = await readJson("volunteers.json");
    const result = await runReliefWorkflow(incident, { inventory, centres, volunteers, simulateFailure: Boolean(req.body.simulateFailure) });
    const records = await readJson("incidents.json");
    records.unshift({ id: result.incident.id, createdAt: new Date().toISOString(), incident: result.incident, result, approval: "PENDING" });
    await writeJson("incidents.json", records);
    res.json(result);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Coordination failed safely. Please retry or review the data." });
  }
});

app.post("/api/approval", async (req, res) => {
  const { id, decision } = req.body || {};
  if (!id || !["APPROVED", "REJECTED"].includes(decision)) return res.status(400).json({ error: "Invalid approval decision." });
  try {
    const records = await readJson("incidents.json");
    const item = records.find(x => x.id === id);
    if (!item) return res.status(404).json({ error: "Incident not found." });
    if (item.approval !== "PENDING") return res.status(409).json({ error: "This proposal has already been reviewed." });
    item.approval = decision;
    item.reviewedAt = new Date().toISOString();
    await writeJson("incidents.json", records);
    res.json({ id, approval: item.approval, message: decision === "APPROVED" ? "Demo assignment approved by a human reviewer." : "Proposal rejected; no dispatch authorized." });
  } catch { res.status(500).json({ error: "Could not save the review." }); }
});

app.get("/api/incidents", async (_req, res) => {
  try { res.json(await readJson("incidents.json")); }
  catch { res.status(500).json({ error: "Could not load incident history." }); }
});

app.listen(PORT, () => console.log(`ReliefGrid running at http://localhost:${PORT}`));