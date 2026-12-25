import assert from 'node:assert/strict';
import { test } from 'node:test';
import { oneLine, splitQuoted } from '../lib/quotes.ts';

const is = (body, visible, quotedStartsWith = '') => {
  const r = splitQuoted(body);
  assert.equal(r.visible, visible);
  if (quotedStartsWith) assert.ok(r.quoted.startsWith(quotedStartsWith), r.quoted);
  else assert.equal(r.quoted, '');
};

test('mail without history is untouched', () => {
  is('Hello there', 'Hello there');
  is('From: my point of view this works.\nThanks', 'From: my point of view this works.\nThanks');
  is('On Friday I wrote the draft.\nSee it.', 'On Friday I wrote the draft.\nSee it.');
  is('On reflection, here is what my supervisor wrote:\nAdd a method section.', 'On reflection, here is what my supervisor wrote:\nAdd a method section.');
  is('Part one\n____________________________\nPart two', 'Part one\n____________________________\nPart two');
});

test('Gmail, including a wrapped header', () => {
  is('Yes please.\n\nOn Fri, 25 Dec 2026 at 20:18, YourResearchWriter <inbox@yourresearchwriter.com.ng> wrote:\n> Retest\n>\n> --', 'Yes please.', 'On Fri');
  is('Yes.\r\n\r\nOn Fri, 25 Dec 2026 at 20:18, YourResearchWriter <\r\ninbox@yourresearchwriter.com.ng> wrote:\r\n\r\n> old', 'Yes.', 'On Fri');
});

test('Outlook and other clients', () => {
  is('Sure\n\n-----Original Message-----\nFrom: a@b.c\nold text', 'Sure', '-----Original');
  is('Done\n\nFrom: YRW <inbox@yourresearchwriter.com.ng>\nSent: Friday\nTo: Ada\nSubject: x\n\nold text', 'Done', 'From: YRW');
  is('Done\n\n________________________________\nFrom: YRW <inbox@yourresearchwriter.com.ng>\nSent: Friday\n\nold', 'Done', '____');
  is('Ok\n\n2026-12-25 20:18 GMT+01:00 YRW <inbox@yourresearchwriter.com.ng> wrote:\nold', 'Ok', '2026-12-25');
});

test('typed replies around quoted lines are kept', () => {
  is('Agreed\n\n> old line\n> older line', 'Agreed', '> old line');
  is('On Mon, 1 Dec 2026, Ada wrote:\n> can you?\n\nYes I can.', 'Yes I can.', 'On Mon');
});

test('a message that is only a quote is shown whole', () => {
  is('> only a quote', '> only a quote');
  is('', '');
});

test('preview is one short line without history', () => {
  assert.equal(oneLine('Hi\nthere\n\nOn 1 Dec 2026, a@b.c wrote:\n> x'), 'Hi there');
  assert.equal(oneLine('x'.repeat(500)).length, 140);
});
