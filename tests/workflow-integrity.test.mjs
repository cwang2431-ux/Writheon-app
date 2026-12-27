import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../writheon-core-1.5.0.js', import.meta.url), 'utf8');
const instrumented = source.replace(/\}\)\(\);\s*$/, "window.__test={ensure,stageCheck,mark,stageFingerprint,activeStages};})();");
assert.notEqual(instrumented, source, 'test hook insertion point exists');
const context = vm.createContext({
  window: {},
  document: { readyState: 'loading', addEventListener() {} },
  localStorage: { setItem() {} },
  console,
  Date,
  Math
});
vm.runInNewContext(instrumented, context);
const api = context.window.__test;

function projectWith(changes = {}) {
  const project = {
    title: 'Test Book', author: 'Test Author', type: 'Nonfiction book', audience: 'Readers',
    publishingProfile: { destination: 'amazon-kdp', selectedOutputFormat: 'Amazon KDP Paperback' },
    chapters: [{ title: 'Chapter One', outline: 'Plan', body: 'A complete first draft.' }],
    sections: {}, design: { trim: '6x9' }, cover: {}, core: {},
    ...changes
  };
  api.ensure(project);
  return project;
}

test('legacy completed stages are downgraded to needs-review without deleting project content', () => {
  const project = projectWith({
    chapters: [{ title: 'Chapter One', body: 'Keep this manuscript.' }],
    core: { workflow15: { stages: [{ id: 'manuscript', status: 'completed', completedAt: 'legacy' }] } }
  });
  assert.equal(project.chapters[0].body, 'Keep this manuscript.');
  assert.equal(project.core.workflow15.stages.find(s => s.id === 'manuscript').status, 'needs-review');
  assert.equal(project.core.workflow15.integrityNeedsPersist, true);
  assert.equal(project.core.workflow15.integrityMigrationNoticePending, true);
});

test('a completed stage remains completed when its relevant project content is unchanged', () => {
  const project = projectWith();
  const stage = project.core.workflow15.stages.find(s => s.id === 'manuscript');
  assert.equal(api.mark(project, stage).ok, true);
  assert.equal(project.core.registry.audit.length, 1, 'stage completion writes its audit record to the project core');
  api.ensure(project);
  assert.equal(project.core.workflow15.stages.find(s => s.id === 'manuscript').status, 'completed');
});

test('editing a completed manuscript invalidates its completion evidence', () => {
  const project = projectWith();
  const stage = project.core.workflow15.stages.find(s => s.id === 'manuscript');
  assert.equal(api.mark(project, stage).ok, true);
  project.chapters[0].body = 'A materially revised manuscript.';
  api.ensure(project);
  const currentStage = project.core.workflow15.stages.find(s => s.id === 'manuscript');
  assert.equal(currentStage.status, 'needs-review');
  assert.equal(currentStage.completionFingerprint, undefined);
});

test('editing attestation cannot complete without a current content-linked confirmation', () => {
  const project = projectWith();
  const stage = project.core.workflow15.stages.find(s => s.id === 'editing');
  assert.equal(api.mark(project, stage).ok, false);
  stage.userAttested = true;
  stage.attestationFingerprint = api.stageFingerprint(project, stage);
  assert.equal(api.mark(project, stage).ok, true);
});

test('a manuscript change invalidates a previously attested editing stage', () => {
  const project = projectWith();
  const stage = project.core.workflow15.stages.find(s => s.id === 'editing');
  stage.userAttested = true;
  stage.attestationFingerprint = api.stageFingerprint(project, stage);
  assert.equal(api.mark(project, stage).ok, true);
  project.chapters[0].body += ' Added revision.';
  api.ensure(project);
  const currentStage = project.core.workflow15.stages.find(s => s.id === 'editing');
  assert.equal(currentStage.status, 'needs-review');
  assert.equal(currentStage.userAttested, false);
});
