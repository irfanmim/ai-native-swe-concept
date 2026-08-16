import type { Concept } from '../../types/concept'

export const structuredOutputs: Concept = {
  meta: {
    slug: 'structured-outputs',
    title: 'Structured Outputs & Function Calling',
    shortDescription:
      'Constraining LLM output to a schema (JSON mode or tool-call format) so application code can consume it reliably.',
    category: 'Foundations',
  },
  contentMarkdown: `
## What it is

LLMs natively produce free-form text, but application code needs predictable, parseable data.
**Structured outputs** (JSON mode, constrained decoding against a schema) and **function calling**
(the model emits a structured request to invoke a named tool with typed arguments) are the two main
mechanisms for bridging that gap.

## Why it matters

Without structure, every response requires fragile regex or best-effort parsing of natural language.
With structure:

- Application code can deserialize a response directly into a typed object.
- Multi-step agents can reliably chain a model's output into the next tool call.
- Validation becomes mechanical (a schema check) instead of another LLM call.

This is the foundation that makes [agentic workflows](/concepts/agentic-tool-use) possible at all:
an agent is only as reliable as its ability to consistently emit a well-formed "call this tool with
these arguments" instruction.

## How it works

1. You give the model a schema (JSON Schema, or a set of tool definitions with typed parameters)
   alongside the query.
2. The model generates output constrained (either by explicit decoding-time constraints or by
   strong instruction-following) to match that schema.
3. Your code **validates** the output against the schema before trusting it.
4. If validation fails, the typical recovery is to feed the validation error back to the model and
   ask it to retry, rather than crashing or silently guessing.

## Where this shows up

- **Data extraction**: pull structured fields out of unstructured text (invoices, resumes, support
  tickets).
- **Tool use**: an agent decides *which* tool to call and *with what arguments*, expressed as
  structured output the orchestration code can execute directly.
- **Routing**: classify a request into one of a fixed set of categories the code can switch on.

## Common pitfalls

- **No validation step**: trusting model output is well-formed without checking is a common source
  of production incidents.
- **No retry loop**: treating a single malformed response as fatal instead of feeding the error
  back for a self-correction attempt.
- **Overly complex schemas**: deeply nested or ambiguous schemas increase malformed-output rates;
  flatter schemas with clear field names perform better.
- **Silently coercing bad data**: papering over a validation failure instead of surfacing it hides
  bugs until they show up as bad data downstream.
`.trim(),
  diagram: {
    nodes: [
      { id: 'query-schema', type: 'stage', position: { x: 0, y: 120 }, data: { label: 'Query + Schema', kind: 'input' } },
      { id: 'llm', type: 'stage', position: { x: 260, y: 120 }, data: { label: 'LLM', kind: 'process' } },
      { id: 'validation', type: 'decision', position: { x: 520, y: 100 }, data: { label: 'Valid JSON?', kind: 'decision' } },
      { id: 'parsed-object', type: 'stage', position: { x: 800, y: 0 }, data: { label: 'Parsed Object', kind: 'output' } },
      { id: 'app-code', type: 'stage', position: { x: 1040, y: 0 }, data: { label: 'Application Code', kind: 'output' } },
    ],
    edges: [
      { id: 'e1', source: 'query-schema', target: 'llm', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e2', source: 'llm', target: 'validation', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e3', source: 'validation', target: 'parsed-object', sourceHandle: 'r', targetHandle: 'l', label: 'valid' },
      { id: 'e4', source: 'parsed-object', target: 'app-code', sourceHandle: 'r', targetHandle: 'l' },
      { id: 'e5', source: 'validation', target: 'llm', sourceHandle: 'b', targetHandle: 't', label: 'invalid: retry with error', animated: true },
    ],
    legend: [
      { kind: 'input', label: 'Input' },
      { kind: 'process', label: 'Model call' },
      { kind: 'decision', label: 'Validation gate' },
      { kind: 'output', label: 'Output' },
    ],
  },
  nodeDetails: {
    'query-schema': {
      title: 'Query + Schema',
      description: 'The user query plus the JSON Schema or tool definitions constraining the shape of the response.',
      tags: ['input'],
    },
    llm: {
      title: 'LLM',
      description: 'Generates output aiming to conform to the given schema, using constrained decoding and/or instruction-following.',
      tags: ['model'],
    },
    validation: {
      title: 'Valid JSON?',
      description: 'Application code validates the raw output against the schema before trusting it; never skip this step.',
      tags: ['gate'],
    },
    'parsed-object': {
      title: 'Parsed Object',
      description: 'A typed, validated object your code can use directly, no ad-hoc text parsing required.',
      tags: ['output'],
    },
    'app-code': {
      title: 'Application Code',
      description: 'Consumes the parsed object: renders it, stores it, or uses it to drive the next step of a workflow.',
      tags: ['output'],
    },
  },
}
