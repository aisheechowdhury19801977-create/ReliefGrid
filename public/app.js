const $ = (id) => document.getElementById(id);
let currentIncidentId = null;
const agentNames = ["Emergency Intake Agent","Disaster Assessment Agent","Resource Allocation Agent","Logistics Coordination Agent","Safety & Reporting Agent"];
$("sampleBtn").addEventListener("click", () => {
  const f = $("incidentForm");
  f.elements.location.value = "Durgapur, West Bengal";
  f.elements.disasterType.value = "Flood";
  f.elements.peopleAffected.value = 40;
  f.elements.foodPackets.value = 40;
  f.elements.waterPacks.value = 50;
  f.elements.firstAidKits.value = 10;
  f.elements.notes.value = "Heavy rainfall; local roads partially waterlogged.";
});
function renderAgents(agents) {
  $("agentList").innerHTML = agents.map((a,i) => {
    const status = a.status === "COMPLETED" || a.status === "READY" || a.status === "PROPOSED" || a.status === "AWAITING_HUMAN_APPROVAL" ? "DONE" : a.status;
    const cls = status === "DONE" ? "done" : status.includes("REVIEW") || status === "BLOCKED" ? "warn" : "";
    return `<div class="agent ${cls}"><b>0${i+1}</b><div><strong>${a.name}</strong><small>${a.output && typeof a.output === "object" ? (a.output.explanation || a.output.summary || a.output.assignment || a.output.error || a.output.status || "Agent completed its task.") : a.output}</small></div><span>${status}</span></div>`;
  }).join("");
}
function renderResult(data) {
  currentIncidentId = data.incident.id;
  $("results").classList.remove("hidden");
  $("priorityBadge").textContent = data.assessment.priority + " PRIORITY";
  $("summary").textContent = data.safety.summary;
  const rows = data.resources.items || [];
  $("supplyTable").innerHTML = '<div class="supply-row head"><span>ITEM</span><span>NEED</span><span>STOCK</span><span>GAP</span></div>' + (rows.length ? rows.map(x => `<div class="supply-row"><span>${x.item.replace(/([A-Z])/g," $1")}</span><b>${x.needed}</b><span>${x.available}</span><b class="${x.shortage ? "shortage":"ok"}">${x.shortage}</b></div>`).join("") : '<p>Stock not verified. Manual review required.</p>');
  const l = data.logistics;
  $("logistics").innerHTML = `<div class="logistics-card"><b>Relief centre:</b> ${l.reliefCentre ? l.reliefCentre.name + " · " + l.reliefCentre.location : "Not assigned"}<br><b>Volunteer:</b> ${l.volunteer ? l.volunteer.name : "Not assigned"}<br><b>Proposal:</b> ${l.assignment || l.reason}</div>`;
  $("flags").innerHTML = (data.safety.flags || []).map(x => "⚠ " + x).join("<br>");
  $("disclaimer").textContent = data.safety.disclaimer + (data.resources.attempts > 1 ? " Inventory retry succeeded on attempt 2." : "");
  $("approvalBox").style.display = data.safety.status === "NEEDS_HUMAN_REVIEW" ? "none" : "flex";
  $("approvalBox").querySelector("strong").textContent = "Human review required";
  $("approvalBox").querySelector("p").textContent = "Approve or reject this simulated proposal. Approval does not trigger a real dispatch.";
}
$("incidentForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const f = event.currentTarget;
  const data = {
    location: f.elements.location.value,
    disasterType: f.elements.disasterType.value,
    peopleAffected: Number(f.elements.peopleAffected.value),
    supplies: { foodPackets:Number(f.elements.foodPackets.value), waterPacks:Number(f.elements.waterPacks.value), firstAidKits:Number(f.elements.firstAidKits.value) },
    notes:f.elements.notes.value,
    simulateFailure:$("simulateFailure").checked
  };
  $("submitBtn").disabled = true; $("formMessage").textContent = "Five agents are coordinating...";
  $("results").classList.add("hidden");
  try {
    const response = await fetch("/api/coordinate",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Request failed");
    renderAgents(result.agents); renderResult(result);
    $("formMessage").textContent = "Coordination complete. Review the proposal below.";
    $("results").scrollIntoView({behavior:"smooth",block:"start"});
  } catch(error) { $("formMessage").textContent = error.message; }
  finally { $("submitBtn").disabled = false; }
});
async function review(decision) {
  if (!currentIncidentId) return;
  const buttons = [$("approveBtn"), $("rejectBtn")];
  buttons.forEach(button => button.disabled = true);
  try {
    const response = await fetch("/api/approval",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:currentIncidentId,decision})});
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Could not save review.");
    $("approvalBox").innerHTML = `<strong>${result.approval === "APPROVED" ? "✓ Proposal approved by human reviewer" : "Proposal rejected"}</strong><p>${result.message}</p>`;
    $("priorityBadge").textContent = result.approval;
  } catch(error) {
    $("formMessage").textContent = error.message;
    buttons.forEach(button => button.disabled = false);
  }
}
$("approveBtn").addEventListener("click",()=>review("APPROVED"));
$("rejectBtn").addEventListener("click",()=>review("REJECTED"));
