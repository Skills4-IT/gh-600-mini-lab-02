# Requirements - User Story 6

**Work item:** 6  
**Titel:** [RM] Bijlagen toevoegen aan declaratie  
**Bron:** Azure DevOps, revisie 3

## Samenvatting
Een medewerker van Achmea kan een bonnetje aan een declaratie toevoegen, zodat de declaratie gecontroleerd kan worden.

## Functionele requirements

- **FR-1:** Een medewerker kan een bonnetje toevoegen aan een declaratie.
- **FR-2:** Het systeem ondersteunt bonbestanden in PDF-, JPG- en PNG-formaat.
- **FR-3:** Het systeem accepteert bestanden met een grootte van maximaal 5 MB.
- **FR-4:** Het systeem weigert ongeldige bestanden.
- **FR-5:** Wanneer een bestand wordt geweigerd, ontvangt de gebruiker een duidelijke foutmelding.

## Niet-functionele requirements

De User Story specificeert geen niet-functionele eisen voor beveiliging, prestaties of toegankelijkheid. Er zijn daarom geen aanvullende NFR's afgeleid.

## Acceptatiecriteria

### Scenario 1: Ondersteund bestand toevoegen

**Given** de medewerker een bonnetje aan een declaratie wil toevoegen  
**When** de medewerker een geldig PDF-, JPG- of PNG-bestand selecteert dat niet groter is dan 5 MB  
**Then** accepteert het systeem het bestand voor de declaratie.

### Scenario 2: Bestand groter dan de limiet

**Given** de medewerker een bonnetje aan een declaratie wil toevoegen  
**When** de medewerker een bestand groter dan 5 MB selecteert  
**Then** weigert het systeem het bestand en ontvangt de gebruiker een duidelijke foutmelding.

### Scenario 3: Ongeldig bestand

**Given** de medewerker een bonnetje aan een declaratie wil toevoegen  
**When** de medewerker een ongeldig bestand selecteert  
**Then** weigert het systeem het bestand en ontvangt de gebruiker een duidelijke foutmelding.

## Traceerbaarheid

| Oorspronkelijk criterium uit Azure DevOps | Requirements / acceptatiecriteria |
|---|---|
| PDF, JPG en PNG worden ondersteund. | FR-2; acceptatiecriterium 1 |
| Maximale bestandsgrootte is 5 MB. | FR-3; acceptatiecriteria 1 en 2 |
| Ongeldige bestanden worden geweigerd. | FR-4; acceptatiecriterium 3 |
| De gebruiker ontvangt een duidelijke foutmelding. | FR-5; acceptatiecriteria 2 en 3 |

## Open vragen

- Betekent 5 MB precies 5.000.000 bytes of 5 MiB?
- Hoe bepaalt het systeem of een bestand ongeldig is: op extensie, inhoud of beide?
- Moet de medewerker één of meerdere bonnetjes per declaratie kunnen toevoegen?
- Wat moet de foutmelding precies vermelden?

