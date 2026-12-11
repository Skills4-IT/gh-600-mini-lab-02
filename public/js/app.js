// Startpunt: koppelt formulier, validatie, opslag en weergave aan elkaar.

import { CATEGORIEEN, BIJLAGE_EXTENSIES, MAX_BIJLAGE_MB } from './config.js';
import { valideerDeclaratie, valideerBijlage } from './validatie.js';
import { maakDeclaratieOpslag } from './declaraties.js';
import { toonDeclaraties, toonFouten, wisFormulier } from './ui.js';

const formulier = document.querySelector('#declaratie-formulier');
const lijst = document.querySelector('#declaratie-lijst');
const totaal = document.querySelector('#totaal');
const melding = document.querySelector('#melding');

const opslag = maakDeclaratieOpslag(window.localStorage);

function vulCategorieen() {
  const select = formulier.elements.categorie;
  for (const categorie of CATEGORIEEN) {
    select.add(new Option(categorie, categorie));
  }
}

function zetMaxDatum() {
  const nu = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  formulier.elements.datum.max = `${nu.getFullYear()}-${pad(nu.getMonth() + 1)}-${pad(nu.getDate())}`;
}

function vernieuw() {
  toonDeclaraties(lijst, totaal, opslag.alle());
}

function toonMelding(tekst, tijdelijk = true) {
  melding.textContent = tekst;
  melding.hidden = false;
  clearTimeout(toonMelding.timer);
  if (tijdelijk) toonMelding.timer = setTimeout(() => { melding.hidden = true; }, 3000);
}

function leesBijlage(bestand) {
  return new Promise((resolve, reject) => {
    const lezer = new FileReader();
    lezer.onload = () => resolve({
      naam: bestand.name,
      // Forceer downloaden in plaats van mogelijk actieve inhoud te openen.
      data: `data:application/octet-stream;base64,${lezer.result.split(',')[1]}`,
    });
    lezer.onerror = lezer.onabort = () => reject(new Error('De bijlage kon niet worden gelezen.'));
    lezer.readAsDataURL(bestand);
  });
}

let bezig = false;
formulier.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (bezig) return;
  const invoer = Object.fromEntries(new FormData(formulier));
  const bestand = formulier.elements.bijlage.files[0] ?? null;
  const declaratieValidatie = valideerDeclaratie(invoer);
  const bijlageValidatie = valideerBijlage(bestand);
  const fouten = { ...declaratieValidatie.fouten, ...bijlageValidatie.fouten };

  toonFouten(formulier, fouten);
  if (!declaratieValidatie.geldig || !bijlageValidatie.geldig) return;

  bezig = true;
  const controls = [...formulier.querySelectorAll('input, select, button')];
  const vorigeStatus = controls.map((control) => control.disabled);
  controls.forEach((control) => { control.disabled = true; });
  try {
    if (bestand) {
      try {
        invoer.bijlage = await leesBijlage(bestand);
      } catch {
        toonMelding('De bijlage kon niet worden gelezen. Probeer het opnieuw.', false);
        return;
      }
    } else {
      delete invoer.bijlage;
    }
    try {
      opslag.voegToe(invoer);
    } catch {
      toonMelding('De declaratie kon niet worden opgeslagen. Controleer of er voldoende opslagruimte beschikbaar is.', false);
      return;
    }
    wisFormulier(formulier);
    vernieuw();
    toonMelding('Declaratie opgeslagen als concept.');
  } finally {
    controls.forEach((control, index) => { control.disabled = vorigeStatus[index]; });
    bezig = false;
  }
});

lijst.addEventListener('click', (event) => {
  const knop = event.target.closest('button[data-actie]');
  if (!knop) return;
  const id = knop.closest('[data-id]').dataset.id;

  try {
    if (knop.dataset.actie === 'dien-in') {
      opslag.dienIn(id);
      toonMelding('Declaratie ingediend.');
    } else if (knop.dataset.actie === 'verwijder') {
      opslag.verwijder(id);
      toonMelding('Concept verwijderd.');
    }
    vernieuw();
  } catch {
    toonMelding('De wijziging kon niet worden opgeslagen. Controleer de beschikbare opslagruimte.', false);
  }
});

formulier.elements.bijlage.accept = BIJLAGE_EXTENSIES.map((extensie) => `.${extensie}`).join(',');
document.querySelector('#hulp-bijlage').textContent =
  `${BIJLAGE_EXTENSIES.map((extensie) => extensie.toUpperCase()).join(', ')}; maximaal ${MAX_BIJLAGE_MB} MiB. Beschikbare browseropslag kan beperkter zijn.`;
vulCategorieen();
zetMaxDatum();
vernieuw();
