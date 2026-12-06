import { expect, test } from 'vitest';
import { DIALOGUES, LORE_IDS } from '../content/dialogues';
import en from '../content/locales/en.json';
import hi from '../content/locales/hi.json';
import gu from '../content/locales/gu.json';

const tables: Record<string, Record<string, string>> = { en, hi, gu };

test('en/hi/gu have identical keys and no empty values', () => {
  const keys = Object.keys(en).sort();
  for (const [name, table] of Object.entries(tables)) {
    expect(Object.keys(table).sort(), name).toEqual(keys);
    for (const [k, v] of Object.entries(table)) expect(v.trim(), `${name}:${k}`).not.toBe('');
  }
});

test('every dialogue line and lore card has text', () => {
  for (const [id, d] of Object.entries(DIALOGUES)) {
    expect(en, id).toHaveProperty([`name.${d.speaker}`]);
    for (let n = 1; n <= d.lines; n++) expect(en).toHaveProperty([`dlg.${id}.${n}`]);
    expect(en).not.toHaveProperty([`dlg.${id}.${d.lines + 1}`]);
  }
  for (const id of LORE_IDS) {
    expect(en).toHaveProperty([`lore.${id}.title`]);
    expect(en).toHaveProperty([`lore.${id}.body`]);
  }
});
