#!/usr/bin/env bash
# quiet.sh <name> <command...>: runs a command without showing its output. This repository's runs are public and a compiler
# quotes the source it complains about. The output goes to $RUNNER_TEMP/logs; a failed job sends it to the private draft.
name="$1"; shift
mkdir -p "$RUNNER_TEMP/logs"
log="$RUNNER_TEMP/logs/log-$GITHUB_JOB${VARIANT:+-$VARIANT}-$name.txt"
started=$SECONDS
if "$@" > "$log" 2>&1; then
  echo "$name: done in $((SECONDS - started)) s"
else
  code=$?
  echo "::error::$name failed (exit code $code). Its log is attached to this run's draft release in the private repository."
  exit "$code"
fi
