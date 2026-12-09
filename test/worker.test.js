// SPDX-License-Identifier: Apache-2.0
// SPDX-FileCopyrightText: The Pumi Authors

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import worker from "../src/worker.js";

// A stand-in for the static assets binding: it answers every request with
// the path it was asked for, so a test can tell that the Worker passed the
// request on.
const env = {
  ASSETS: {
    async fetch(request) {
      return new Response(`asset ${new URL(request.url).pathname}`, { status: 200 });
    },
  },
};

const get = (path) => worker.fetch(new Request(`https://getpumi.dev${path}`), env);

for (const repo of ["pumi", "adapter-claude-code", "adapter-codex", "adapter-openspec", "adapter-lizard", "adapter-github"]) {
  test(`go get of ${repo} gets its go-import tag`, async () => {
    const res = await get(`/${repo}?go-get=1`);
    assert.equal(res.status, 200);
    assert.match(res.headers.get("content-type"), /^text\/html/);
    assert.match(
      await res.text(),
      new RegExp(`<meta name="go-import" content="getpumi.dev/${repo} git https://github.com/getpumi/${repo}">`),
    );
  });
}

test("go get of a package inside a module gets the module's go-import tag", async () => {
  const res = await get("/pumi/api/gen?go-get=1");
  assert.equal(res.status, 200);
  assert.match(await res.text(), /content="getpumi.dev\/pumi git https:\/\/github.com\/getpumi\/pumi"/);
});

test("a visit to a module path redirects to its documentation", async () => {
  const res = await get("/pumi/api");
  assert.equal(res.status, 302);
  assert.equal(res.headers.get("location"), "https://pkg.go.dev/getpumi.dev/pumi/api");
});

test("the home page comes from the static assets", async () => {
  const res = await get("/");
  assert.equal(await res.text(), "asset /");
});

test("a page of the site comes from the static assets", async () => {
  const res = await get("/features");
  assert.equal(await res.text(), "asset /features");
});

test("go get of a path that is not a module goes to the static assets", async () => {
  const res = await get("/features?go-get=1");
  assert.equal(await res.text(), "asset /features");
});

test("a name that only starts like a module is not a module", async () => {
  const res = await get("/pumi-other?go-get=1");
  assert.equal(await res.text(), "asset /pumi-other");
});

test("a visit to a module path with go-get set to another value redirects", async () => {
  for (const query of ["?go-get=0", "?go-get="]) {
    const res = await get(`/pumi${query}`);
    assert.equal(res.status, 302);
  }
});

test("the go-import page says it is html in utf-8", async () => {
  const res = await get("/pumi?go-get=1");
  assert.equal(res.headers.get("content-type"), "text/html; charset=utf-8");
});

// The Worker keeps a Go module path from reaching the static assets only
// when the Worker runs before the assets are looked up.
test("wrangler.jsonc runs the Worker before the static assets", async () => {
  const text = await readFile(new URL("../wrangler.jsonc", import.meta.url), "utf8");
  const config = JSON.parse(text.replace(/^\s*\/\/.*$/gm, ""));
  assert.equal(config.assets.run_worker_first, true);
});

// The pages for architects and leads became perspectives of the story
// page, so their old addresses open it with that perspective chosen.
for (const [path, as] of [["/architects", "architect"], ["/leads", "lead"], ["/architects.html", "architect"], ["/leads/", "lead"]]) {
  test(`${path} redirects to the story as the ${as}`, async () => {
    const res = await get(path);
    assert.equal(res.status, 301);
    assert.equal(res.headers.get("location"), `https://getpumi.dev/story?as=${as}`);
  });
}
