const { randomUUID } = require("crypto");

function intakeAgent(report) {
  if (!report || typeof report !== "object") throw new Error("Invalid incident report.");
  const location = String(report.location || "").trim();
  const disasterType = String(report.disasterType || "").trim();
  const peopleAffected = Number(report.peopleAffected);
  const validDisasterTypes = ["Flood", "Fire", "Earthquake", "Cyclone", "Other"];
  if (!location) throw new Error("Incident location is required.");
  if (!validDisasterTypes.includes(disasterType)) throw new Error("Please provide a valid disaster type.");
  if (!Number.isInteger(peopleAffected) || peopleAffected < 1 || peopleAffected > 1000000) throw new Error("Please provide a valid number of affected people.");
  const rawSupplies = report.supplies || {};
  function safeQuantity(value) {
    const quantity = Number(value);
    return Number.isFinite(quantity) && quantity >= 0 ? Math.floor(quantity) : 0;
  }
  return {
    id: "RG-" + randomUUID().slice(0, 8).toUpperCase(),
    location, disasterType, peopleAffected,
    supplies: {
      foodPackets: safeQuantity(rawSupplies.foodPackets),
      waterPacks: safeQuantity(rawSupplies.waterPacks),
      firstAidKits: safeQuantity(rawSupplies.firstAidKits)
    },
    notes: String(report.notes || "").trim().slice(0, 1000),
    status: "RECEIVED"
  };
}
module.exports = intakeAgent;
