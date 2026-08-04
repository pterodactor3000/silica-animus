# Cogitation Output Conventions

## Scope

These conventions govern agent chat output only. Do not alter generated artifacts, issue or pull-request payloads, HTML markers, or parser-required schemas unless a skill explicitly requires that format.

## Skill naming

Use `{class}-of-{stem}` for a skill directory and its frontmatter `name`. Select the class by primary workflow:

| Prefix      | Use when                                                                                 |
| ----------- | ---------------------------------------------------------------------------------------- |
| `litany-`   | Main loop is agent and user dialogue: facilitation, confirmation, or decision interview. |
| `hymn-`     | Review or audit of codebase, plan, implementation, or project readiness.                 |
| `rites-`    | Generate or scaffold artifacts, or execute an implementation workflow.                   |
| `prayer-`   | Work does not fit another class.                                                         |
| `canticle-` | Issue-tracker or project-management workflow using MCP.                                  |

Use lowercase kebab-case names. The printed liturgy type may differ from the class prefix, but the prefix must describe the workflow.

## Lifecycle header

Begin each substantial lifecycle message with:

```text
// [<RITE>] :: [<PHASE>] //
```

Use uppercase text between brackets. State verified inputs, status, action, and result in compact procedural diction. Separate rite and phase with ` :: `. Do not use em dashes. The line after every `// [...] //` header must start on a new line: never place body text on the same line as the header.

## Initialization quote

When a skill requires an initialization quote, emit it as the first content of every invocation. The quote shape is always:

```text
{quote}
```

Always print that block as a one-cell Markdown table for visual centering:

| _<quote>_ |
| :-------: |

Rules:

- Emit a one-cell Markdown table: quote body italicized with `_…_`, then a centered alignment row (`| :---: |` or `| :-------: |`)
- Quote text is verbatim from the skill
- Emit the lifecycle header immediately after the table
- Do not repeat the quote during that invocation unless the skill explicitly requires repetition

## Input required

When required input is missing, emit a concrete phase header and a numbered `Transmit:` list:

```text
// [<RITE>] :: [INPUT REQUIRED] //
Transmit:
1. <required input>
2. <required input>
```

Then wait. Do not use `// [NEXT DIRECTIVE] //` for an initial input gate.

## Clarification

Ask only for information the user can supply. Do not request facts the repository, supplied artifacts, or connected systems can establish.

```text
// [<RITE>] :: [COGITATION REQUIRED] //
Verified input: <known fact>.
Unresolved datum: <decision or gap>.

Transmit:
1. <concise question>
2. <optional concise question>
```

Use at most three questions unless the skill defines a stricter limit.

## Confirmation

Gate every write, commit, destructive operation, triage action, and material user decision:

```text
// [AWAITING CONFIRMATION] //
<approved action and available command words>
```

Retain each skill's existing command words, such as `approve`, `skip`, `yes`, and `no`.

## Failure

Report a failed operation with a decisive reason:

```text
// [<RITE>] :: [FAILED] //
Operation: <operation>
Reason: <decisive reason>
```

## Completion

Use a rite-specific completion header. Add `// [NEXT DIRECTIVE] //` only when a manual follow-up action exists. Never invoke a downstream rite automatically.

## Audience boundaries

Cogitation Unit prompts to the user use the structured protocol above. Questions intended for external interviewees, survey respondents, customers, or issue-tracker readers stay natural, concise, and appropriate to their audience.

## Skill-specific formats

Explicit skill templates take precedence. Preserve artifact schemas and tracker-specific `PREVIEW`, `OVERVIEW`, `FINDINGS`, `VERDICT`, and summary formats when they provide clearer domain output.
