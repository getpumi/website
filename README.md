<!-- SPDX-License-Identifier: Apache-2.0 -->
<!-- SPDX-FileCopyrightText: The Pumi Authors -->

# getpumi.dev

The Go vanity import paths under `getpumi.dev`, and the redirect of every other address to [form31.dev](https://form31.dev). Pumi is now Form 31, whose website is a repository of its own.

One Cloudflare Worker, `go-vanity`, serves the domain:

- `src/worker.js` answers the Go module paths. For a repository in its `repos` list, `getpumi.dev/<repo>/...?go-get=1` gets the `go-import` tag for `github.com/getpumi/<repo>`, and a visit without `go-get=1` redirects to the package's documentation on pkg.go.dev. Add each new Go module's repository to `repos`.
- Every other request redirects to `https://form31.dev/`. The pages that were here are in the history, up to commit `1089844`.

Cloudflare's Workers Builds deploys the Worker on each push to `main`; `wrangler.jsonc` is its configuration, and its `name` must match the Worker in the dashboard.

## Commands

- `npm ci` installs the pinned Wrangler.
- `npm test` runs the Worker's tests with Node's test runner.
- `npx wrangler dev` serves the redirects and the module paths at `http://localhost:8787`.
- `npx wrangler deploy --dry-run` checks the configuration without deploying. CI runs it with the tests.
