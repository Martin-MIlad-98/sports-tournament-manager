// US-20 Enter scores easily on a phone - checks of the phone styles of the Organiser page.
// A real phone check is still done by hand in the browser (DevTools device mode); these tests stop the rules from being lost.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('../public/organiser.html', import.meta.url), 'utf8');
const css = await readFile(new URL('../public/css/organiser-mobile.css', import.meta.url), 'utf8');

// The CSS inside the phone media query (everything after "@media (max-width: 600px)").
const phoneStart = css.indexOf('@media (max-width: 600px)');
const phone = css.slice(phoneStart);

/** The CSS block of the first rule whose selector list contains the selector. */
function rule(selector) {
  const match = [...phone.matchAll(/([^{}]+)\{([^{}]*)\}/g)].find(([, selectors]) =>
    selectors.split(',').map((s) => s.trim()).includes(selector),
  );
  assert.ok(match, `no rule for ${selector}`);
  return match[2];
}

/** A CSS length in px (rem counts as 16px). */
function px(block, property) {
  const value = block.match(new RegExp(`(?:^|[;\\s])${property}:\\s*([\\d.]+)(px|rem)`));
  assert.ok(value, `no ${property}`);
  return Number(value[1]) * (value[2] === 'rem' ? 16 : 1);
}

test('the Organiser page loads the phone styles after its own styles', () => {
  const own = html.indexOf('/css/organiser.css');
  const mobile = html.indexOf('/css/organiser-mobile.css');
  assert.ok(own > 0 && mobile > own);
});

test('the phone styles apply to screens up to 600px wide', () => {
  assert.ok(phoneStart >= 0);
});

// Examples table: [element, at least this many px tall]. 44px is the usual minimum size for a finger tap.
const tapTargets = [
  ['.result-form input', 44],
  ['.result-form .btn', 44],
  ['.played-actions .btn', 44],
  ['#generate-btn', 44],
];

for (const [selector, minimum] of tapTargets) {
  test(`${selector} is at least ${minimum}px tall on a phone`, () => {
    assert.ok(px(rule(selector), 'min-height') >= minimum);
  });
}

test('score inputs use at least 16px text, so the phone does not zoom in when typing', () => {
  assert.ok(px(rule('.result-form input'), 'font-size') >= 16);
});

test('each match fits the screen: team names wrap and the form takes the full width', () => {
  assert.match(rule('.match'), /minmax\(0, 1fr\) auto minmax\(0, 1fr\)/);
  assert.match(rule('.match .home'), /overflow-wrap: anywhere/);
  assert.match(rule('.result-form'), /flex-wrap: wrap/);
});
