# ReliefGrid

**Five-agent disaster-relief coordination prototype** built for a short hackathon demo.

ReliefGrid turns a simulated disaster report into a transparent relief proposal. Five distinct JavaScript agents structure the report, assess urgency, match supplies, suggest logistics, and run safety checks. A human reviewer must approve or reject the proposal.

> **Safety:** This is a prototype using fictional data. It does not contact emergency services, locate live incidents, or dispatch real resources. Never use it as an operational emergency-response system.

## Features
- Incident intake form with a prefilled flood scenario.
- Five separate agents coordinated in sequence.
- Rule-based priority assessment with an explanation.
- Inventory matching with explicit shortage reporting.
- Relief-centre and volunteer suggestions from local demo data.
- Simulated inventory timeout with one retry.
- Human approval/rejection gate; no automatic dispatch.
- JSON-file persistence for incident history and review decisions.

## Run locally
1. Install Node.js 18 or newer.
2. Clone this repository and open its folder in VS Code.
3. In the terminal run:
   ```bash
   npm install
   npm start
   ```
4. Open http://localhost:3000

## Two-minute demo
1. Click **Load sample**.
2. Submit the flood report: 40 people, 40 food packets, 50 water packs, 10 first-aid kits.
3. Observe five agent outputs and the shortage of two first-aid kits.
4. Tick **Simulate inventory timeout (tests retry)** and submit again to show retry recovery.
5. Approve or reject the proposal to demonstrate human oversight.

## Architecture
```text
Browser form
    |
Express API (/api/coordinate)
    |
Orchestrator
    |-- Emergency Intake Agent
    |-- Disaster Assessment Agent
    |-- Resource Allocation Agent -- retry once on simulated failure
    |-- Logistics Coordination Agent
    |-- Safety & Reporting Agent
    |
Proposal + human approval endpoint
    |
Local JSON files (data/)
```

## Project structure
- `agents/`: five agents and the orchestrator
- `data/`: fictional inventory, relief centres, volunteers, and incident history
- `public/`: responsive dashboard
- `server.js`: Express API and static server

## Limitations
- Rule-based demo logic; no external AI API required.
- Data is local JSON, not a production database.
- No authentication, live maps, real-time feeds, or real dispatch.
- For production use, add access control, audit trails, validated live data, resilient storage, security review, and qualified human operators.

## Reliability improvements (v1.1)
- Server-side validation for disaster type, location, population, notes, and supply quantities.
- Atomic JSON file replacement and serialized incident/approval writes to reduce file corruption and double-review races.
- Human approval is blocked when safety checks do not clear the proposal.
- Append-only local audit events are written to `data/audit.log` (ignored by Git because it may contain operational details).
- Approval buttons disable while a review request is being saved.
- Automated tests cover intake, priority, stock shortages, retry behavior, safety gating, logistics blocking, and input validation.

Run checks with `npm test`. These improvements are still prototype-level: JSON files are not a multi-server database, and the demo has no user authentication or production-grade access controls.
