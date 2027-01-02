// SPDX-License-Identifier: Apache-2.0
// SPDX-FileCopyrightText: The Pumi Authors

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import worker from "../src/worker.js";

const get = (path) => worker.fetch(new Request(`https://getpumi.dev${path}`));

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

// Pumi is now Form 31, whose site is form31.dev. The pages have no address of
// their own there yet, so each redirects to its home page, and only for now,
// so that no browser keeps the redirect once they have one.
for (const path of ["/", "/features", "/story?as=lead", "/architects", "/without-pumi", "/no-such-page", "/pumi-other"]) {
  test(`${path} redirects to the site of Form 31`, async () => {
    const res = await get(path);
    assert.equal(res.status, 302);
    assert.equal(res.headers.get("location"), "https://form31.dev/");
  });
}

test("go get of a path that is not a module gets no go-import tag", async () => {
  for (const path of ["/features?go-get=1", "/pumi-other?go-get=1"]) {
    const res = await get(path);
    assert.equal(res.status, 302);
    assert.equal(res.headers.get("location"), "https://form31.dev/");
  }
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

// Static assets would be served in place of the redirects.
test("wrangler.jsonc serves no static assets", async () => {
  const text = await readFile(new URL("../wrangler.jsonc", import.meta.url), "utf8");
  const config = JSON.parse(text.replace(/^\s*\/\/.*$/gm, ""));
  assert.equal(config.assets, undefined);
});
