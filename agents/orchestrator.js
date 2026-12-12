const intakeAgent = require("./intakeAgent");
const { geminiIntake } = require("./geminiIntake");
const assessmentAgent = require("./assessmentAgent");
const resourceAgent = require("./resourceAgent");
const logisticsAgent = require("./logisticsAgent");
const safetyAgent = require("./safetyAgent");
async function runReliefWorkflow(report, data) {
  let intakeReport = report, aiUsed = false, clarification = [];
  if (report.rawReport && typeof report.rawReport === "string" && report.rawReport.trim()) {
    const extracted = await geminiIntake(report.rawReport);
    const validDisasterTypes = ["Flood", "Fire", "Earthquake", "Cyclone", "Other"];
    const missingDetails = [];
    if (typeof extracted.location !== "string" || !extracted.location.trim()) missingDetails.push("Incident location");
    if (!validDisasterTypes.includes(extracted.disasterType)) missingDetails.push("Disaster type");
    if (!Number.isInteger(extracted.peopleAffected) || extracted.peopleAffected < 1 || extracted.peopleAffected > 1000000) missingDetails.push("Number of people affected");
    if (missingDetails.length > 0) {
      const additionalDetails = [...new Set([...missingDetails, ...(Array.isArray(extracted.needsClarification) ? extracted.needsClarification : [])])];
      throw new Error("Gemini could not extract all required incident details. Please clarify: " + additionalDetails.join("; "));
    }
    intakeReport = extracted; aiUsed = true;
    clarification = Array.isArray(extracted.needsClarification) ? extracted.needsClarification : [];
  }
  const incident = intakeAgent(intakeReport);
  let mapLocation = null;
  if (typeof data.geocodeLocation === "function") {
    try {
      mapLocation = await data.geocodeLocation(incident.location);
      if (mapLocation && Number.isFinite(Number(mapLocation.latitude)) && Number.isFinite(Number(mapLocation.longitude))) {
        incident.latitude = Number(mapLocation.latitude); incident.longitude = Number(mapLocation.longitude);
        mapLocation = { latitude: Number(mapLocation.latitude), longitude: Number(mapLocation.longitude) };
      } else mapLocation = null;
    } catch (error) { console.error("Incident geocoding failed:", error.message); mapLocation = null; }
  }
  const assessment = assessmentAgent(incident);
  const resources = await resourceAgent(incident, data.inventory, { simulateFailure: data.simulateFailure });
  const logistics = logisticsAgent(incident, data.centres, data.volunteers, resources);
  const safety = safetyAgent(incident, assessment, resources, logistics);
  return {
    incident, mapLocation, aiUsed, clarification,
    agents: [
      { name: "Emergency Intake Agent", status: "COMPLETED", output: aiUsed ? "Gemini AI extracted and structured the multilingual disaster report." : "Structured the submitted incident form." },
      { name: "Disaster Assessment Agent", status: "COMPLETED", output: assessment },
      { name: "Resource Allocation Agent", status: resources.status, output: resources },
      { name: "Logistics Coordination Agent", status: logistics.status, output: logistics },
      { name: "Safety & Reporting Agent", status: safety.status, output: safety }
    ],
    assessment, resources, logistics, safety, approvalRequired: true, approval: "PENDING"
  };
}
module.exports = { runReliefWorkflow };
