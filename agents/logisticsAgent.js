function logisticsAgent(incident, centres, volunteers, resources) {
  if (resources.status !== "READY") return { status: "BLOCKED", reason: "Inventory could not be verified; logistics proposal withheld." };
  const centre = centres.find(c => c.capacity >= incident.peopleAffected) || centres.slice().sort((a,b) => b.capacity-a.capacity)[0];
  const volunteer = volunteers.find(v => v.available) || null;
  return {
    status: "PROPOSED",
    reliefCentre: centre ? { name: centre.name, location: centre.location, capacity: centre.capacity } : null,
    volunteer: volunteer ? { name: volunteer.name, role: volunteer.role } : null,
    assignment: centre ? `Deliver verified available supplies to ${centre.name} for review.` : "No suitable centre found; manual planning required.",
    note: "Suggested assignment only. No real dispatch or contact is made."
  };
}
module.exports = logisticsAgent;