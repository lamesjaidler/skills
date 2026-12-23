// Runs best-of-n.js with stubbed workflow hooks. Usage: node script-test.mjs
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const src = readFileSync(new URL('../../../../product-development/skills/best-of-n/best-of-n.js', import.meta.url), 'utf8')
  .replace('export const meta', 'const meta')
const AsyncFunction = (async () => {}).constructor
const script = new AsyncFunction('args', 'agent', 'parallel', 'phase', 'log', src)

const run = async (args, dead = []) => {
  const calls = []
  const agent = async (prompt, opts) => {
    calls.push({ prompt, ...opts })
    if (dead.includes(opts.label)) return null
    return opts.label === 'review' ? { winner: 1 } : { title: `T-${opts.label.slice(-1)}` }
  }
  const parallel = fns => Promise.all(fns.map(f => f().catch(() => null)))
  return { out: await script(args, agent, parallel, () => {}, () => {}), calls }
}
const args = { problem: 'P', context: 'C', criteria: ['fast', 'cheap'], angles: ['A', 'B', 'C'].map(n => ({ name: `ANGLE-${n}`, brief: `brief-${n}` })) }

let { out, calls } = await run(args)
assert.equal(calls.length, 4)
assert.ok(calls[0].prompt.includes('brief-A') && !calls[0].prompt.includes('brief-B'), 'proposers are blind to other angles')
assert.ok(calls[3].prompt.includes('T-A') && calls[3].prompt.includes('T-C'), 'reviewer sees every proposal')
assert.ok(!calls[3].prompt.includes('ANGLE-'), 'reviewer does not see angle names')
assert.ok(calls.every(c => c.prompt.includes('1. fast\n2. cheap')), 'everyone gets the criteria')

;({ out } = await run(JSON.stringify(args)))
assert.equal(out.proposals.length, 3, 'accepts args sent as a string')

;({ out } = await run(args, ['propose:ANGLE-A']))
assert.deepEqual(out.failed, ['ANGLE-A'])
assert.deepEqual(out.proposals.map(p => [p.number, p.angle]), [[1, 'ANGLE-B'], [2, 'ANGLE-C']], 'numbers still match angles')

;({ out, calls } = await run(args, ['propose:ANGLE-A', 'propose:ANGLE-B']))
assert.ok(out.error && !calls.some(c => c.label === 'review'), 'no review with one proposal')

await assert.rejects(run({ ...args, criteria: [] }))
console.log('ok')
