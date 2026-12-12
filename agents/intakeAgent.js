const { randomUUID } = require("crypto");

function intakeAgent(report) {
  return {
    id: "RG-" + randomUUID().slice(0, 8).toUpperCase(),
    location: String(report.location).trim(),
    disasterType: String(report.disasterType).trim(),
    peopleAffected: Number(report.peopleAffected),
    supplies: Object.fromEntries(Object.entries(report.supplies || {}).map(([key, value]) => [key, Number(value)])),
    notes: String(report.notes || "").trim().slice(0, 1000),
    status: "RECEIVED"
  };
}
module.exports = intakeAgent;