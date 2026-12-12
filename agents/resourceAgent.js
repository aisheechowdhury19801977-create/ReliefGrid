async function resourceAgent(incident, inventory, options = {}) {
  let attempts = 0;
  while (attempts < 2) {
    attempts++;
    try {
      if (options.simulateFailure && attempts === 1) throw new Error("Simulated inventory read timeout");
      if (!inventory || typeof inventory !== "object" || Array.isArray(inventory)) throw new Error("Inventory unavailable");
      const items = Object.entries(incident.supplies).map(([item, needed]) => {
        const rawAvailable = inventory[item];
        if (!Number.isFinite(rawAvailable) || rawAvailable < 0) throw new Error(`Inventory value for ${item} is invalid`);
        const available = rawAvailable;
        return { item, needed, available, allocated: Math.min(needed, available), shortage: Math.max(0, needed - available) };
      });
      return { status: "READY", attempts, items, shortages: items.filter(x => x.shortage > 0), inventoryNote: "Stock figures are fictional demo data." };
    } catch (error) {
      if (attempts >= 2) return { status: "NEEDS_HUMAN_REVIEW", attempts, items: [], shortages: [], error: error.message, inventoryNote: "No stock was assumed or allocated." };
    }
  }
}
module.exports = resourceAgent;
