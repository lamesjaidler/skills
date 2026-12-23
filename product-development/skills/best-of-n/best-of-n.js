export const meta = {
  name: 'best-of-n',
  description: 'N agents each propose a separate solution, then a fresh reviewer picks the best',
  phases: [{ title: 'Propose' }, { title: 'Review' }],
}

const { problem, context, criteria, angles } = typeof args === 'string' ? JSON.parse(args) : args
if (!problem || !criteria?.length || !(angles?.length >= 2)) {
  throw new Error('args needs problem, criteria (1+) and angles (2+)')
}

const strings = { type: 'array', items: { type: 'string' } }
const PROPOSAL = {
  type: 'object',
  required: ['title', 'solution', 'pros', 'cons', 'likeliest_failure', 'assumptions'],
  properties: {
    title: { type: 'string' },
    solution: { type: 'string', description: 'What it is, how it works, and the steps, cost and effort to do it. 500 words at most.' },
    pros: strings,
    cons: strings,
    likeliest_failure: { type: 'string' },
    assumptions: { ...strings, description: 'Include any claim you could not confirm' },
  },
}
const REVIEW = {
  type: 'object',
  required: ['scores', 'claims_checked', 'winner', 'reason', 'why_others_lost', 'biggest_risk', 'would_change_pick'],
  properties: {
    scores: {
      type: 'array',
      description: 'One entry per proposal per criterion',
      items: {
        type: 'object',
        required: ['proposal', 'criterion', 'score', 'why'],
        properties: {
          proposal: { type: 'integer', description: 'Proposal number' },
          criterion: { type: 'integer', description: 'Criterion number' },
          score: { type: 'integer', minimum: 1, maximum: 5, description: '5 is best' },
          why: { type: 'string' },
        },
      },
    },
    claims_checked: {
      type: 'array',
      items: {
        type: 'object',
        required: ['claim', 'result', 'evidence'],
        properties: {
          claim: { type: 'string' },
          result: { enum: ['true', 'false', 'unconfirmed'] },
          evidence: { type: 'string' },
        },
      },
    },
    winner: { type: 'integer', minimum: 0, maximum: angles.length, description: 'Proposal number, or 0 if none is good enough' },
    reason: { type: 'string' },
    why_others_lost: strings,
    biggest_risk: { type: 'string' },
    would_change_pick: { type: 'string' },
  },
}

const brief = `PROBLEM
${problem}

CONTEXT
${context || 'None given.'}

CRITERIA, most important first
${criteria.map((c, i) => `${i + 1}. ${c}`).join('\n')}`

const rules = `This is research and writing only: do not change files, send messages or alter any account. Keep names and private details out of web searches.`

phase('Propose')
const results = await parallel(angles.map(a => () => agent(
  `Propose one solution to the problem below. Other agents are each working from a different angle, and a reviewer will pick one proposal.

${brief}

YOUR ANGLE: ${a.name}
${a.brief}

Develop the strongest realistic version of this angle and stay within it. If it fits the problem badly, say so plainly. Prefer what already exists over building something new. Check the facts your solution depends on, and list what you could not confirm under assumptions. Be as frank about the cons as a sceptical colleague would be.

${rules}`,
  { label: `propose:${a.name}`, phase: 'Propose', schema: PROPOSAL })))

const proposals = results.flatMap((p, i) => (p ? [{ angle: angles[i].name, ...p }] : []))
const failed = angles.filter((_, i) => !results[i]).map(a => a.name)
if (failed.length) log(`No proposal from: ${failed.join(', ')}`)
if (proposals.length < 2) return { error: 'Fewer than 2 proposals came back, so there was nothing to compare', proposals, failed }

phase('Review')
// Angle names are left out so the reviewer judges the solution, not its label.
const review = await agent(
  `Pick the best of the ${proposals.length} proposals below. You wrote none of them, and the user will act on your choice.

${brief}

PROPOSALS
${proposals.map(({ angle, ...p }, i) => `<proposal_${i + 1}>\n${JSON.stringify(p, null, 2)}\n</proposal_${i + 1}>`).join('\n')}

Each author was told to argue from an assigned angle, so their confidence is not evidence. The order means nothing. Judge the substance, not the writing or the length.

1. For each proposal, find the one or two claims it most depends on and check them yourself: run it, read the source or search the web. Also look for cons the author left out.
2. Score every proposal on every criterion from 1 to 5, using what you found.
3. Pick one, giving the earlier criteria more weight. Do not blend proposals. If none is good enough, use 0 and say what is missing.

${rules}`,
  { label: 'review', phase: 'Review', schema: REVIEW })

return { criteria, proposals: proposals.map((p, i) => ({ number: i + 1, ...p })), review, failed }
