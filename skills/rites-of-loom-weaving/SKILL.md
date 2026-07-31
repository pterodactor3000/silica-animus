---
name: rites-of-loom-weaving
alias: rites-of-context-initialization
description: Initialize the project context structure by scaffolding context/changes, context/archive, and context/foundation with their universal README.md files when absent. Use when the user asks to initialize context, scaffold workflow documentation directories, set up change tracking, or invokes rites-of-loom-weaving.
---

# Rites of Loom Weaving

Scaffold the project context skeleton:

```text
context/
├── changes/
│   └── README.md
├── archive/
│   └── README.md
└── foundation/
    └── README.md
```

This rite is idempotent. Each directory and README is created only when absent. Never overwrite, rename, or modify existing content.

## Process

### 1. Weave the changes thread

Ensure `context/changes/` exists.

If `context/changes/README.md` is absent, create it with:

```markdown
# Changes

In-flight changes. One folder per change at `context/changes/<change-id>/`, identified by a `change.md` identity file. Holds research, framing, planning, reviews, and other change-scoped artifacts.

When a change is complete, move it under `context/archive/`.
```

### 2. Weave the archive thread

Ensure `context/archive/` exists.

If `context/archive/README.md` is absent, create it with:

```markdown
# Archive

Completed changes. Folders move here from `context/changes/` when work concludes. Read-only by convention. Active workflows must not write here.
```

### 3. Weave the foundation thread

Ensure `context/foundation/` exists.

If `context/foundation/README.md` is absent, create it with:

```markdown
# Foundation Docs

Cross-change living documents. Each project uses the foundation documents it needs, such as product requirements, roadmap, glossary, technical decisions, and testing strategy.

## Update convention

Edit foundation documents in place as knowledge evolves. Do not create dated copies for incremental changes.

## Archive convention

When a foundation document is fully superseded, move it to `context/foundation/archive/YYYY-MM-DD-<document>.md` and write its replacement at the original path.

## Boundary

Do not put change-scoped work here. Research, plans, and reviews that belong to one change live under `context/changes/<change-id>/`. Foundation documents outlive individual changes.
```

### 4. Report the weave

Report all six artifacts, using `created` or `present` for each:

```text
// [LOOM WEAVING: CONTEXT MANIFEST] //
context/changes/                [created|present]
context/changes/README.md       [created|present]
context/archive/                [created|present]
context/archive/README.md       [created|present]
context/foundation/             [created|present]
context/foundation/README.md    [created|present]
```

Then state:

- `context/changes/` holds active, change-specific work.
- `context/archive/` holds completed change records.
- `context/foundation/` holds living documents shared across changes.

Stop after the report. Do not invoke another workflow automatically.

## Binding rules

1. Create parent directories as needed.
2. Treat all six artifacts independently. A partial structure receives only its missing pieces.
3. Existing files always remain byte-for-byte unchanged.
4. Do not scaffold additional files. Their owning workflows create them when needed.
