# Contributing

Developer guide for the FODMAP Overview App — a static, dependency-free
Norwegian food reference generated from data at build time.

Read these first:

- `BLUEPRINT.md` — the language-agnostic architecture (source of truth
  for page structure, behavior, and design).
- `CODEBASE.md` — maps the architecture to physical files; update it in
  the same change as any structure-affecting code.
- `docs/data-lifecycle.md` and `docs/config-guide.md` — user guides for
  maintaining the content data.
- `docs/data-format.md` and `docs/config-format.md` — technical specs of
  the item data and `data/config.json`.

## Requirements

- Node.js ≥ 20 (the build uses `import.meta.dirname`; CI runs Node 26).
- npm with the committed lockfile.

## Setup

```bash
npm ci
```

Dev dependencies only: `jsdom` (DOM emulation for tests) and `prettier`
(formatting), pinned to exact versions in `package.json`. The site itself
has no runtime dependencies, and the build uses the Node standard library
only.

## Build

```bash
./scripts/build.sh              # build into src/ (default), format, print summary
./scripts/build.sh min-mappe    # build into another directory
./scripts/build.sh --help       # full usage
```

The wrapper runs `node scripts/build/build.mjs <out-dir>`, which merges
every `data/<release>/` folder (oldest → newest) and writes three
generated files: `index.html`, `css/tokens.css`, and `css/roles.css`.
The generated files are committed: after changing `data/`, run the build
and commit the regenerated artifacts. The footer version is read from
`VERSION` at build time.

## Content editing

Edit `data/config.json` and the item files under `data/<release>/`, then
run `./scripts/build.sh` and check `src/index.html`. Follow the release
lifecycle in `docs/data-lifecycle.md` (baseline vs. delta folders) and
the config guide in `docs/config-guide.md`. Open a pull request with the
data change and the regenerated artifacts.

## Tests and formatting

```bash
npm test          # node --test over tests/*.test.js
npm run format    # prettier --write over src/ and tests/
```

Run `npm test` (not bare `node --test tests/`, which fails on Node 26).
No linter or typechecker is configured: prettier is the formatter and the
test suite is the verification gate.

## Verification scripts

```bash
npm run verify:sync              # same as ./scripts/verify-codebase-sync.sh
./scripts/verify-codebase-sync.sh
```

Checks that every physical path listed in the `CODEBASE.md` repository
tree exists on disk. Exit code 0 means all paths exist; otherwise the
missing paths are listed on stderr. Run it after structural changes and
commit the documentation sync before feature commits (AGENTS.md
synchronization protocol).

```bash
./scripts/bump-version.sh        # patch bump of VERSION (0.12.5 -> 0.12.6)
./scripts/bump-version.sh minor  # minor bump (0.12.5 -> 0.13.0)
./scripts/bump-version.sh major  # major bump (0.12.5 -> 1.0.0)
```

Bumps the `VERSION` file only; the footer picks the new version up at
the next build.

```bash
./scripts/validate-changelog.sh
```

Checks that the top `CHANGELOG.md` header (`## [x.y.z] - YYYY-MM-DD`)
matches `VERSION` and today's date. It only passes on release day — run
it during wrap-up, not in the regular loop.

## CI/CD (GitHub Actions)

- `.github/workflows/ci.yml` — on pushes to `main` and on pull requests:
  `npm ci`, `npm test`, a prettier check, and the sync verification.
- `.github/workflows/deploy-pages.yml` — on pushes to `main`: rebuilds
  the site from `data/` and deploys `src/` to GitHub Pages, so the
  published site always reflects the latest content.

## Conventions

- All artifacts in professional English, except `README.md` (Norwegian
  user documentation, per user decision) and the `docs/` user guides.
- `kebab-case` for file and directory names.
- Conventional Commits: `<type>(<scope>): <summary>`; `docs(sync):` for
  documentation synchronization.
- File size: review a file for splitting at 200 lines, split at 300
  (RULES §16); test suites, data schemas, and configuration files are
  exempt.
- One layer per file (RULES §9): pure logic, DOM wiring, and rendering
  stay in separate modules.
- Update `BLUEPRINT.md` and `CODEBASE.md` in the same change as
  architecture-affecting code, then run `npm run verify:sync`.
