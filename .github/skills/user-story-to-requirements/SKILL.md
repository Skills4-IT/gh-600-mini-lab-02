---
name: user-story-to-requirements
description: Vertaalt een Azure DevOps User Story naar technische requirements en testbare acceptatiecriteria. Gebruik dit wanneer een gebruiker vraagt een user story of work item te analyseren, uit te werken of om te zetten naar requirements.
---

# User Story naar requirements

1. Haal het work item op met de Azure DevOps MCP-tools (wit_work_item, action get).
   Gebruik titel, beschrijving en het veld Acceptance Criteria.
2. Lever de uitkomst in deze vaste opbouw:
   - **Samenvatting**: één zin, in gewone taal.
   - **Functionele requirements**: genummerd FR-1, FR-2, ...
   - **Niet-functionele requirements**: NFR-1, ... (beveiliging, prestaties, toegankelijkheid).
   - **Acceptatiecriteria**: in Given / When / Then, één per scenario,
     inclusief de foutscenario's.
   - **Traceerbaarheid**: tabel met elk oorspronkelijk criterium en de FR/NFR die het dekt.
   - **Open vragen**: alles wat de story niet beslist.
3. Verzin geen eisen die niet uit de story volgen. Zet aannames bij Open vragen.
4. Schrijf in het Nederlands, tenzij de story in het Engels is.