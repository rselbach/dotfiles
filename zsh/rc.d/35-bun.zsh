[[ -o interactive ]] || return 0

if [[ -s "${BUN_INSTALL:-${HOME}/.bun}/_bun" ]]; then
  source "${BUN_INSTALL:-${HOME}/.bun}/_bun"
fi
