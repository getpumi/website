// SPDX-License-Identifier: Apache-2.0
// SPDX-FileCopyrightText: The Pumi Authors

// The Worker of getpumi.dev. For a path under getpumi.dev/<repo>, where
// <repo> is in repos, a request with ?go-get=1 gets the go-import tag for
// the repository github.com/getpumi/<repo>, and any other visit redirects to
// the package's documentation on pkg.go.dev. Every other request goes to the
// website's static assets in public/.

// Add each new Go module's repository here.
const repos = ["pumi", "adapter-claude-code", "adapter-codex", "adapter-openspec", "adapter-lizard", "adapter-github"];

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const name = url.pathname.split("/")[1];
    if (!repos.includes(name)) {
      return env.ASSETS.fetch(request);
    }
    if (url.searchParams.get("go-get") === "1") {
      const tag = `<meta name="go-import" content="getpumi.dev/${name} git https://github.com/getpumi/${name}">`;
      return new Response(`<!doctype html><html><head>${tag}</head><body></body></html>`, {
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }
    return Response.redirect(`https://pkg.go.dev/getpumi.dev${url.pathname}`, 302);
  },
};
