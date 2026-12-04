---
title: "A commit is evidence; a claim is not: seven months of building pingfyd-runtime"
date: "2026-12-04"
excerpt: "A solo, early-stage replay kernel whose constitution is frozen and whose state is derived by replay: every claim checked against the repository record."
tags: ["open-source", "pingfyd-runtime", "deterministic-replay"]
status: "published"
---

Disclosure, before anything else: I am the sole author of pingfyd-runtime. The project is early stage, and AI assistance was used throughout the work, including the drafting of this article. I checked every factual claim below against the repository itself before filing this draft. Where the record and my memory disagreed, I printed the record.

A commit is evidence; a claim is not.

That sentence is the working rule of the project, and this article follows it. The repository is public at https://github.com/ngesk2/pingfyd-runtime. Every claim below names its evidence in the same paragraph: a file in the tree, a tag, a commit count, an issue number. Where the record is silent, the article says so and moves on.

## The problem

Most applications store current state and treat the stored value as the truth. A row in a table says an order is paid. A second copy of that table, kept by another service, says the order is unpaid. Neither row carries its history, so neither row can settle the disagreement. An operator picks the copy that looks healthier and moves on, and the pick leaves no trace.

pingfyd-runtime starts from the other end. History is the record: an append-only sequence of events that is never altered after the fact. Current state is a projection computed from that history by replay. When two copies disagree, the check is mechanical. Replay both histories, hash the results, and compare. The copy whose state reproduces from its own history is the one with evidence behind it.

## What pingfyd-runtime is

pingfyd-runtime is a kernel for event-sourced systems, written in JavaScript and TypeScript. A commit service accepts events, canonicalizes each one, checks the new commit against the lineage graph, and appends it. The lineage graph is a directed acyclic graph: no artifact can be its own ancestor, and no child can carry a duplicate parent edge. State is derived by replaying the graph, and canonical hashing gives commits and derived states fingerprints that a second machine can reproduce on its own.

The repository went public on 7 May 2026, and its first commit is dated the same day. The history holds 21 commits, all of them mine. The repo topics include audit-trail, canonical-hashing, dag-validation, deterministic-replay, evidence, knowledge-graph, and replay-kernel.

## A constitution, frozen and tagged

The design rules live in CRX_CONSTITUTION.md, version CRX-CONST-KERNEL-3.5A, status FROZEN. The document carries eight axioms. The first four set the mechanics: identity is a pure function of content and declared identity law; lineage is acyclic; events are append-only; and replay is deterministic, so two independent reconstructions yield identical facts. Axiom 6 gives state its place. State is a projection of recorded events, lineage, and policy decisions, and it never overrides that substrate.

The constitution names five root authorities: Identity, Lineage, Event Recording, Replay, and Policy. Canonicalization is not a sixth. A merge note in the document folds canonicalization into Identity, as the normalization phase that runs before identity assignment. Axiom 8 is titled Witness Is Verification, Not Origin, and it defines a witness as attesting to a binding between content, identity, and constitutional context.

The freeze can be checked without trusting me. The tag constitutional-freeze-v1 points at a commit dated 8 June 2026, about a month after the first commit. Check out the tag and you get the frozen text exactly as it stood on that date. The v0.1.0 prerelease is attached to the same tag.

## Determinism, enforced by a workflow

Determinism in this repo is a set of written rules with a machine behind them. The workflow file .github/workflows/replay-integrity.yml runs on every pull request. CONTRIBUTING.md lists the rules it enforces in the replay kernel: no Date.now and no Math.random in replay or reconstruction code, because time and randomness may enter only as recorded event inputs; no process.env reads in the kernel, because configuration that affects reconstruction belongs in the recorded replay set; and no dynamic imports and no filesystem, HTTP, database, or cache libraries inside the kernel (the file names fs, axios, express, pg, and redis), because replay consumes the recorded substrate and nothing live.

