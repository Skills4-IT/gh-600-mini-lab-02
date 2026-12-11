import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { OPSLAG_SLEUTEL, MAX_BIJLAGE_MB } from '../public/js/config.js';

class Element {
  constructor(tag = 'div') {
    this.tagName = tag.toUpperCase();
    this.children = [];
    this.dataset = {};
    this.attributes = {};
    this.listeners = {};
    this.classList = { toggle() {} };
    this.hidden = false;
  }
  append(...items) { this.children.push(...items); }
  replaceChildren(...items) { this.children = items; }
  setAttribute(naam, waarde) { this.attributes[naam] = waarde; }
  focus() { this.focused = true; }
  closest(selector) { return selector === 'section' ? this.section : null; }
  addEventListener(naam, fn) { this.listeners[naam] = fn; }
  add(item) { this.append(item); }
  async fire(naam, event = {}) {
    return this.listeners[naam]?.({ preventDefault() {}, target: this, ...event });
  }
}

function maakOmgeving({ quota = false, leesFout = false, wachtMetLezen = false } = {}) {
  const data = new Map();
  const localStorage = {
    getItem: (key) => data.get(key) ?? null,
    setItem(key, value) {
      if (quota) throw new DOMException('Vol', 'QuotaExceededError');
      data.set(key, value);
    },
  };
  const formulier = new Element('form');
  const lijst = new Element('ul');
  lijst.section = new Element('section');
  const totaal = new Element();
  const melding = new Element();
  const hulp = new Element();
  const namen = ['omschrijving', 'bedrag', 'datum', 'categorie', 'bijlage'];
  const velden = Object.fromEntries(namen.map((naam) => [naam, new Element('input')]));
  Object.assign(velden.omschrijving, { value: 'Treinkaartje' });
  Object.assign(velden.bedrag, { value: '12.50' });
  const vandaag = new Date();
  velden.datum.value = `${vandaag.getFullYear()}-${String(vandaag.getMonth() + 1).padStart(2, '0')}-${String(vandaag.getDate()).padStart(2, '0')}`;
  velden.categorie.value = 'Reiskosten';
  velden.bijlage.files = [];
  formulier.elements = velden;
  const veldContainers = namen.map((naam) => Object.assign(new Element(), { dataset: { veld: naam } }));
  const fouten = Object.fromEntries(namen.map((naam) => [naam, new Element('p')]));
  const knoppen = [new Element('button'), new Element('button')];
  formulier.querySelectorAll = (selector) => selector === '[data-veld]' ? veldContainers : [...Object.values(velden), ...knoppen];
  formulier.querySelector = (selector) => fouten[selector.replace('#fout-', '')];
  formulier.reset = () => { for (const veld of Object.values(velden)) veld.value = ''; velden.bijlage.files = []; };

  globalThis.window = { localStorage };
  globalThis.document = {
    querySelector: (selector) => ({ '#declaratie-formulier': formulier, '#declaratie-lijst': lijst, '#totaal': totaal, '#melding': melding, '#hulp-bijlage': hulp })[selector],
    createElement: (tag) => new Element(tag),
  };
  globalThis.Option = class extends Element {
    constructor(tekst, waarde) { super('option'); this.textContent = tekst; this.value = waarde; }
  };
  globalThis.FormData = class {
    constructor(form) {
      return Object.entries(form.elements).map(([naam, veld]) => [naam, naam === 'bijlage' ? veld.files[0] : veld.value]);
    }
  };
  let voltooiLezen;
  globalThis.FileReader = class {
    readAsDataURL(file) {
      const voltooi = () => {
        if (leesFout) { this.onerror(); return; }
        this.result = `data:${file.type || 'application/octet-stream'};base64,${Buffer.from(file.inhoud ?? '').toString('base64')}`;
        this.onload();
      };
      if (wachtMetLezen) voltooiLezen = voltooi;
      else queueMicrotask(voltooi);
    }
  };
  return { formulier, lijst, melding, velden, fouten, data, localStorage, voltooiLezen: () => voltooiLezen() };
}

let generatie = 0;
async function start(opties) {
  const omgeving = maakOmgeving(opties);
  await import(`../public/js/app.js?test=${generatie++}`);
  return omgeving;
}

