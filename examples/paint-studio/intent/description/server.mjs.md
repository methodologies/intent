---
{"id":"description:server-mjs"}
---
# The development server supplies five assets

`server.mjs` serves Pigment's page, three scripts and stylesheet.
It listens on all interfaces at `0.0.0.0:4380`.

## How it works

Node parses the request URL. The server looks up the normalized
pathname in a fixed map. A query string has no effect. The root
serves `index.html`. The other paths are `/app.js`, `/model.js`,
`/render.js` and `/style.css`.

Each request reads the mapped file under `src/` beside the server module.
A successful response sets the content type, `Cache-Control: no-store`
and `X-Content-Type-Options: nosniff`. An unknown pathname returns
404. A mapped file that cannot be read returns 500.

## Why it is shaped this way

The page needs only static assets. Drawing, storage and export take
place in the browser. The server has no artwork store or upload route.

## What callers rely on

A file added to `src/` needs a map entry to be served. Reloading the
page requests the files again. A startup or port error stops the Node
process.

### Check fixed-routes

**Claim.** Only the five mapped pathnames serve files. Every other
normalized pathname returns 404.

**Fails when.** An unmapped pathname serves a file or a mapped route
reads a different asset.

**Evidence.** Request all five assets and compare each response with
its source. Check the same mapping with a query string. Request
unmapped paths and verify 404. Classify each request by the pathname
that Node hands to the map.

**Limits.** These requests cover a running server with all assets
present. They leave startup failures and missing assets open.

**Applied by.** test

## Relations

- follows blueprint:one-plain-document-model-owns

## Read against

- server.mjs sha256:6f72c1ab7d7a8e08
- blueprint:one-plain-document-model-owns sha256:32b08525d16988e7
