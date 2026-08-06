# silica-animus

Abominable intelligence for cogitation purposes across machine spirits

## npm package

`@pterodactor3000/silica-animus` distributes team AI artifacts (Agent Skills and engineering conventions) to consumer repositories through [GitHub Packages](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-npm-registry).

### What gets installed

On `npm install`, the postinstall script copies managed content into your project:

| Artifact | Cursor | Claude Code |
| -------- | ------ | ----------- |
| Skills | `.cursor/skills/<skill-name>/` | `.claude/skills/<skill-name>/` |
| Output conventions | `.cursor/skills/conventions.md` | `.claude/skills/conventions.md` |
| Conventions | sentinel block in `AGENTS.md` | sentinel block in `CLAUDE.md` |
| Manifest | `.cursor/.silica-animus-manifest.json` | (listed in manifest) |

### Skill naming

Skill directory names use `{class}-of-{stem}`. The class prefix must match what the skill does:

| Prefix | Use when |
| ------ | -------- |
| `litany-` | Main loop is agent ↔ user dialogue (facilitation, confirmation, decision interview) |
| `hymn-` | Review or audit of codebase, plan, implementation, or project readiness |
| `rites-` | Generate or scaffold artifacts, or execute implementation |
| `prayer-` | Everything else that does not fit the classes above |
| `canticle-` | Issue-tracker and project-management workflows via MCP |

Stems may draw from official Adeptus Mechanicus liturgy titles. The class prefix still follows the table above, even when the printed liturgy type differs.

### Quote sources

Each skill opens with an initialization quote taken verbatim from official Warhammer 40,000 Adeptus Mechanicus liturgy (Codex Adeptus Mechanicus, Cult Mechanicus publications, and related lore). Skill stems often mirror the source text name (for example, `hymn-of-credo-omnissiah` uses the *Credo Omnissiah*, `rites-of-gethsemenoth` uses the *Canticles of Gethsemenoth*).

Cross-reference index: [Adeptus Mechanicus Quotes (Lexicanum)](https://wh40k.lexicanum.com/wiki/Adeptus_Mechanicus_Quotes).

Warhammer 40,000, Adeptus Mechanicus, and related terms are trademarks of Games Workshop Limited. This project is unofficial fan content and is not endorsed by Games Workshop.

### Current skills

Listed in **workflow phase order** (not by class). Class prefixes still follow the naming table above.

#### Phase 0 — Context and opportunity

- `rites-of-waking`: scaffold context directory tree
- `litany-of-war-doctrina-alpha`: map friction to build, buy, complement, or wait decisions
- `litany-of-benediction-bhinaric-of-the-omnissiah`: validate ideas with behavior-based Mom Test research

#### Phase 1 — Discover and specify

- `litany-of-pure-thought`: facilitate product discovery notes
- `rites-of-reforging`: generate PRD from notes
- `litany-of-noospheric-binding`: select greenfield tech stack
- `rites-of-engine-invocation`: scaffold selected project starter
- `hymn-of-core-scanning`: assess agent-ready stack fitness (brownfield)
- `hymn-of-clear-thought`: audit project health readiness (brownfield)
- `litany-of-sacred-priming`: research and record MVP deployment-platform decision
- `rites-of-rousing`: generate roadmap from PRD
- `rites-of-sanctified-alteration`: add roadmap slice issue
- `rites-of-bulwark-imperative`: create phased brownfield test-rollout strategy
- `rites-of-electro-traction`: generate repository-specific AGENTS.md for AI agents
- `hymn-of-credo-omnissiah`: audit AI rules artifact quality and propose fixes

#### Phase 2 — Change loop

- `rites-of-commission`: create change identity folder
- `prayer-of-unbroken-thread`: research and record evidence
- `litany-of-capacitor-alignment`: challenge framing before planning
- `rites-of-true-aim`: write implementation plan
- `hymn-of-consecration-of-a-new-machine`: review implementation plan quality
- `rites-of-ignition`: execute prepared plan phases
- `rites-of-protector-imperative`: execute plan phases test-first (red-green-refactor)
- `rites-of-vows-acquisitorius`: drive browser-level E2E plan phases with Playwright
- `rites-of-gethsemenoth`: autonomously execute approved plans under /goal
- `hymn-of-engine-commencement`: review implementation against plan
- `hymn-of-prevention-of-malfunction`: review code against conventions
- `hymn-of-primus-analyticum-infinitus`: run implementation review in CI against pull requests
- `prayer-of-iron-soul`: record recurring engineering lessons
- `rites-of-the-doctrina-augmentata`: archive a completed change

#### Phase 3 — Tracker and ops

- `canticle-of-sacred-fabrication`: sync PRD to project tracker
- `canticle-of-infomemetatric`: create issues from roadmap (optional repo mirror)
- `canticle-of-data-harvest`: report backlog status picks
- `canticle-of-cleaning`: triage and clean backlog
- `canticle-of-binary-merge`: open PR, sync tracker

Sentinel markers:

```html
<!-- BEGIN @pterodactor3000/silica-animus -->
<!-- END @pterodactor3000/silica-animus -->
```

Re-running install replaces managed blocks idempotently: no duplication.

### Consumer setup

1. Add scope mapping to the consumer repo `.npmrc` (no token in git):

   ```ini
   @pterodactor3000:registry=https://npm.pkg.github.com
   ```

2. Authenticate locally with `npm login` (or a user-level `~/.npmrc` token).

3. Install:

   ```bash
   npm install @pterodactor3000/silica-animus
   ```

### CI authentication

In GitHub Actions (or other CI), set `GH_PKG_TOKEN` to a PAT or `GITHUB_TOKEN` with `read:packages`. Configure npm before install:

```bash
echo "//npm.pkg.github.com/:_authToken=${GH_PKG_TOKEN}" >> .npmrc
npm install @pterodactor3000/silica-animus
```

Never commit `_authToken` to the repository.

### Manual install / reinstall

From a consumer project root:

```bash
npx @pterodactor3000/silica-animus
```

Or run the installer directly:

```bash
node node_modules/@pterodactor3000/silica-animus/install.js
```

### Uninstall

```bash
PROJECT_ROOT=/path/to/your/project node node_modules/@pterodactor3000/silica-animus/uninstall.js
```

Removes tracked skill directories, strips sentinel blocks from `AGENTS.md` and `CLAUDE.md`, and deletes `.cursor/.silica-animus-manifest.json`. User content outside the manifest is untouched.

### Publisher registry (this repo)

Local publish/dev uses `.npmrc`:

```ini
@pterodactor3000:registry=https://npm.pkg.github.com
```

Authenticate with `npm login` before `npm publish`.
