# ReliefGrid — Judge Demo Guide

## One-line pitch

ReliefGrid is a human-supervised, five-agent disaster-relief coordination prototype that turns an incident report into an explainable relief proposal, highlights resource gaps, and keeps the final decision with a human reviewer.

## The problem we are exploring

Disaster reports can arrive in unstructured forms, while information about affected people, supplies, relief centres, and volunteers may be scattered. A coordinator needs a clear view of the reported need, available demo resources, shortages, and safety concerns before deciding what to do.

## The solution

ReliefGrid coordinates five focused agents:

1. **Emergency Intake Agent** — structures a submitted incident report. The optional Gemini helper can extract fields from English, Bengali, Hindi, or mixed-language text.
2. **Disaster Assessment Agent** — evaluates the incident and produces a rule-based priority assessment.
3. **Resource Allocation Agent** — compares requested supplies with the available inventory and reports shortages.
4. **Logistics Coordination Agent** — uses the prototype's local centre and volunteer data to suggest possible support.
5. **Safety & Reporting Agent** — checks the combined proposal and determines whether it can proceed to human review.

The orchestrator combines each result into one proposal. A human reviewer must make the demo approval/rejection decision.

## Live demo sequence

**1. Introduce the dashboard.**  
Explain that this is a simulation using local sample data, not a live emergency service.

**2. Submit the sample flood report.**  
Use: Village A; Flood; 40 people affected; 40 food packets; 50 water packs; 10 first-aid kits.

**3. Explain the resource result.**  
The sample inventory has 8 first-aid kits. The request is for 10, so the proposal should expose a shortage of 2 kits. This illustrates why the system reports gaps rather than pretending all needs can be met.

**4. Show the agent hand-offs.**  
Briefly explain what each of the five agents contributes and how the orchestrator assembles their outputs.

**5. Demonstrate retry handling.**  
Enable the simulated inventory-timeout option and run the workflow again. Explain that this is a controlled demo of failure recovery, not a real network outage.

**6. Demonstrate human oversight.**  
Show the safety result and pending review. Approve or reject the proposal. Emphasize that this records a demo decision only; no real resource is dispatched.

**7. Optional AI intake.**  
If `GEMINI_API_KEY` is configured, enter a short Bengali, Hindi, or English report and show the extracted structured fields. If the API is unavailable, use the structured form and continue the demo.

## Questions judges may ask

**Why use multiple agents instead of one AI prompt?**  
The workflow separates responsibilities so the intake, assessment, resource check, logistics suggestion, and safety review can be inspected independently. The orchestrator makes the sequence explicit.

**Does AI decide which people receive help?**  
No. The Gemini helper is used only for extracting report details. Priority and resource matching are handled by application logic, and a human reviewer retains the final demo decision.

**What happens when supplies are insufficient?**  
The resource step reports the gap. It does not invent stock or claim that the request has been fulfilled.

**What happens if a step fails?**  
The prototype includes a simulated inventory timeout and retry path. Other failures are returned as a safe coordination error for the user to review.

**Is this connected to real hospitals, police, volunteers, or government systems?**  
No. The prototype uses local demo data and does not contact emergency services or dispatch real resources.

**Can it be used in a real disaster today?**  
No. It would first need verified live data, secure authentication and authorization, durable storage, reliability and security testing, privacy safeguards, accessibility testing, and formal operational partnerships.

## Honest scope statement

ReliefGrid demonstrates a workflow concept and a working software prototype. It is not a validated emergency-response product. All sample incidents, inventory, centres, and volunteers are demo data; approvals are simulated; no real-world action is taken.
