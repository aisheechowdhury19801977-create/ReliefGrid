# ReliefGrid
### A human-supervised, multi-agent disaster-relief coordination prototype

ReliefGrid demonstrates how a disaster report can be converted into a structured, explainable relief proposal. Instead of treating emergency coordination as one large AI task, the prototype separates the workflow into five focused agents. Their outputs are brought together by an orchestrator, checked for safety, and presented for a human review decision.

> **Important safety boundary:** ReliefGrid is a hackathon prototype that uses demo data. It does not contact emergency services, dispatch volunteers, reserve supplies, or authorize real-world relief operations. All approvals are demo decisions only.

## The problem

During a disaster, information about affected people, required supplies, available stock, and nearby support can be fragmented. ReliefGrid explores a way to organize those details into one reviewable proposal so a coordinator can understand the reasoning before making a decision.

## What the prototype demonstrates

- **Five-agent workflow:** intake, disaster assessment, resource allocation, logistics coordination, and safety/reporting.
- **Multilingual AI intake:** an optional Gemini-powered helper can extract structured details from English, Bengali, Hindi, and mixed-language reports.
- **Structured assessment:** the assessment agent assigns a rule-based priority and explains its result.
- **Resource matching:** requested food, water, and first-aid supplies are compared with the available demo inventory; shortages are made visible.
- **Logistics suggestions:** the workflow uses the local demo relief-centre and volunteer data to suggest possible support.
- **Failure handling:** a simulated inventory timeout can demonstrate a retry path.
- **Human oversight:** every proposal remains pending until a reviewer approves or rejects it. Safety checks can block approval.
- **Incident history and audit events:** demo decisions are recorded in local JSON files and a local audit log.

## How it works

```text
Disaster report / incident form
             |
             v
      Emergency Intake Agent
             |
             v
    Disaster Assessment Agent
             |
             v
    Resource Allocation Agent
             |
             v
   Logistics Coordination Agent
             |
             v
     Safety & Reporting Agent
             |
             v
   Explainable relief proposal
             |
             v
    Human review: approve/reject
```

The Express server exposes the coordination, approval, incident-history, demo-data, and health endpoints. The orchestrator runs the agents in sequence and returns their individual outputs as well as the combined proposal.

## Technology

- **Backend:** Node.js, Express
- **AI-assisted extraction:** Google Gemini through `@google/genai`
- **Frontend:** HTML, CSS, JavaScript
- **Demo data and persistence:** local JSON files
- **Testing:** Node.js built-in test runner

## Run locally

**Requirements:** Node.js 18 or newer and npm.

1. Clone the repository:
   ```bash
   git clone https://github.com/aisheechowdhury19801977-create/ReliefGrid.git
   cd ReliefGrid
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a local `.env` file (do not commit it):
   ```env
   GEMINI_API_KEY=your_gemini_api_key
   PORT=3000
   ```
   The Gemini key is needed only for AI-assisted raw-report extraction. Keep it private.
4. Start the application:
   ```bash
   npm start
   ```
5. Open [http://localhost:3000](http://localhost:3000).

Run the automated tests with:
```bash
npm test
```

## Suggested judge demonstration (2–3 minutes)

1. Open the dashboard and load the sample incident.
2. Submit the sample flood scenario for Durgapur, West Bengal: 40 people affected, 40 food packets, 50 water packs, and 10 first-aid kits.
3. Walk through the five agent outputs. Point out that the demo inventory contains only 8 first-aid kits, so the proposal should expose the shortage rather than silently claim the request is fulfilled.
4. Run the simulated inventory-timeout option to demonstrate retry handling.
5. Show the safety result and the pending human-review step. Approve or reject the demo proposal and explain that this records a review decision only; it does not dispatch anything.
6. If the Gemini key is configured, demonstrate a short report in Bengali, Hindi, or English and show the extracted fields. If the key is unavailable, use the structured incident form instead.

## Repository structure

- `agents/` — the five agents, orchestrator, and Gemini intake helper
- `data/` — demo inventory, relief centres, volunteers, and incident history
- `public/` — browser dashboard assets
- `tests/` — automated agent and workflow tests
- `server.js` — Express application and API routes

## Current limitations and next steps

This is a prototype, not a deployable emergency-response system. It uses fictional/local demo data and JSON-file persistence. It has no user authentication, production database, verified live resource feeds, guaranteed geospatial accuracy, or real dispatch integration. JSON files are not suitable for multi-instance production hosting or concurrent operational workloads. Hospital integration is also not implemented at this stage: ReliefGrid does not connect to real hospitals, verify live bed or medical-staff availability, send hospital alerts or referrals, or place calls. Any hospital-related workflow should be treated as future scope, not an active feature.

A production-oriented next phase would require verified data partnerships, secure role-based access, a durable database, resilient infrastructure, privacy and security reviews, accessibility and multilingual testing, operational monitoring, and formal oversight by qualified emergency-response organizations.

## For judges

**Core contribution:** a transparent multi-agent workflow with explicit resource-shortage reporting and a human approval gate.

**What to evaluate:** separation of agent responsibilities, explainability of the proposal, graceful handling of a simulated failure, validation and safety checks, and the clear boundary between an AI-assisted prototype and real emergency operations.

---
Built as a hackathon prototype. Feedback and suggestions are welcome.

## 🎥 Project Demonstration Video

Watch our ReliefGrid prototype in action!

[![Watch ReliefGrid Demo](https://img.youtube.com/vi/pGkYk6aj8cA/maxresdefault.jpg)](https://www.youtube.com/watch?v=pGkYk6aj8cA)

▶️ [Watch the Full Demo on YouTube](https://youtu.be/pGkYk6aj8cA)

The demonstration showcases our five-agent AI workflow, multilingual incident reporting, resource allocation, interactive mapping, logistics coordination, and human-supervised approval.

**Team:** 4HACKS  
**Hackathon:** Code Relay 5.0

*ReliefGrid is a simulation-based prototype and does not dispatch real emergency resources.*
