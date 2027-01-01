#!/bin/sh
# Starts and continues the separate agents that miniclaude's skills use in Pi.
#
#   agent.sh start <role> <title>   Start an agent. Its task comes from standard input.
#   agent.sh send <role> <id>       Continue an agent. The message comes from standard input.
#   agent.sh wait <id>              Wait again for an agent in Paseo.
#
# Prints the agent's final message, and then its ID as `Agent: <id>`.
#
# When this session runs in Paseo, the agent becomes a subagent of it, which the user can open,
# follow and message. Otherwise the agent is a `pi -p` process.
set -eu

fail() { echo "$1" >&2; exit 1; }

# Sets the tools and the model of a role. A role with no list of tools gets all of them.
use_role() {
  session="${PI_PROVIDER:?Run this from the bash tool in Pi}/${PI_MODEL:?Run this from the bash tool in Pi}"
  tools=read,grep,find,ls,bash
  model=$session:high
  case "$1" in
    worker) tools= model=${MINICLAUDE_WORKER_MODEL:-$session:${PI_REASONING_LEVEL:-high}} ;;
    researcher) model=${MINICLAUDE_RESEARCHER_MODEL:-${MINICLAUDE_WORKER_MODEL:-$model}} ;;
    reviewer) model=${MINICLAUDE_REVIEWER_MODEL:-$model} ;;
    checker) ;;
    read-only-checker) tools=read,grep,find,ls ;;
    *) fail "Unknown role: $1. Use worker, researcher, reviewer, checker or read-only-checker." ;;
  esac
}

read_message() {
  message=$(cat)
  [ -n "$message" ] || fail "Give the message on standard input."
}

# Paseo sets PASEO_AGENT_ID for the agents it runs.
in_paseo() {
  [ -n "${PASEO_AGENT_ID:-}" ] || return 1
  command -v paseo >/dev/null 2>&1 && return 0
  echo "The paseo command is not on PATH, so this agent does not show in Paseo." >&2
  return 1
}

run_pi() {
  set -- pi -p --session-id "$id" --model "$model" "$@"
  [ -z "$tools" ] || set -- "$@" --no-skills --no-mcp --tools "$tools"
  code=0
  printf '%s\n' "$message" | MINICLAUDE_AGENT=1 MINICLAUDE_TOOLS=$tools "$@" || code=$?
  printf '\nAgent: %s\n' "$id"
  exit "$code"
}

start_in_paseo() {
  set -- --provider pi --title "$title" --env MINICLAUDE_AGENT=1
  # Paseo has no option that limits a Pi agent's tools, so pi/extensions/limit-tools.ts does it.
  [ -z "$tools" ] || set -- "$@" --env "MINICLAUDE_TOOLS=$tools"
  case "${model##*:}" in
    off | minimal | low | medium | high | xhigh | max) set -- "$@" --model "${model%:*}" --thinking "${model##*:}" ;;
    *) set -- "$@" --model "$model" ;;
  esac
  id=$(paseo run --quiet --no-wait "$@" "$message")
}

# Stops waiting before the one-hour limit that the skills set for the bash tool.
wait_in_paseo() {
  result=$(paseo wait "$id" --timeout 55m --json) || fail "Agent: $id"
  code=1
  case "$(printf '%s\n' "$result" | sed -n 's/.*"status": *"\([a-z]*\)".*/\1/p' | head -n 1)" in
    idle) paseo logs "$id" --filter assistant_message --tail 1 && code=0 ;;
    permission) echo "The agent asks the user something in Paseo. Tell the user to answer it there, and then wait again." ;;
    timeout) echo "The agent is still working. Wait again." ;;
    *) printf '%s\n' "$result" ;;
  esac
  printf '\nAgent: %s\n' "$id"
  exit "$code"
}

case "${1:-} $#" in
  "start 3")
    use_role "$2"
    title=$3
    read_message
    if in_paseo; then
      start_in_paseo
      wait_in_paseo
    fi
    id=miniclaude-$(date +%Y%m%d-%H%M%S)-$$
    run_pi --name "$title"
    ;;
  "send 3")
    use_role "$2"
    id=$3
    read_message
    if in_paseo; then
      paseo send "$id" --no-wait --quiet --prompt "$message" >/dev/null
      wait_in_paseo
    fi
    run_pi
    ;;
  "wait 2")
    id=$2
    in_paseo || fail "Only an agent in Paseo keeps working after its command has ended."
    wait_in_paseo
    ;;
  *) fail "Usage: agent.sh start <role> <title> | send <role> <id> | wait <id>" ;;
esac
