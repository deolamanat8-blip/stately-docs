# Stately docs

The [stately.ai/docs](https://stately.ai/docs) and [stately.ai/blog](https://stately.ai/blog) site: Next.js and Fumadocs, with MDX content.

## Commands

```sh
pnpm install        # also syncs external docs and builds the search index
pnpm exec next dev  # local site at http://localhost:3000
pnpm build          # the check to run before a PR; needs network access
pnpm lint           # warnings are fine; errors are not
node --test scripts/<name>.test.mjs
```

- `pnpm dev` syncs external docs and rebuilds the search index first. It needs `portless` installed globally. Without it, run `pnpm search-index` to see your edits in search.
- `pnpm docs:watch` regenerates docs when sibling clones such as `../viz` change. It does not start the site. The site reads XState v6, Agent, Graph and Test pages from the pinned commits, so uncommitted edits in those clones do not show up.
- `pnpm test:viz-layout` checks diagram embeds in a browser.
- `pnpm seo:check http://localhost:3000` checks metadata on a running site.

## Where things live

- `content/docs/**`: docs pages. `meta.json` in each folder sets the sidebar order.
- `content/blog/`: posts, one folder each. Old post URLs redirect through `lib/blog-aliases.mjs`.
- `content/components/`: components for MDX pages.
- `app/`, `lib/`, `scripts/`: the site, its helpers, and the docs sync.
- `DESIGN.md`: read it before changing the interface.

## Edit package docs in their own repo

`docs-sources.json` lists docs that come from other repositories.

- Pages for XState v6, Stately Agent, Stately Graph and Stately Test are read from the commits in `docs-sources.lock.json`. Edit them in those repositories. `pnpm docs:lock` moves every pin, and `node scripts/docs-sync.mjs --update-lock --source <package>` moves one.
- `external-docs/` holds committed snapshots of the SDK, CLI and MCP docs. The next sync overwrites edits made here. With a `../viz` clone present, `pnpm install` and `pnpm dev` refresh these files, so leave that out of unrelated PRs.

"How Sync Works" in `README.md` has the details.

## Do not edit

- `lib/search-index.json`, `lib/*.generated.ts`, `.source/` and `.cache/` are generated.
- Results on `/docs/check-machines` come from `VIZ_DIR=../viz node scripts/build-check-examples.mjs`.
