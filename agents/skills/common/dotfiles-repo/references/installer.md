# Dotfile installer reference

- Each top-level, non-hidden directory is a config unit. Hidden directories and
  directories whose names start with `__` are ignored.
- Without a `.config.toml`, a config unit is symlinked as a whole directory:
  `./<name>` -> `~/.config/<name>`.
- A `.config.toml` changes that behavior. Supported top-level keys/tables:
  - `skip = true`: do not install that directory.
  - `depends = ["..."]`: install other config units first.
  - `target = "..."`: symlink the whole directory to this destination instead
    of `~/.config/<name>`.
  - `[[links]]`: explicit per-file/per-directory links.
  - `[[append]]`: lines to idempotently append to the end of existing files.
  - `[[dirs]]`: directories to pre-create before linking.
  - `[[downloads]]`: files to download when their destinations are missing.
  - `[[repositories]]`: Git repositories to clone and check out.
  - `[[run]]`: post-install commands.
  - `[[watch]]`: destination directories to check for unmanaged files.
- Important: if any `[[links]]` are defined, the default whole-directory link is
  disabled. If all links are filtered out by OS/distro/host, nothing is linked
  for that config unit. Defining `[[append]]`, `[[downloads]]`, or
  `[[repositories]]` also disables the default link.

## Global host groups

The optional repo-root `.config.toml` defines shared hostname groups:

```toml
[host_groups]
work = ["troy-laptop", "abed-desktop"]
```

`"@work"` expands to those hostnames in `links[].hosts`,
`links[].exclude_hosts`, `append[].hosts`, `append[].exclude_hosts`,
`run[].hosts`, and `run[].exclude_hosts`. Lists can mix group references and
literal hostnames. Bare `"work"` remains a literal hostname.

- Group names and hostname matching are case-insensitive.
- A hostname can belong to multiple groups. Full hostnames, including any
  `.local` suffix, must be listed explicitly.
- Groups must contain non-empty lists of literal hostnames. Nested groups and
  unknown references are errors.
- Group names cannot be empty, start with `@`, or differ only by case.
- Group-based links have the same priority as literal hostname-based links.
  The last matching link wins when priority and destination are equal.
- Without the root file, literal host filters work as before. Group references
  are errors.

## `.config.toml` details

`[[links]]` fields:

- `src`: source file/dir. Relative paths are resolved inside the config unit;
  absolute paths, `~/...`, and `$...` are expanded as external paths.
- `dst`: destination path. `~` and environment variables are expanded.
- `os`: optional filter; values are normalized platform names like `darwin`,
  `linux`, `windows`.
- `distros`: optional allow-list of Linux distro IDs (matched case-insensitively
  against `/etc/os-release` `ID`, with Omarchy also detected via
  `/usr/share/omarchy`, `~/.local/share/omarchy`, or `$OMARCHY_PATH`).
- `exclude_distros`: optional deny-list with the same distro syntax.
- `hosts`: optional allow-list of hostnames or `@group` references; expanded
  hostnames are compared case-insensitively against `platform.node()`.
- `exclude_hosts`: optional deny-list with the same hostname and group syntax.
- `exclude`: optional list of name globs; glob matches whose basename matches
  one are skipped.
- `optional = true`: skip silently when `src` does not exist.
- `secrets = true`: render the source as a template using decrypted
  `secrets.yaml` values instead of symlinking it. Rendered files are written
  with mode `0600`.

Expansion/filtering rules:

- `src = "*"` uses `Path.glob` relative to the config unit.
- `<name>` in `dst` is replaced with the matched source basename.
- Link specificity order for the same `dst`: `hosts` > `distros` > `os` >
  universal.
- Less-specific allow filters (`distros`, `os`) only apply when no
  higher-specificity allow filter is present.

`[[append]]` fields:

- `dst`: destination file to append to; `~` and environment variables are
  expanded.
- `line`: single line to ensure is present at the end of `dst`. Cannot contain
  newlines.
- `src`: optional source file; when set, must exist and `<src>` in `line` is
  replaced with its resolved absolute path.
- `os` / `distros` / `exclude_distros` / `hosts` / `exclude_hosts`: same
  filtering behavior as links.

Appends are idempotent, refuse to modify symlinks resolving into this repo, are
checked by `status`, and are recorded in `.install-manifest.json` so `uninstall`
removes only the appended line.

`[[dirs]]` fields:

- `path`: directory to create.
- `mode`: optional octal string, for example `"0700"`.

`[[downloads]]` fields:

- `url`: source URL. `<os>` expands to `darwin`, `linux`, or `windows`; `<arch>`
  expands to `amd64` or `arm64`.
- `dst`: destination path. Existing files are left unchanged.
- `mode`: optional octal string; defaults to `"0755"`.
- `os`: optional platform filter.
- Downloads are not recorded in the manifest or removed during uninstall.

`[[repositories]]` fields:

- `url`: Git remote URL. An existing checkout must have this exact `origin` URL.
- `dst`: clone destination; `~` and environment variables are expanded.
- `ref`: branch, tag, or commit SHA to check out. Remote branches are updated
  with a fast-forward-only merge; tags and SHAs are checked out detached.

Repositories are checked by `status`, but are not recorded in the manifest or
removed during uninstall.

`[[run]]` fields:

- `cmd`: shell command run after links are created.
- `cwd`: optional working directory relative to the config unit.
- `os` / `distros` / `exclude_distros` / `hosts` / `exclude_hosts`: same
  filtering behavior as links.

`[[watch]]` fields:

- `path`: destination directory to scan during `install` and `status`.
- `ignore`: optional list of filename globs to tolerate.

An entry in a watched directory is considered managed when it is a symlink
resolving into this repo or it is the destination of an active link (covers
`secrets = true` rendered files). Anything else prints an `! unmanaged`
warning; when the directory is the target of a glob link, the warning suggests
the repo directory the file should move to.

## Install behavior to preserve

- Existing non-symlink destinations are moved to `<name>-old` before linking.
  If the `-old` path already exists, it is removed first.
- Incorrect existing symlinks are unlinked and replaced.
- `.install-manifest.json` is rewritten on each install and records symlinks,
  rendered files, appended lines, and created directories.
- `uninstall` removes recorded symlinks, rendered files, and appended lines from
  the manifest; it does not remove created directories.
