import type { Concept } from '../../types/concept'

export const pairProgramming: Concept = {
  meta: {
    slug: 'pair-programming',
    title: 'AI Pair Programming',
    shortDescription:
      'Human-in-the-loop workflows for AI-assisted coding (autocomplete, chat, and agent mode) inside the everyday dev loop.',
    category: 'Agents & Orchestration',
  },
  contentMarkdown: `
## What it is

AI pair programming covers the spectrum of ways a developer works alongside an AI assistant while
writing software: inline autocomplete suggestions, chat-based Q&A about the codebase, and full
"agent mode" where the assistant edits multiple files and runs commands on the developer's behalf.
What ties them together is that a **human stays in the review loop**: the developer decides what
gets accepted, edited, or rejected.

## Why it matters

Being an "AI-native" software engineer isn't about handing control to the AI; it's about knowing
which mode of collaboration fits which task, and staying an effective reviewer of AI-generated
changes rather than a passive approver. Used well, it compresses the time from "I know roughly what
I want" to "working code." But only if the review step is real, not rubber-stamped.

## How it works

The interaction is a tight feedback loop:

1. The **developer** states an intent: a comment, a chat message, or just starting to type.
2. The **assistant**, fed relevant **codebase context** (open files, project structure, recent
   edits), generates a **suggestion**: a completion, a diff, a new file.
3. The developer makes a **review decision**: accept as-is, edit it, or reject it outright.
4. Rejected or edited suggestions feed back into the assistant as signal for the next attempt;
   accepted ones get **committed**.

## Practical techniques

- Treat AI suggestions like a junior collaborator's PR: read it, don't just accept it, especially
  for logic you can't quickly verify by eye.
- Give the assistant good context deliberately (open the right files, write a clear prompt) rather
  than expecting it to guess your intent from a vague comment.
- Use the lighter-weight mode (autocomplete) for small, easily-verified changes, and reserve
  agent mode for well-scoped multi-file tasks you can review as a whole diff.

## Common pitfalls

- Accepting suggestions without reading them, especially for security-sensitive or hard-to-test code
  paths.
- Vague prompts leading to vague (or confidently wrong) suggestions, then blaming the tool instead
  of improving the prompt/context.
- Letting agent mode run unattended on tasks with real side effects (deployments, migrations)
  without a review checkpoint.
`.trim(),
  diagram: {
    nodes: [
      { id: 'developer', type: 'agent', position: { x: 0, y: 150 }, data: { label: 'Developer', kind: 'agent' } },
      { id: 'codebase-context', type: 'stage', position: { x: 0, y: 0 }, data: { label: 'Codebase Context', kind: 'input' } },
      { id: 'assistant', type: 'stage', position: { x: 300, y: 150 }, data: { label: 'IDE / AI Assistant', kind: 'tool' } },
      { id: 'suggestion', type: 'stage', position: { x: 600, y: 150 }, data: { label: 'Suggestion', kind: 'process' } },
      { id: 'review-decision', type: 'decision', position: { x: 880, y: 130 }, data: { label: 'Accept / Edit / Reject', kind: 'decision' } },
      { id: 'commit', type: 'stage', position: { x: 1160, y: 20 }, data: { label: 'Commit', kind: 'output' } },
    ],
    edges: [
      { id: 'e1', source: 'developer', target: 'assistant', sourceHandle: 'r', targetHandle: 'l', label: 'intent' },
      { id: 'e2', source: 'codebase-context', target: 'assistant', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e3', source: 'assistant', target: 'suggestion', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e4', source: 'suggestion', target: 'review-decision', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e5', source: 'review-decision', target: 'commit', sourceHandle: 'r', targetHandle: 'l', label: 'accept' },
      { id: 'e6', source: 'review-decision', target: 'assistant', sourceHandle: 'b', targetHandle: 't', label: 'edit / reject', animated: true },
    ],
    legend: [
      { kind: 'agent', label: 'Developer' },
      { kind: 'input', label: 'Context' },
      { kind: 'tool', label: 'AI assistant' },
      { kind: 'process', label: 'Suggestion' },
      { kind: 'decision', label: 'Review decision' },
      { kind: 'output', label: 'Commit' },
    ],
  },
  nodeDetails: {
    developer: {
      title: 'Developer',
      description: 'Stays in control of the loop: states intent, and ultimately decides what gets committed.',
      tags: ['human'],
    },
    'codebase-context': {
      title: 'Codebase Context',
      description: 'Open files, project structure, and recent edits the assistant uses to ground its suggestions in your actual code.',
      tags: ['context'],
    },
    assistant: {
      title: 'IDE / AI Assistant',
      description: 'Generates suggestions from the developer’s intent plus codebase context: autocomplete, chat, or full agent mode.',
      tags: ['tool'],
    },
    suggestion: {
      title: 'Suggestion',
      description: 'A completion, diff, or new file proposed by the assistant, not yet applied.',
      tags: ['proposal'],
    },
    'review-decision': {
      title: 'Accept / Edit / Reject',
      description: 'The critical human checkpoint: this is what keeps AI pair programming a collaboration rather than blind delegation.',
      tags: ['human', 'gate'],
    },
    commit: {
      title: 'Commit',
      description: 'Accepted (or edited-then-accepted) changes land in the codebase.',
      tags: ['output'],
    },
  },
}
