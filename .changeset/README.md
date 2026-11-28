# Changesets

This folder holds the [changesets](https://github.com/changesets/changesets) that
describe upcoming releases of `vitepress-react`. Changesets — not the
git history — owns the `version` field and `CHANGELOG.md`.

发布只通过 GitHub Actions 的 [Release](../.github/workflows/release.yml)
workflow，本地不要执行 `changeset version` / `changeset publish`：push 带
changeset 的 PR 后，CI 会开 Version Packages PR，合并后自动发布。

## Everyday commands

- `pnpm changeset` — record a change (pick the bump type, write a summary). The
  summary becomes the changelog entry.
- `pnpm changeset:status` — dry check: which packages would be bumped, and to
  which version, without touching any file.
- `pnpm changeset:version` — consume pending changesets: bump `version` in
  `package.json`, prepend a changelog entry, and delete the consumed
  `.changeset/*.md` files. Run by the release workflow.
- `pnpm changeset:publish` — publish the current `package.json` version and
  create the matching git tag. The dist-tag is `latest` (`publishConfig.tag`).
  Run by the release workflow.
