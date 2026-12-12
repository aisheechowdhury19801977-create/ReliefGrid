function assessmentAgent(incident) {
  const requested = Object.values(incident.supplies).reduce((a, b) => a + b, 0);
  let priority = "NORMAL";
  if (incident.disasterType.toLowerCase().includes("flood") || incident.disasterType.toLowerCase().includes("fire") || incident.peopleAffected >= 30) priority = "HIGH";
  if (incident.peopleAffected >= 100 || incident.disasterType.toLowerCase().includes("earthquake")) priority = "CRITICAL";
  return {
    priority,
    explanation: priority === "CRITICAL" ? "Large-scale impact or earthquake reported; immediate human review is recommended." :
      priority === "HIGH" ? "Disaster type or affected population indicates elevated urgency." :
      "No high-risk trigger was identified from the supplied demo details.",
    peopleAffected: incident.peopleAffected,
    totalSupplyUnitsRequested: requested,
    caveat: "Priority is a demo rule, not an official emergency severity assessment."
  };
}
module.exports = assessmentAgent;
