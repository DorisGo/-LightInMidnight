import { test } from 'node:test'
import assert from 'node:assert/strict'
import { annualCollection, annualDate, annualYears } from '../src/lib/annual.js'

const trace = (overrides = {}) => ({ id: 'a', memory: '一本书', category: 'book', occurredAt: new Date(2025, 11, 20, 12), ...overrides })
const completed = (endedAt, extra = {}) => trace({ span: { status: 'finished', endedAt }, ...extra })

test('completed books belong to end year; ongoing and paused books are excluded', () => {
  const traces = [completed(new Date(2026, 0, 3, 12)), trace({ span: { status: 'ongoing', endedAt: null } }), trace({ span: { status: 'paused', endedAt: new Date(2026, 0, 3) } })]
  assert.equal(annualCollection(traces, 2026, 'book').works.length, 1)
  assert.equal(annualCollection(traces, 2025, 'book').works.length, 0)
  assert.deepEqual(annualYears(traces, 2026), [2026])
})

test('same catalog work counts once, with encounters kept and a usable cover preferred', () => {
  const source = { provider: 'neodb', id: 'film-1' }
  const traces = [trace({ category: 'movie', source }), trace({ id: 'b', category: 'movie', source, cover: '/cover.png' })]
  const result = annualCollection(traces, 2025, 'movie')
  assert.equal(result.works.length, 1)
  assert.equal(result.encounters, 2)
  assert.equal(result.works[0].encounters, 2)
  assert.equal(result.works[0].trace.cover, '/cover.png')
})

test('manual entries deduplicate normalized title and subtitle, retaining namesakes', () => {
  const result = annualCollection([trace({ memory: ' MY Book ', subtitle: 'A' }), trace({ memory: 'mybook', subtitle: 'a' }), trace({ memory: 'mybook', subtitle: 'b' })], 2025, 'book')
  assert.equal(result.works.length, 2)
})

test('single-day legacy books still count; invalid and unrelated dates do not', () => {
  assert.equal(annualCollection([trace(), trace({ occurredAt: 'invalid' }), trace({ category: 'place' }), completed(null)], 2025, 'book').works.length, 1)
  assert.equal(annualDate(trace({ occurredAt: null })), null)
  assert.deepEqual(annualYears([trace({ occurredAt: 'invalid' })], 2026), [2026])
})

test('music uses encounter year and completed series use completion year', () => {
  const music = completed(new Date(2026, 0, 1), { category: 'music' })
  const series = completed(new Date(2026, 0, 1), { category: 'movie' })
  assert.equal(annualCollection([music], 2025, 'music').works.length, 1)
  assert.equal(annualCollection([series], 2026, 'movie').works.length, 1)
})

test('collection sorts chronologically regardless of recording order', () => {
  const traces = [trace({ memory: 'second', occurredAt: new Date(2026, 11, 1) }), trace({ memory: 'first', occurredAt: new Date(2026, 0, 1) })]
  assert.deepEqual(annualCollection(traces, 2026, 'book').works.map(work => work.trace.memory), ['first', 'second'])
})
