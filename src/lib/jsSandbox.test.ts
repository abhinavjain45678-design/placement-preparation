import test from 'node:test';
import assert from 'node:assert/strict';
import {
  extractJsFunctionName,
  normalizeOutputString,
  outputsMatch,
  parseTestCaseArgs,
  splitTopLevelAssignments,
} from './jsSandbox';

test('splitTopLevelAssignments respects nested arrays, objects, and quotes', () => {
  assert.deepEqual(splitTopLevelAssignments('nums=[2,7,11,15], target=9'), [
    'nums=[2,7,11,15]',
    'target=9',
  ]);
  assert.deepEqual(
    splitTopLevelAssignments('intervals=[[1,3],[2,6],[8,10]], label="a, b"'),
    ['intervals=[[1,3],[2,6],[8,10]]', 'label="a, b"']
  );
});

test('parseTestCaseArgs parses JSON arrays, numbers, strings, and booleans', () => {
  assert.deepEqual(parseTestCaseArgs('nums=[2,7,11,15], target=9'), [[2, 7, 11, 15], 9]);
  assert.deepEqual(parseTestCaseArgs('s="()[]{}"'), ['()[]{}']);
  assert.deepEqual(parseTestCaseArgs("s='abcabcbb'"), ['abcabcbb']);
  assert.deepEqual(parseTestCaseArgs('grid=[[1,0],[0,1]], flag=True'), [
    [
      [1, 0],
      [0, 1],
    ],
    true,
  ]);
});

test('parseTestCaseArgs returns null for non-JSON shorthand like linked lists', () => {
  assert.equal(parseTestCaseArgs('head=1->2->3->4'), null);
  assert.equal(parseTestCaseArgs(''), null);
});

test('outputsMatch compares structured values ignoring whitespace formatting', () => {
  assert.equal(outputsMatch([0, 1], '[0, 1]'), true);
  assert.equal(outputsMatch([0, 2], '[0, 1]'), false);
  assert.equal(outputsMatch(true, 'true'), true);
  assert.equal(outputsMatch(true, 'True'), true);
  assert.equal(outputsMatch(3, '3'), true);
  assert.equal(normalizeOutputString('[0, 1]'), '[0,1]');
});

test('extractJsFunctionName extracts function declaration name from starter code', () => {
  assert.equal(
    extractJsFunctionName('function targetPair(nums, target) {\n  return [];\n}'),
    'targetPair'
  );
  assert.equal(extractJsFunctionName('const x = 1;'), null);
});
