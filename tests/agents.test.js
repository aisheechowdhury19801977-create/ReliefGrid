const test = require("node:test");
const assert = require("node:assert/strict");
const intakeAgent = require("../agents/intakeAgent");
const assessmentAgent = require("../agents/assessmentAgent");
const resourceAgent = require("../agents/resourceAgent");
const logisticsAgent = require("../agents/logisticsAgent");
const safetyAgent = require("../agents/safetyAgent");
const { runReliefWorkflow } = require("../agents/orchestrator");
const { validateIncident } = require("../server");

const report = {
  location: "Village A", disasterType: "Flood", peopleAffected: 40,
  supplies: { foodPackets: 40, waterPacks: 50, firstAidKits: 10 }
};
const demoData = {
  inventory: { foodPackets: 50, waterPacks: 60, firstAidKits: 8 },
  centres: [{
    name: "Test Centre", location: "Village A", capacity: 100, occupied: 0,
    latitude: 23.5204, longitude: 87.3119, available: true,
    safeFor: ["Flood"], hazardStatus: "SIMULATED_SAFE"
  }],
  volunteers: [{ name: "Test Team", role: "Supply support", available: true }],
  geocodeLocation: async () => ({ latitude: 23.5204, longitude: 87.3119 })
};

test("intake agent creates a normalized incident", () => {
  const incident = intakeAgent(report);
  assert.match(incident.id, /^RG-/);
  assert.equal(incident.location, "Village A");
  assert.equal(incident.peopleAffected, 40);
});

test("assessment agent marks the sample flood HIGH", () => {
  const assessment = assessmentAgent(intakeAgent(report));
  assert.equal(assessment.priority, "HIGH");
});

test("resource agent reports two missing first-aid kits", async () => {
  const incident = intakeAgent(report);
  const result = await resourceAgent(incident, demoData.inventory);
  assert.equal(result.status, "READY");
  assert.equal(result.shortages[0].shortage, 2);
});

test("resource agent retries a simulated timeout once", async () => {
  const incident = intakeAgent(report);
  const result = await resourceAgent(incident, demoData.inventory, { simulateFailure: true });
  assert.equal(result.status, "READY");
  assert.equal(result.attempts, 2);
});

test("workflow requires human approval and safety review", async () => {
  const result = await runReliefWorkflow(report, demoData);
  assert.equal(result.agents.length, 5);
  assert.equal(result.approvalRequired, true);
  assert.equal(result.approval, "PENDING");
  assert.equal(result.safety.status, "AWAITING_HUMAN_APPROVAL");
  assert.equal(result.safety.safeToPropose, true);
});

test("workflow blocks proposal when inventory cannot be verified", async () => {
  const result = await runReliefWorkflow(report, { ...demoData, inventory: null });
  assert.equal(result.safety.status, "NEEDS_HUMAN_REVIEW");
  assert.equal(result.safety.safeToPropose, false);
});

test("API validation rejects invalid reports and accepts sample report", () => {
  assert.equal(validateIncident(report), null);
  assert.ok(validateIncident({ ...report, peopleAffected: 0 }));
  assert.ok(validateIncident({ ...report, disasterType: "Unknown" }));
  assert.ok(validateIncident({ ...report, supplies: { foodPackets: -1 } }));
});

test("logistics does not propose an assignment when inventory is blocked", () => {
  const result = logisticsAgent(intakeAgent(report), demoData.centres, demoData.volunteers, { status: "NEEDS_HUMAN_REVIEW" });
  assert.equal(result.status, "BLOCKED");
});
