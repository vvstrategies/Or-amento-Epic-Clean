import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createApp} from '../backend/app.js';
import {settings} from './test-company.mjs';

const dir=fs.mkdtempSync(path.join(os.tmpdir(),'epic-installation-'));
let system;
try {
  system=createApp({dataDir:dir});
  const repo=system.repo,draft=repo.config('companySetupDraft');
  assert.equal(draft.company.name,'Epic Clean');
  assert.equal(draft.company.proposalPrefix,'EPIC');
  for(const field of ['phone','email','location','logo'])assert.equal(draft.company[field],'');
  assert.equal(repo.config('adminPassword'),null);
  assert.equal(repo.config('user-profile'),null);
  assert.equal(repo.db.prepare('SELECT count(*) n FROM proposals').get().n,0);
  repo.setConfig('settings',settings);
  repo.setConfig('companySetup',{completed:true});
  repo.setConfig('user-profile',{name:'Epic administrator'});
  repo.close();system=null;
  system=createApp({dataDir:dir});
  assert.deepEqual(system.repo.config('settings').company,settings.company);
  assert.deepEqual(system.repo.config('user-profile'),{name:'Epic administrator'});
  console.log('PASS: Epic installation isolated, no imported identity or credentials, existing company preserved after restart.');
} finally {
  system?.repo.close();
  fs.rmSync(dir,{recursive:true,force:true});
}
