# Changesets

This folder holds the [changesets](https://github.com/changesets/changesets) that
describe upcoming releases of `vitepress-react`. Changesets — not the
git history — owns the `version` field and `CHANGELOG.md`.

## Everyday commands

- `pnpm changeset` — record a change (pick the bump type, write a summary). The
  summary becomes the changelog entry.
- `pnpm changeset:status` — dry check: which packages would be bumped, and to
  which version, without touching any file.
- `pnpm changeset:version` — consume the pending changesets: bump `version` in
  `package.json`, prepend a changelog entry, and **delete the consumed
  `.changeset/*.md` files**. Rarely needed by hand — the release script below
  runs it for you.
- `pnpm changeset:publish` — publish whatever `package.json` currently holds and
  create the matching git tag. The dist-tag is `latest` (`publishConfig.tag`).

## 发布正式版：`pnpm release`

The one-command release. It runs, in order:

```sh
pnpm changeset:version       # 2.0.0 -> 2.0.1 (或按 changeset 的 bump 类型) + changelog
pnpm build                   # publishing does not build: dist/ is shipped as-is
git add package.json CHANGELOG.md THIRD-PARTY-NOTICES.md .changeset
git commit -m "chore: release"
pnpm changeset:publish       # uses publishConfig.tag = latest
git push origin HEAD --tags
```

版本号是普通的 `x.y.z`，没有预发布后缀（不再使用 changesets 的 pre/alpha
模式）。`publishConfig.tag` 固定为 `latest`，所以发布时不带 `--tag` 就是正式版。

### Changeset 文件什么时候被删除

`changeset version` 消费 changeset 时会把对应的 `.changeset/*.md` 一并删除，
这个删除应该和版本号 / CHANGELOG 出现在**同一个 release 提交**里。所以：

- release 之后 `.changeset/` 只剩 `README.md` 和 `config.json` 才是正常的；
- 如果 `.changeset/` 里还留着已经发布的 changeset，说明 `changeset version`
  没有跑（或跑了但没提交 / 提交没进当前分支）；
- 只跑 `changeset publish` 或 `npm publish` 不会删除任何 changeset 文件。

### Recovering from a failure halfway

```sh
# publishing failed after the release commit was created — the commit already
# carries the new version and changelog entry
pnpm changeset:publish
git push origin HEAD --tags

# abandon the half-finished release instead
git reset --hard HEAD~1
```

## Notes

- Keep `# Changelog` as the first line of `CHANGELOG.md`. Changesets prepends a
  new entry only when the file does not start with a version heading
  (`/^#{1,6}\s+\d+\.\d+/`); otherwise it inserts the entry right after the first
  line, i.e. inside the oldest entry.
- `pnpm changelog` (conventional-changelog) is the older, git-history-based
  generator and writes the same `CHANGELOG.md`. Do not run it on top of a
  changesets-managed changelog.
- `commit: false` in `config.json` is intentional: changesets only rewrites files
  and the release script creates the commit explicitly, so only the release files
  can be staged by accident.
- The release chain does not run `pnpm check` (format + build + the full test
  suite). Run it before releasing when the release commit matters.
- Monorepo: private workspaces (`docs`, `__tests__/*`, `playground/*`) are never
  versioned or published — see `privatePackages` in `config.json`. The published
  package is the repository root, which is why `pnpm-workspace.yaml` lists `.`
  explicitly: changesets only sees packages matched by those globs.
