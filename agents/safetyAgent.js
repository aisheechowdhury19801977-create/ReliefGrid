function safetyAgent(incident, assessment, resources, logistics) {
  const flags = [];
  if (resources.status !== "READY") flags.push("Inventory verification failed; do not allocate supplies.");
  if (resources.shortages?.length) flags.push("One or more requested supply categories have shortages.");
  if (!logistics.reliefCentre) flags.push("No suitable relief centre was found.");
  if (!logistics.volunteer) flags.push("No available demo volunteer was found.");
  if (incident.peopleAffected <= 0) flags.push("Affected population must be positive.");
  return {
    status: resources.status !== "READY" || !logistics.reliefCentre ? "NEEDS_HUMAN_REVIEW" : "AWAITING_HUMAN_APPROVAL",
    flags,
    safeToPropose: resources.status === "READY" && Boolean(logistics.reliefCentre),
    summary: `${assessment.priority} priority ${incident.disasterType.toLowerCase()} report for ${incident.peopleAffected} people at ${incident.location}. ${resources.shortages?.length || 0} supply categories have shortages.`,
    disclaimer: "ReliefGrid is a prototype using simulated data. It does not contact emergency services or authorize real-world dispatch."
  };
}
module.exports = safetyAgent;