The same file sets the evidence bar for a pull request: a replay proof, meaning the same state hash before and after the change or an explanation of which recorded facts change it; the commands run and their outcomes; and a statement of what the change does not do. The file puts the standard in one line: "It works" is not evidence; output is. Reviewers apply the same standard to code the workflow cannot reach.

## The docs set

The root of the repo carries README.md, CONTRIBUTING.md, SECURITY.md, and CODE_OF_CONDUCT.md. The docs folder holds ARCHITECTURE.md, ROADMAP.md, and REPLAY-CORPUS.md. SECURITY.md is a solo policy with the padding left out: it names no supported versions and promises no response time, because one person cannot honor either promise.

ARCHITECTURE.md is specific on one point. The constitution defines no tenant primitive, so tenant isolation is not a feature of this kernel. PingFyd, the project this kernel was built for, handles tenant isolation in the application layer above the kernel, and the architecture doc scopes it there. Anyone looking for a multi-tenant kernel claim in this repository will not find one, because the record does not carry one.

## What is not built yet

The gaps are part of the record, so they get a section of their own.

There is no LICENSE file in the repository. The license choice is still open, and it is tracked in public as issue #4, whose title notes that the commit-service package.json declares ISC while the repo itself carries no license file. Until that issue closes, no license grants reuse rights in this code.

Axiom 8 defines the witness. The commit service has no witness module yet, so the attestation the constitution describes is specified and unimplemented at the same time. Issue #6, the replay walkthrough, states the same gap in its own text.

There is no live demo and no hosted copy to try. The only route in is a local clone, which is the next section.

Scale is the open question. Twenty-one commits and a small replay corpus show the mechanics working at the size the project has reached. Whether the design holds against a much larger history is a question the current record cannot answer, and this article will not answer it either.

## Trying it

Clone the repository and run it on your own machine:

```bash
git clone https://github.com/ngesk2/pingfyd-runtime
cd pingfyd-runtime/kernel/commit-service
npm install
npm run dev
```

The dev script in that package starts the commit service itself (ts-node src/server.ts). The service talks to Postgres; the repository root carries a docker-compose.yml and a Dockerfile for the full stack. No account, signup, or hosted service stands between a reader and the code. Start with README.md, then read docs/ARCHITECTURE.md for the object model. The replay corpus has its own document, docs/REPLAY-CORPUS.md, and the corpus itself lives under tests/replay. Reading one commit through that corpus is the fastest route to seeing what the determinism rules buy.

## Contributing

Issues #2 through #7 carry the good first issue label, and they are real, scoped pieces of work:

- #2, tree hygiene: untrack the tool state and dependency directories (.cursor, .docker, node_modules) that the early tree committed.
- #3, a docs index linking the kernel and events module READMEs from the top-level documentation.
- #4, the LICENSE file, once the license decision is made.
- #5, documentation for the frozen object model, with a worked example.
- #6, a replay walkthrough that follows one commit through the kernel.
- #7, a project glossary built from the constitutional definitions.

CONTRIBUTING.md sets the terms for each one.

## Lessons so far

Freezing the rules early paid for itself. The tag is dated 8 June 2026, about a month after the first commit, and every design argument since then has had a short route to an answer: the eight axioms either cover the question or mark it as outside the kernel's scope.

Writing the gaps down beat working around them. SECURITY.md says what a solo project cannot promise. Issue #6 says the witness module does not exist. Each file claimed only what the tree could back at the time it landed.

A derived state that cannot be recomputed is a claim, and the repo treats it that way. The replay proof expected in every pull request exists because my own changes are the ones I trust least without a hash to compare.

The next entries in the record are already named. The license decision sits in issue #4. The witness module is specified in Axiom 8 and absent from the commit service. Both will arrive the same way everything else in this project has arrived, as commits in https://github.com/ngesk2/pingfyd-runtime, where the evidence for them will sit next to the evidence for everything claimed above.
