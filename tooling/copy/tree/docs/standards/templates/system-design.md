# System design: {{TITLE}}

status: draft · version: 0.1 · date: {{DATE}} · owner: project owner
Standard: `docs/standards/07-system-design.md`. Remove each guidance line once the part is written; a part that does not apply says "not needed" with the reason.

## 0. Decision brief

What was decided, what differs from the defaults, the risks, what is still open. One page at most.

## 1. Scope and load

What the system does in one paragraph; users, peak load and data size with their arithmetic.

## 2. Parts and their jobs

One table: part, owns, talks to, how it fails.

## 3. Flows

A diagram as text for each critical flow, with the failing branch.

## 4. Consistency and limits

What must be exact at once, what may be late; limits and what happens at them.

## 5. Growth and way out

What breaks first at ten times the load, and the next step.

## Sign-off

Approved by: ____________ (owner only)   Date: ______
