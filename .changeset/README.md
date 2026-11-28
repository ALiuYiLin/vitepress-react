# Changesets

This folder holds the [changesets](https://github.com/changesets/changesets) that
describe upcoming releases of `vitepress-react`. Changesets — not the
git history — owns the `version` field and `CHANGELOG.md`.

## Everyday commands

- `pnpm changeset` — record a change (pick the bump type, write a summary). The
  summary becomes the changelog entry.
- `pnpm changeset:status` — dry check: which packages would be bumped, and to
  which version, without touching any file.
- `pnpm changeset:version` — consume pending changesets: bump `version` in
  `package.json`, prepend a changelog entry, and delete the consumed
  `.changeset/*.md` files. Normally run by the release workflow or
  `pnpm release`.
- `pnpm changeset:publish` — publish the current `package.json` version and
  create the matching git tag. The dist-tag is `latest` (`publishConfig.tag`).
