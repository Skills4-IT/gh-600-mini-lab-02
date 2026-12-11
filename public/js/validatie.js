// Validatie van declaraties.
// Pure functies: geen DOM, geen opslag. Daardoor zijn ze los te testen met `npm test`.
//
// Patroon: elke validatiefunctie geeft een object terug
//   { geldig: boolean, fouten: { [veldnaam]: 'foutmelding' } }
// De UI toont de fouten bij het juiste veld.

import {
  CATEGORIEEN,
  MAX_BEDRAG,
  MAX_OMSCHRIJVING,
  MAX_OUDERDOM_DAGEN,
  MAX_BIJLAGE_MB,
  BIJLAGE_EXTENSIES,
} from './config.js';

const DAG_MS = 24 * 60 * 60 * 1000;

/** Valideert een optionele bijlage op extensie en grootte. */
export function valideerBijlage(bestand) {
  const fouten = {};
  if (bestand) {
    const extensie = typeof bestand.name === 'string' && bestand.name.includes('.')
      ? bestand.name.split('.').pop().toLowerCase() : '';
    if (!BIJLAGE_EXTENSIES.includes(extensie)) {
      fouten.bijlage = `Kies een bestand met extensie ${BIJLAGE_EXTENSIES.map((e) => e.toUpperCase()).join(', ').replace(/, ([^,]+)$/, ' of $1')}.`;
    } else if (!Number.isFinite(bestand.size) || bestand.size < 0) {
      fouten.bijlage = 'De bestandsgrootte is ongeldig.';
    } else if (bestand.size > MAX_BIJLAGE_MB * 1024 * 1024) {
      fouten.bijlage = `De bijlage mag maximaal ${MAX_BIJLAGE_MB} MiB zijn.`;
    }
  }
  return { geldig: Object.keys(fouten).length === 0, fouten };
}

/**
 * Controleert de invoer van een declaratie.
 * @param {{omschrijving?: string, bedrag?: number|string, datum?: string, categorie?: string}} invoer
 * @param {Date} [vandaag] Te gebruiken als "vandaag"; handig in tests.
 * @returns {{geldig: boolean, fouten: Record<string, string>}}
 */
export function valideerDeclaratie(invoer, vandaag = new Date()) {
  const fouten = {};

  const omschrijving = (invoer.omschrijving ?? '').trim();
  if (omschrijving === '') {
    fouten.omschrijving = 'Vul een omschrijving in.';
  } else if (omschrijving.length > MAX_OMSCHRIJVING) {
    fouten.omschrijving = `De omschrijving mag maximaal ${MAX_OMSCHRIJVING} tekens zijn.`;
  }

  const bedrag = Number(invoer.bedrag);
  if (invoer.bedrag === '' || invoer.bedrag === undefined || Number.isNaN(bedrag)) {
    fouten.bedrag = 'Vul een geldig bedrag in.';
  } else if (bedrag <= 0) {
    fouten.bedrag = 'Het bedrag moet groter zijn dan € 0.';
  } else if (bedrag > MAX_BEDRAG) {
    fouten.bedrag = `Het bedrag mag maximaal € ${MAX_BEDRAG} zijn.`;
  } else if (Math.round(bedrag * 100) !== bedrag * 100) {
    fouten.bedrag = 'Gebruik maximaal twee decimalen.';
  }

  const datumFout = valideerDatum(invoer.datum, vandaag);
  if (datumFout) fouten.datum = datumFout;

  if (!CATEGORIEEN.includes(invoer.categorie)) {
    fouten.categorie = 'Kies een categorie.';
  }

  return { geldig: Object.keys(fouten).length === 0, fouten };
}

function valideerDatum(waarde, vandaag) {
  if (!waarde || !/^\d{4}-\d{2}-\d{2}$/.test(waarde)) {
    return 'Vul een geldige datum in.';
  }
  // Datum als lokale dag lezen, niet als UTC.
  const [j, m, d] = waarde.split('-').map(Number);
  const datum = new Date(j, m - 1, d);
  if (datum.getFullYear() !== j || datum.getMonth() !== m - 1 || datum.getDate() !== d) {
    return 'Vul een geldige datum in.';
  }

  const begin = new Date(vandaag.getFullYear(), vandaag.getMonth(), vandaag.getDate());
  if (datum > begin) {
    return 'De datum mag niet in de toekomst liggen.';
  }
  // Afronden, zodat zomer- en wintertijd geen uur verschil geven.
  if (Math.round((begin - datum) / DAG_MS) > MAX_OUDERDOM_DAGEN) {
    return `De uitgave mag maximaal ${MAX_OUDERDOM_DAGEN} dagen oud zijn.`;
  }
  return null;
}
