# Plan - User Story 6

## Doel

Bonnetjes aan een declaratie kunnen toevoegen en bestanden buiten de afgesproken formaten of limiet afwijzen met een duidelijke foutmelding.

## Uitvoeringsstappen

1. Inspecteer tijdens implementatie de applicatie en bepaal de bestaande plek voor het toevoegen van declaratiebijlagen, bestandsvalidatie en foutmeldingen.
2. Implementeer de upload voor PDF-, JPG- en PNG-bestanden, met een maximale bestandsgrootte van 5 MB.
3. Valideer bestanden volgens de bestaande architectuur. Weiger ongeldige bestanden en toon de gebruiker een duidelijke foutmelding.
4. Voeg gerichte tests toe voor geaccepteerde formaten, de limiet, te grote bestanden en ongeldige bestanden.
5. Voer de relevante tests en bestaande projectchecks uit; beoordeel daarna of de implementatie alle requirements dekt.

## Open punten en beperkingen

- De repository bevat momenteel geen applicatiebroncode of projectmanifesten. De concrete componenten en testcommando's moeten daarom bij de implementatiefase worden vastgesteld.
- De story bepaalt niet of 5 MB decimaal of binair is, hoe geldigheid wordt gecontroleerd, of meerdere bonnetjes toegestaan zijn, en wat de precieze fouttekst is. Leg deze keuzes niet vast zonder nadere context; sluit aan bij bestaande conventies waar mogelijk en rapporteer resterende vragen.
