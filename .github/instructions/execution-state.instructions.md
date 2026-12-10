---
description: Afspraken voor procesvoortgang (state) bij het uitwerken van User Stories
applyTo: "**"
---

# Execution state

Houd de voortgang van elk issue bij in `state/execution.json`.

## Regels
- Bestaat `state/execution.json` niet, maak het dan aan met het schema hieronder.
  Vul `issueId` met het ID van de User Story uit Azure DevOps.
- Lees bij de start van elke sessie eerst `state/execution.json`
  en de bestanden in `artifacts`.
- Werk na elke afgeronde fase de state bij: zet de fase in `completed`,
  haal hem uit `pending`, zet `phase` op de eerste fase in `pending`
  en voeg nieuwe bestanden toe aan `artifacts`.
- Mislukt een fase, verhoog dan `retryCount`. Stop na 3 pogingen en meld het.
- Voeg geen velden toe en verwijder geen velden.
- Sla resultaten van een fase op in `state/`, bijvoorbeeld
  `state/requirements.md` of `state/plan.md`.

## Schema
```json
{
  "issueId": 0,
  "source": "azure-devops",
  "phase": "research",
  "completed": [],
  "pending": ["research", "planning", "implementation", "testing", "review"],
  "artifacts": [],
  "retryCount": 0
}
```