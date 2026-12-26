# dotfiles

Convention-over-configuration symlink manager. Drop a directory in the repo
and it gets symlinked to `~/.config/<name>`. Need different behavior? Add a
`.config.toml`.

## Usage

```sh
make install                    # install all
make install DIRS=nvim          # install one config unit
make status                     # check symlink health
make uninstall                  # remove all managed symlinks
make macos                      # apply macOS defaults
make brew                       # install packages from Brewfile
```

The installer can also be run directly:

```sh
python3 install.py install [dir...]
python3 install.py status
python3 install.py uninstall
```

## How it works

Each top-level directory is a config unit. By default, the entire directory
gets symlinked to `~/.config/<name>`:

```
ghostty/     ->  ~/.config/ghostty
nvim/        ->  ~/.config/nvim
```

### Overrides with `.config.toml`

Add a `.config.toml` inside any directory to customize behavior.

**Custom target** -- symlink the whole directory somewhere else:

```toml
target = "~/.claude"
```

**Skip entirely:**

```toml
skip = true
```

**Dependencies** -- install other config units first:

```toml
depends = ["jj-git-prompt"]
```

Dependencies are transitive, installed only once, and checked for missing units
and cycles before installation starts.

**Explicit links** -- symlink individual files instead of the whole directory:

```toml
[[links]]
src = "settings.json"
dst = "~/.claude/settings.json"

[[links]]
src = "scdaemon.conf"
dst = "~/.gnupg/scdaemon.conf"
optional = true  # skip silently if src doesn't exist
```

**Glob expansion** -- `*` in `src` expands to matching files, `<name>` in
`dst` substitutes the filename:

```toml
[[links]]
src = "*"
dst = "~/.<name>"
exclude = ["*.bak"]  # optional name globs to skip
```

**Pre-create directories** (with optional permissions):

```toml
[[dirs]]
path = "~/.gnupg"
mode = "0700"
```

**Download files if missing:**

```toml
[[downloads]]
url = "https://example.com/tool-<os>-<arch>"
dst = "~/.local/bin/tool"
mode = "0755"  # optional; defaults to 0755
os = "darwin"  # optional
```

`<os>` expands to `darwin`, `linux`, or `windows`; `<arch>` expands to
`amd64` or `arm64`. Existing destination files are left unchanged. Downloads
are checked by `status` but are not recorded in the manifest or removed by
`uninstall`; delete a destination file to download it again.

**Git repositories** -- clone a repository to a destination and check out a
branch, tag, or commit SHA:

```toml
[[repositories]]
url = "https://github.com/example/tool.git"
dst = "~/.local/share/tool"
ref = "v1.2.3"
```

On subsequent installs, the origin is fetched again. Remote branches are
checked out as local branches and updated with a fast-forward-only merge; tags
and commit SHAs are checked out detached. Existing repositories must be at the
configured work-tree root and have an exact matching `origin` URL. The
installer does not discard local changes or divergent commits.

Repositories are checked by `status`, but are not recorded in the manifest or
removed by `uninstall`. If a tag and remote branch have the same name, the
branch takes precedence.

**Watch directories** -- warn about files in a destination directory that are
not managed by this repo (checked during `install` and `status`). Useful for
directories whose contents are linked individually, where a file created
directly in the destination would silently escape management:

```toml
[[watch]]
path = "~/.pi/agent/extensions"
ignore = ["*.local.*"]  # optional globs to tolerate
```

**Append lines to existing files** -- idempotently append a line to the end of
a file without replacing it:

```toml
[[append]]
src = "XCompose"
dst = "~/.XCompose"
line = 'include "<src>"'
distros = ["omarchy"]
```

When `src` is set, `<src>` expands to its resolved absolute path. Existing
content is preserved, duplicate lines are skipped, `status` verifies the line is
present, and `uninstall` removes only the appended line.

**Post-install commands:**

```toml
[[run]]
cmd = "go build -o \"$HOME/bin/nu\" ./cmd/startnu"
cwd = "startnu"
```

### OS and distro filtering

Links, downloads, appends, and run commands can be restricted to an OS (`linux`,
`darwin`, `windows`). Unmatched entries are skipped. Defining links, appends,
downloads, or repositories disables the default `~/.config/<name>` symlink even
if none are active.

```toml
[[links]]
src = "config"
dst = "~/.config/nushell"

[[links]]
src = "config"
dst = "~/Library/Application Support/nushell"
os = "darwin"
```

Links, appends, and run commands can also filter by Linux distribution using
`distros` and `exclude_distros` (matched case-insensitively against `ID` in
`/etc/os-release`, with Omarchy also detected via `/usr/share/omarchy`,
`~/.local/share/omarchy`, or `$OMARCHY_PATH`). Distro-specific links take
priority over OS and universal links, while host-specific links take priority
over distro links:

```toml
[[links]]
src = "config.omarchy"
dst = "~/.config/ghostty/config"
distros = ["omarchy"]

[[links]]
src = "config"
dst = "~/.config/ghostty/config"
```

### Host filtering

Links, appends, and run commands can target specific hostnames. Host-specific
entries take priority over distro, OS, and universal entries -- if a
host-matched link targets the same destination as another link, the host-matched
one wins.

```toml
[[links]]
src = "config"
dst = "~/.config/ghostty/config"

[[links]]
src = "config.work"
dst = "~/.config/ghostty/config"
hosts = ["callisto"]
```

On host `callisto`, the second link replaces the first (same `dst`). On all
other hosts, the first link applies.

### Host groups

The optional repo-root `.config.toml` defines groups shared by all config units:

```toml
[host_groups]
work = ["troy-laptop", "abed-desktop"]
```

A name prefixed with `@` expands to the group's hostnames in link `hosts`, link
`exclude_hosts`, and run-command `hosts` lists:

```toml
[[links]]
src = "settings-work.json"
dst = "~/.config/example/settings.json"
hosts = ["@work"]

[[links]]
src = "personal.json"
dst = "~/.config/example/personal.json"
exclude_hosts = ["@work"]

[[run]]
cmd = "echo work setup"
hosts = ["@work", "jeff-laptop"]
```

Group names and hostname matching are case-insensitive. A hostname can belong
to multiple groups. Bare names remain literal hostnames, so `"work"` and
`"@work"` mean different things. Full hostnames must be listed explicitly;
`"troy-laptop"` and `"troy-laptop.local"` are separate entries.

Groups must contain a non-empty list of literal hostnames. Nested groups,
unknown references, and group names that differ only by case are errors.
Group names cannot be empty or start with `@`.

Group-based links have the same priority as literal hostname-based links.
When matching links have equal priority and the same destination, the last
entry wins. Without a repo-root `.config.toml`, literal host filters work as
before, but group references are errors.
