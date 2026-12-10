# Acceptatietestcases - User Story 6

De maximale grootte is `MAX_BIJLAGE_MB` MiB, zoals ingesteld in `public/js/config.js`.

| ID | Testcase | Verwacht resultaat |
|---|---|---|
| AT-1 | Een bestand met extensie PDF, JPG of PNG en een grootte onder de limiet toevoegen. | Het bestand wordt geaccepteerd. |
| AT-2 | Een bestand met een ondersteunde extensie dat precies de maximale grootte heeft toevoegen. | Het bestand wordt geaccepteerd. |
| AT-3 | Een bestand met een ondersteunde extensie dat groter is dan de limiet toevoegen. | Het bestand wordt geweigerd met een duidelijke foutmelding. |
| AT-4 | Een bestand met een niet-ondersteunde extensie toevoegen. | Het bestand wordt geweigerd met een duidelijke foutmelding. |
| AT-5 | Een declaratie zonder bijlage valideren. | De declaratie wordt niet vanwege een ontbrekende optionele bijlage geweigerd. |
| AT-6 | Een ondersteund bestand van 6 MiB toevoegen. | Het bestand wordt geweigerd met een duidelijke melding dat maximaal 5 MiB is toegestaan. |

De story specificeert geen inhoudsinspectie. De tests controleren de bestandsextensie en -grootte; validatie van de daadwerkelijke bestandsinhoud valt buiten deze acceptatietestcases.
