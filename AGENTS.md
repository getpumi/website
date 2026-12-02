<!-- SPDX-License-Identifier: Apache-2.0 -->
<!-- SPDX-FileCopyrightText: The Pumi Authors -->

# Instructions for agents

Read this file before you change anything in this repository. People who work here follow the same rules.

This repository is the website of Pumi and the Worker that serves `getpumi.dev`, including the Go vanity import paths ([0390](https://github.com/getpumi/design/blob/main/decisions/0390-website-served-by-the-go-vanity-worker.md)). The design lives in [getpumi/design](https://github.com/getpumi/design). Read its [decisions index](https://github.com/getpumi/design/blob/main/decisions/README.md) and [brand files](https://github.com/getpumi/design/tree/main/brand) before you change the site. A change that changes the design needs a decision there first. Do not rely on anything you seem to remember.

The rules of the core repository's [AGENTS.md](https://github.com/getpumi/pumi/blob/main/AGENTS.md) hold here too: test first for the Worker's code, follow-up work, dependency updates alone, the merge rule, the SPDX lines, no TODO or FIXME comments and the commit trailers. The repository has no Go code, so the core's make targets and checks do not apply.

A merge to `main` deploys the Worker to `getpumi.dev` at once. A change to `src/worker.js` can break `go get` of every Pumi module, so its tests cover each module path.

## Facts

- Cloud threads only: requests to getpumi.dev from the container fail (checked on 2026-12-02), so the live site cannot be read there; `npx wrangler dev` serves the Worker locally.
