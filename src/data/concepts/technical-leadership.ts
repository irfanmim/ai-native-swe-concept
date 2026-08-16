import type { Concept } from '../../types/concept'

export const technicalLeadership: Concept = {
  meta: {
    slug: 'technical-leadership',
    title: 'Technical Leadership & Team Enablement',
    shortDescription:
      'Scaling AI-native practices beyond your own keyboard: setting standards, reviewing AI-assisted code, and owning build-vs-buy calls for the whole team.',
    category: 'Systems & Leadership',
  },
  contentMarkdown: `
## What it is

As engineers grow senior, the job shifts from "use these techniques well yourself" to "make sure the
whole team uses them well." That means turning personal judgment calls (how to review
[AI-assisted code](/concepts/pair-programming), when [RAG](/concepts/rag) beats
[fine-tuning](/concepts/fine-tuning-vs-rag), what a safe [guardrail](/concepts/safety-guardrails)
setup looks like) into guidelines, tooling, and standards other people can actually follow without
having your judgment in their head.

## Why it matters

Inconsistent AI usage across a team creates inconsistent quality and inconsistent risk exposure. One
engineer's careful [threat model](/concepts/ai-security) doesn't protect the codebase if the rest of
the team doesn't know it exists or why it matters. Senior engineers are the ones who notice the
pattern across many individual decisions and turn it into something the team shares, which is what
actually moves an organization from "some people here use AI well" to "this org builds AI-native
software reliably."

## How it works: scaling a practice

A practice doesn't spread by itself; it moves through stages, and stalling at any stage means it
never reaches the rest of the team:

1. **Individual practice**: one engineer works out something that works well.
2. **Documented guideline**: it gets written down concretely enough that someone else could follow
   it without asking.
3. **Tooling / CI enforcement**: where possible, the guideline gets encoded into a lint rule, an
   [eval gate](/concepts/evals-observability), or a review checklist automation, because
   enforcement that depends on memory doesn't scale.
4. **Team adoption**: the team actually uses it, ideally because the tooling makes it the path of
   least resistance, not because everyone has to remember to.
5. **Org-wide standard**: it becomes the default expectation, referenced in onboarding and design
   reviews.
6. **Incident / retro learnings**: real production incidents (a cost spike, a guardrail bypass, a
   bad model swap) feed back into the guideline, closing the loop and keeping standards current
   instead of frozen at whatever was true when they were first written.

## Practical techniques

- **Write short, concrete guidelines**: a one-page checklist people actually read beats a
  comprehensive doc nobody opens.
- **Enforce with tooling wherever you can**: a CI check that blocks an unreviewed prompt change is
  worth more than a wiki page asking people to remember to review it.
- **Review AI-assisted contributions for the same things you'd review any contribution for**
  (correctness, security, maintainability), while adding AI-specific checks: was the output actually
  verified, not just accepted; does a new tool-calling agent have appropriately scoped permissions.
- **Own build-vs-buy decisions explicitly**: evaluate whether an off-the-shelf eval framework,
  guardrail service, or orchestration tool beats building and maintaining one in-house, and revisit
  that call as the vendor landscape changes (see
  [System Architecture for AI Products](/concepts/system-architecture)).

## Common pitfalls

- Tribal knowledge that lives only in one senior engineer's head, invisible until they're out or
  leave.
- Standards written once after an initial push and never revisited after a real incident shows they
  were incomplete.
- Enforcing practices purely through code review comments, which doesn't scale past a handful of
  engineers and depends on the reviewer remembering every time.
- Treating "the team uses AI tools" as the goal, instead of "the team uses AI tools consistently
  well": adoption without a shared bar for quality just spreads inconsistency faster.
`.trim(),
  diagram: {
    nodes: [
      { id: 'individual-practice', type: 'stage', position: { x: 0, y: 0 }, data: { label: 'Individual Practice', kind: 'input' } },
      { id: 'documented-guideline', type: 'stage', position: { x: 0, y: 160 }, data: { label: 'Documented Guideline', kind: 'process' } },
      { id: 'tooling-enforcement', type: 'stage', position: { x: 0, y: 320 }, data: { label: 'Tooling / CI Enforcement', kind: 'tool' } },
      { id: 'team-adoption', type: 'agent', position: { x: 0, y: 480 }, data: { label: 'Team Adoption', kind: 'agent' } },
      { id: 'org-standard', type: 'stage', position: { x: 0, y: 660 }, data: { label: 'Org-wide Standard', kind: 'store' } },
      { id: 'outcome', type: 'stage', position: { x: 0, y: 820 }, data: { label: 'Consistent, Reviewable AI Usage', kind: 'output' } },
      { id: 'incident-feedback', type: 'decision', position: { x: 380, y: 480 }, data: { label: 'Incident / Retro Learnings', kind: 'decision' } },
    ],
    edges: [
      { id: 'e1', source: 'individual-practice', target: 'documented-guideline', sourceHandle: 'b', targetHandle: 't' },
      { id: 'e2', source: 'documented-guideline', target: 'tooling-enforcement', sourceHandle: 'b', targetHandle: 't' },
      { id: 'e3', source: 'tooling-enforcement', target: 'team-adoption', sourceHandle: 'b', targetHandle: 't' },
      { id: 'e4', source: 'team-adoption', target: 'org-standard', sourceHandle: 'b', targetHandle: 't' },
      { id: 'e5', source: 'org-standard', target: 'outcome', sourceHandle: 'b', targetHandle: 't' },
      { id: 'e6', source: 'outcome', target: 'incident-feedback', sourceHandle: 'r', targetHandle: 'l', label: 'real incidents' },
      { id: 'e7', source: 'incident-feedback', target: 'documented-guideline', sourceHandle: 'r', targetHandle: 'l', label: 'update guideline', animated: true },
    ],
    legend: [
      { kind: 'input', label: 'Starting point' },
      { kind: 'process', label: 'Guideline' },
      { kind: 'tool', label: 'Enforcement' },
      { kind: 'agent', label: 'Team' },
      { kind: 'store', label: 'Standard' },
      { kind: 'decision', label: 'Feedback loop' },
      { kind: 'output', label: 'Outcome' },
    ],
  },
  nodeDetails: {
    'individual-practice': {
      title: 'Individual Practice',
      description: 'One engineer works out an approach that works well (the seed of every team-wide standard).',
      tags: ['stage-1'],
    },
    'documented-guideline': {
      title: 'Documented Guideline',
      description: 'Written down concretely enough that someone else could follow it without asking (the point where it stops being tribal knowledge).',
      tags: ['stage-2'],
    },
    'tooling-enforcement': {
      title: 'Tooling / CI Enforcement',
      description: 'Encoded into a lint rule, eval gate, or checklist automation: enforcement that does not depend on memory.',
      tags: ['stage-3'],
    },
    'team-adoption': {
      title: 'Team Adoption',
      description: 'The team actually uses the practice, ideally because tooling makes it the path of least resistance.',
      tags: ['stage-4'],
    },
    'org-standard': {
      title: 'Org-wide Standard',
      description: 'The practice becomes the default expectation, referenced in onboarding and design reviews.',
      tags: ['stage-5'],
    },
    outcome: {
      title: 'Consistent, Reviewable AI Usage',
      description: 'The end state: quality and risk exposure that no longer depend on which engineer happened to touch the code.',
      tags: ['outcome'],
    },
    'incident-feedback': {
      title: 'Incident / Retro Learnings',
      description: 'Real production incidents feed back into the guideline, keeping the standard current instead of frozen at its first draft.',
      tags: ['loop'],
    },
  },
}
