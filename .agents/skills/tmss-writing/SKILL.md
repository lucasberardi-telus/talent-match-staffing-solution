---
name: tmss-writing
description: Use before drafting or revising human-facing text, including project docs, ADRs, PR descriptions, commit messages, tickets and technical explanations.
---

# TMSS writing

Read the repository-root `AGENTS.md` and the writing standard in
`CONTRIBUTING.md`. Read the relevant artifact convention before drafting. Artifact
skills call this method; this skill does not load them in return. Resolve paths
from the project root, not this skill directory.

Apply the following passes to substantial documents and rewrites. For a short
message, use a quick check rather than creating a plan or an audit pipeline.

## 1. Establish the evidence

Identify the reader, the question to answer and the sources needed. Check claims
against those sources; distinguish verified behavior, prototype examples,
recommendations and unresolved questions. Note problems the proposed change does
not solve. Ask for missing evidence when it determines the answer.

## 2. Order the explanation

Introduce the ideas the reader needs before using them to explain a decision.
Choose a concrete example that makes the effect clear. Follow the artifact's
canonical structure; do not substitute a generic outline for the ADR template.
Remove unrelated material, not prerequisites or necessary context.

## 3. Draft and connect

Write for the finished document's audience, not as an assistant narrating the
editing task. Explain the cause, effect and reason for the proposed action. Keep
domain terms consistent, identify example sources and show relevant failure modes.
Settle the body before writing the opening summary, then place the summary first.
Preserve the author's wording choices and intentional removals; flag factual
conflicts rather than silently changing their meaning.

## 4. Read without prior context

Read the complete text as someone new to the project, then read important sections
on their own. Fix unexplained terms, missing logical steps and claims that exceed
the evidence. Add a short local reminder where needed, not a second copy of the
source document. Check that examples and diagrams support the same explanation.
For complex or consequential documents, use an independent reader when it would
resolve a concrete uncertainty; do not require extra agents for routine prose.

Finish with the checks in `CONTRIBUTING.md`. Report material verification gaps,
including diagrams not rendered. Review-only requests produce findings without
edits. Writing a message does not authorize commits, publication or global changes.

Method adapted from [fsodano/writing-skills](https://github.com/fsodano/writing-skills),
particularly its writing skill and writer workflow. Project conventions remain
authoritative; this is not a verbatim import or a change to the project's license.
