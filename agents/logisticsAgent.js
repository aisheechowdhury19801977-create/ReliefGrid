const MAX_CENTRE_DISTANCE_KM = 50;
function calculateDistance(lat1, lon1, lat2, lon2) {
  const toRadians = degrees => degrees * Math.PI / 180;
  const earthRadiusKm = 6371;
  const dLat = toRadians(lat2 - lat1), dLon = toRadians(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLon / 2) ** 2;
  return earthRadiusKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
function validCoordinates(latitude, longitude) {
  const lat = Number(latitude), lon = Number(longitude);
  return Number.isFinite(lat) && Number.isFinite(lon) && lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180;
}
function logisticsAgent(incident, centres, volunteers, resources) {
  if (resources.status !== "READY") return { status: "BLOCKED", reason: "Inventory could not be verified; logistics proposal withheld.", reliefCentre: null, nearbyCentres: [], centreEvaluation: [] };
  const incidentLat = Number(incident.latitude), incidentLon = Number(incident.longitude);
  const hasCoordinates = validCoordinates(incident.latitude, incident.longitude);
  const peopleAffected = Number(incident.peopleAffected);
  const centreEvaluation = centres.map(centre => {
    const capacity = Number(centre.capacity), occupied = Number(centre.occupied || 0), availableSpaces = capacity - occupied;
    const centreLat = Number(centre.latitude), centreLon = Number(centre.longitude);
    const centreHasCoordinates = validCoordinates(centre.latitude, centre.longitude);
    const suitableForDisaster = !Array.isArray(centre.safeFor) || centre.safeFor.includes(incident.disasterType);
    const reasons = [];
    if (centre.available === false) reasons.push("Centre is unavailable");
    if (!Number.isFinite(capacity) || capacity < 0) reasons.push("Invalid centre capacity");
    if (!Number.isFinite(occupied) || occupied < 0) reasons.push("Invalid occupied-space count");
    if (!Number.isFinite(peopleAffected) || peopleAffected <= 0) reasons.push("Invalid number of affected people");
    else if (availableSpaces < peopleAffected) reasons.push("Insufficient available spaces");
    if (!suitableForDisaster) reasons.push("Centre is not listed as suitable for this disaster");
    if (centre.hazardStatus === "UNSAFE") reasons.push("Centre is marked unsafe");
    if (!centreHasCoordinates) reasons.push("Centre coordinates are missing or invalid");
    if (!hasCoordinates) reasons.push("Incident coordinates are missing; distance cannot be verified");
    const distanceKm = hasCoordinates && centreHasCoordinates ? calculateDistance(incidentLat, incidentLon, centreLat, centreLon) : null;
    if (distanceKm !== null && distanceKm > MAX_CENTRE_DISTANCE_KM) reasons.push(`Centre is too far from the incident (maximum allowed: ${MAX_CENTRE_DISTANCE_KM} km)`);
    return { id: centre.id || null, name: centre.name, location: centre.location, latitude: centreHasCoordinates ? centreLat : null, longitude: centreHasCoordinates ? centreLon : null, capacity, occupied, availableSpaces, distanceKm: distanceKm === null ? null : Number(distanceKm.toFixed(2)), maximumDistanceKm: MAX_CENTRE_DISTANCE_KM, eligible: reasons.length === 0, reasons, verificationStatus: centre.verificationStatus || "UNVERIFIED", hazardStatus: centre.hazardStatus || "UNKNOWN" };
  });
  const eligibleCentres = centreEvaluation.filter(c => c.eligible).sort((a,b) => a.distanceKm-b.distanceKm);
  const rejectedCentres = centreEvaluation.filter(c => !c.eligible).sort((a,b) => { if (a.distanceKm === null) return 1; if (b.distanceKm === null) return -1; return a.distanceKm-b.distanceKm; });
  const recommendedCentre = eligibleCentres[0] || null;
  const volunteer = volunteers.find(v => v.available === true) || null;
  return {
    status: recommendedCentre ? "PROPOSED" : "NEEDS_HUMAN_REVIEW",
    reliefCentre: recommendedCentre,
    nearbyCentres: eligibleCentres.slice(0,3),
    centreEvaluation: [...eligibleCentres,...rejectedCentres],
    volunteer: volunteer ? { name: volunteer.name, role: volunteer.role } : null,
    assignment: recommendedCentre ? `Nearest eligible demonstration centre suggested: ${recommendedCentre.name}.` : "No suitable nearby relief centre found within the configured distance limit. Manual review required.",
    note: `Centres beyond ${MAX_CENTRE_DISTANCE_KM} km are excluded from recommendations. Distance is calculated in a straight line, not by road. This is a demonstration proposal only. Centre capacity, safety, coordinates and verification must be confirmed before real-world use.`
  };
}
module.exports = logisticsAgent;
