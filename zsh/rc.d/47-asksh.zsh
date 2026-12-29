if command -v asksh >/dev/null 2>&1; then
  _asksh_init=''
  if ! _asksh_init="$(asksh init zsh)"; then
    printf '%s\n' 'asksh: failed to generate Zsh initialization' >&2
  elif ! eval "${_asksh_init}"; then
    printf '%s\n' 'asksh: failed to evaluate Zsh initialization' >&2
  fi
  unset _asksh_init
fi
