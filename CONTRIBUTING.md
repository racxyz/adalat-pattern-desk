# Contributing to Adalat Pattern Desk

Translations, reproducible bugs and corrections are welcome. You can write in English or Hindi. **GitHub issues and pull requests are public.** Use fictional examples. For a sensitive report, see [SECURITY.md](SECURITY.md).

## Correct a case

1. Open the case in the [desk](https://racxyz.github.io/adalat-pattern-desk/) and use its correction or removal control. For a new case, start in My file or the news item.
2. Identify the specific field and explain the change. For new cases, confirm that you reviewed the order or notice, or supply links from two independent outlets.
3. Review the generated issue before publishing it. Use only public, safe sources. Never include private identifiers, protected names or unredacted files.
4. The repository owner reviews outside submissions and applies the `approved` label to accept a valid change. Accepted records are stored on the verified branch.

## Build and test

Start with the [local preview](README.md#run-locally). To rebuild, use Python 3, Node.js 22 or 24 and npm. Run from the repository root in a POSIX shell or WSL.

~~~sh
npm install --no-save --package-lock=false esbuild@0.28.2
python3 src/build.py
node tools/verify.test.mjs
node --test tests/desk.test.cjs
git status --short
~~~

To tell existing users about a change, raise `version` in version.json and write what changed under `notes` in Hindi and English, then rebuild. Installed copies show those lines with an update button as soon as they open.

Edit source files first. The build regenerates the app bundle, styles in index.html, language files, desk data and service worker. Review generated changes before committing. The verification test uses a temporary Linux directory and synthetic issue events.

- For translations, start with [lang.py](src/lang.py), [lang2.py](src/lang2.py) and [angles.py](src/angles.py). Preserve placeholders and check right-to-left layout for Urdu.
- For reader rules, add a fictional example and a counterexample. Check the source page number. Avoid broad matches that treat allegations as court findings.
- Test the sample order, a narrow viewport and the language selector. In your pull request, describe the result and any untested behavior. Keep issue approvals and live data refreshes separate from code changes.

## Adapt the desk

For another country, replace Indian court directories, laws, datasets, dates and terminology with locally reviewed sources. Confirm permissions and retention policies before collecting records. Document the sample and any gaps.

Before enabling workflows on a fork, update the repository constant in src/app.js, raw data paths in src/sw.js, share links, feeds and page metadata. Search for `racxyz` and `adalat-pattern-desk` across the source and tools. Review write permissions, issue moderation and the live and verified branches. Serve the rebuilt site over HTTPS for service worker support.
