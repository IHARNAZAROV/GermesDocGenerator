'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const config = JSON.parse(fs.readFileSync(path.join(root, 'config/agents.json'), 'utf8'));
const realtorServiceSource = fs.readFileSync(path.join(root, 'js/realtor-service.js'), 'utf8');

test('Fetisova is selectable with a complete document profile and existing photo', () => {
  const agent = config.agents.find(item => item.id === 'fetisova');
  assert.ok(agent, 'Fetisova should be present in the realtor list');
  assert.equal(agent.fullName, 'Фетисова Светлана Васильевна');
  assert.equal(agent.attestationNumber, '2810');
  assert.equal(agent.attestationDate, '10.06.2026');
  assert.equal(agent.attestationExpiry, '10.06.2031');
  assert.equal(agent.cardNumber, 'AB0029121');
  assert.equal(agent.cardDate, '17.12.2026');
  assert.ok(fs.existsSync(path.join(root, agent.photo)), 'realtor photo should exist');

  const window = { AGENTS_CONFIG: config };
  const context = {
    window,
    document: { readyState: 'loading', addEventListener() {} },
    localStorage: { getItem() { return null; }, setItem() {} },
  };
  vm.runInNewContext(realtorServiceSource, context, { filename: 'realtor-service.js' });

  assert.ok(window.RealtorService.getAll().some(item => item.id === 'fetisova'));
  window.RealtorService.setCurrentById('fetisova');
  const selected = window.RealtorService.getCurrent();
  assert.equal(selected.id, 'fetisova');
  assert.equal(selected.attestationNumber, '2810');
  assert.equal(selected.cardNumber, 'AB0029121');
});
