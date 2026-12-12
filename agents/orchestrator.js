const intakeAgent = require("./intakeAgent");
const assessmentAgent = require("./assessmentAgent");
const resourceAgent = require("./resourceAgent");
const logisticsAgent = require("./logisticsAgent");
const safetyAgent = require("./safetyAgent");

async function runReliefWorkflow(report, data) {
  const incident = intakeAgent(report);
  const assessment = assessmentAgent(incident);
  const resources = await resourceAgent(incident, data.inventory, { simulateFailure: data.simulateFailure });
  const logistics = logisticsAgent(incident, data.centres, data.volunteers, resources);
  const safety = safetyAgent(incident, assessment, resources, logistics);
  return {
    incident,
    agents: [
      { name: "Emergency Intake Agent", status: "COMPLETED", output: "Structured the incoming report." },
      { name: "Disaster Assessment Agent", status: "COMPLETED", output: assessment },
      { name: "Resource Allocation Agent", status: resources.status, output: resources },
      { name: "Logistics Coordination Agent", status: logistics.status, output: logistics },
      { name: "Safety & Reporting Agent", status: safety.status, output: safety }
    ],
    assessment, resources, logistics, safety,
    approvalRequired: true,
    approval: "PENDING"
  };
}
module.exports = { runReliefWorkflow };