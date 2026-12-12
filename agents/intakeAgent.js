function intakeAgent(report) {
  return {
    id: "RG-" + Date.now().toString(36).toUpperCase(),
    location: String(report.location).trim(),
    disasterType: String(report.disasterType).trim(),
    peopleAffected: Number(report.peopleAffected),
    supplies: Object.fromEntries(Object.entries(report.supplies || {}).map(([k, v]) => [k, Math.max(0, Number(v) || 0)])),
    notes: String(report.notes || "").trim(),
    status: "RECEIVED"
  };
}
module.exports = intakeAgent;