function bestand(name = 'bon.pdf', size = 5, inhoud = 'inhoud') {
  return { name, size, inhoud, type: 'application/pdf' };
}

test('formulier biedt een toegankelijk, optioneel bestandsveld met toegestane extensies', async () => {
  const html = await readFile(new URL('../public/index.html', import.meta.url), 'utf8');
  assert.match(html, /<label for="bijlage">/);
  assert.match(html, /name="bijlage"[^>]*type="file"/i);
  assert.match(html, /id="fout-bijlage"[^>]*aria-live="polite"/);
  const o = await start();
  assert.equal(o.velden.bijlage.accept, '.pdf,.jpg,.png');
});

test('geldige bijlage wordt echt opgeslagen, na herladen getoond en blijft beschikbaar na indienen', async () => {
  const o = await start();
  o.velden.bijlage.files = [bestand()];
  await o.formulier.fire('submit');
  const opgeslagen = JSON.parse(o.data.get(OPSLAG_SLEUTEL));
  assert.equal(opgeslagen.length, 1);
  assert.equal(opgeslagen[0].bijlage.naam, 'bon.pdf');
  assert.equal(opgeslagen[0].bijlage.data, 'data:application/octet-stream;base64,aW5ob3Vk');
  const { maakDeclaratieOpslag } = await import('../public/js/declaraties.js');
  const herladen = maakDeclaratieOpslag(o.localStorage);
  herladen.dienIn(opgeslagen[0].id);
  const { toonDeclaraties } = await import('../public/js/ui.js');
  toonDeclaraties(o.lijst, new Element(), herladen.alle());
  const link = o.lijst.children[0].children[0].children.find((el) => el.tagName === 'A');
  assert.equal(link.textContent, 'bon.pdf');
  assert.equal(link.href, opgeslagen[0].bijlage.data);
  assert.equal(link.download, 'bon.pdf');
});

test('ongeldige extensie en te groot bestand weigeren opslag met toegankelijke fout', async () => {
  for (const file of [bestand('bon.gif'), bestand('bon.pdf', MAX_BIJLAGE_MB * 1024 * 1024 + 1)]) {
    const o = await start();
    o.velden.bijlage.files = [file];
    await o.formulier.fire('submit');
    assert.equal(o.data.has(OPSLAG_SLEUTEL), false);
    assert.ok(o.fouten.bijlage.textContent);
    assert.equal(o.velden.bijlage.attributes['aria-invalid'], 'true');
  }
});

test('zonder bijlage blijft opslag werken', async () => {
  const o = await start();
  await o.formulier.fire('submit');
  assert.equal(JSON.parse(o.data.get(OPSLAG_SLEUTEL)).length, 1);
});

test('leesfout en volle opslag geven een fout zonder formulier of bestaande data te wissen', async () => {
  for (const opties of [{ leesFout: true }, { quota: true }]) {
    const o = await start(opties);
    o.velden.bijlage.files = [bestand()];
    o.data.set(OPSLAG_SLEUTEL, '[]');
    await o.formulier.fire('submit');
    assert.equal(o.data.get(OPSLAG_SLEUTEL), '[]');
    assert.equal(o.velden.omschrijving.value, 'Treinkaartje');
    assert.match(o.melding.textContent, /niet.*(gelezen|opgeslagen)/i);
    assert.equal(o.melding.hidden, false);
  }
});

test('tijdens asynchroon lezen kan niet tweemaal opgeslagen worden', async () => {
  const o = await start({ wachtMetLezen: true });
  o.velden.bijlage.files = [bestand()];
  const eerste = o.formulier.fire('submit');
  assert.equal(o.velden.bijlage.disabled, true);
  await o.formulier.fire('submit');
  o.voltooiLezen();
  await eerste;
  assert.equal(JSON.parse(o.data.get(OPSLAG_SLEUTEL)).length, 1);
  assert.equal(o.velden.bijlage.disabled, undefined);
});

test('beschadigde bestaande opslag wordt niet overschreven', async () => {
  const o = await start();
  o.data.set(OPSLAG_SLEUTEL, '{beschadigd');
  await o.formulier.fire('submit');
  assert.equal(o.data.get(OPSLAG_SLEUTEL), '{beschadigd');
  assert.match(o.melding.textContent, /niet.*opgeslagen/i);
});
