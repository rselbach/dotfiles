if [[ -x "${HOME}/.local/bin/mise" ]]; then
  _mise_init=''
  if ! _mise_init="$("${HOME}/.local/bin/mise" activate zsh)"; then
    printf '%s\n' 'mise: failed to generate Zsh activation' >&2
  elif ! eval "${_mise_init}"; then
    printf '%s\n' 'mise: failed to evaluate Zsh activation' >&2
  fi
  unset _mise_init
fi

mup() {
  MISE_MINIMUM_RELEASE_AGE=0 mise up
}
