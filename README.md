<!-- SPDX-License-Identifier: Apache-2.0 -->
<!-- SPDX-FileCopyrightText: The Pumi Authors -->

# getpumi.dev

The website of [Pumi](https://github.com/getpumi/pumi) and the Go vanity import paths under `getpumi.dev`.

One Cloudflare Worker, `go-vanity`, serves the domain:

- `src/worker.js` answers the Go module paths. For a repository in its `repos` list, `getpumi.dev/<repo>/...?go-get=1` gets the `go-import` tag for `github.com/getpumi/<repo>`, and a visit without `go-get=1` redirects to the package's documentation on pkg.go.dev. Add each new Go module's repository to `repos`.
- Every other request is served from the static pages in `public/`. A page `public/<name>.html` is served at `/<name>`, and a path with no page gets `public/404.html`.

Cloudflare's Workers Builds deploys the Worker on each push to `main`; `wrangler.jsonc` is its configuration, and its `name` must match the Worker in the dashboard.

## Commands

- `npm ci` installs the pinned Wrangler.
- `npm test` runs the Worker's tests with Node's test runner.
- `npx wrangler dev` serves the site and the module paths at `http://localhost:8787`.
- `npx wrangler deploy --dry-run` checks the configuration without deploying. CI runs it with the tests.
