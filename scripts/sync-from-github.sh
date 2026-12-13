#!/usr/bin/env bash
set -euo pipefail

# Pulls latest updates from GitHub into the current local branch
# without ever pushing or modifying the remote repository.
# Usage: ./scripts/sync-from-github.sh [branch] [remote]

REMOTE="${2:-origin}"

if ! git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  echo "Error: Current directory is not a Git repository." >&2
  exit 1
fi

# Always operate from the repository root so stashing/cleaning untracked
# subdirectories never deletes the shell's current working directory.
REPO_ROOT="$(git rev-parse --show-toplevel)"
cd "$REPO_ROOT"

if ! git remote get-url "$REMOTE" >/dev/null 2>&1; then
  echo "Error: Remote '$REMOTE' is not configured." >&2
  exit 1
fi

CURRENT_BRANCH="$(git rev-parse --abbrev-ref HEAD)"
if [[ "$CURRENT_BRANCH" == "HEAD" ]]; then
  echo "Error: Detached HEAD detected. Switch to a branch first." >&2
  exit 1
fi

TARGET_BRANCH="${1:-$CURRENT_BRANCH}"

echo "Fetching latest changes from '$REMOTE/$TARGET_BRANCH'..."
git fetch "$REMOTE" "$TARGET_BRANCH" --prune

if ! git show-ref --verify --quiet "refs/remotes/$REMOTE/$TARGET_BRANCH"; then
  echo "Error: Branch '$TARGET_BRANCH' was not found on remote '$REMOTE'." >&2
  exit 1
fi

STASHED=0
STASH_MSG=""
if [[ -n "$(git status --porcelain)" ]]; then
  STASH_MSG="auto-sync-$(date +%Y%m%d-%H%M%S)"
  echo "Saving local uncommitted changes to stash ($STASH_MSG)..."
  git stash push --include-untracked -m "$STASH_MSG"
  STASHED=1
fi

echo "Updating local branch '$CURRENT_BRANCH' from '$REMOTE/$TARGET_BRANCH'..."
if ! git pull --rebase "$REMOTE" "$TARGET_BRANCH"; then
  GIT_DIR="$(git rev-parse --git-dir)"
  if [[ -d "$GIT_DIR/rebase-merge" || -d "$GIT_DIR/rebase-apply" ]]; then
    echo "Rebase conflict occurred. Resolve conflicts, then run 'git rebase --continue' (or 'git rebase --abort')." >&2
  else
    echo "Error: 'git pull --rebase' failed." >&2
  fi
  if [[ "$STASHED" -eq 1 ]]; then
    echo "Note: Your uncommitted changes are safely stored in stash ($STASH_MSG)." >&2
  fi
  exit 1
fi

if [[ "$STASHED" -eq 1 ]]; then
  echo "Restoring local uncommitted changes..."
  if ! git stash pop; then
    echo "Conflict while restoring stashed changes. Your changes are still saved in stash; resolve conflicts manually." >&2
    exit 1
  fi
fi

echo "Local branch '$CURRENT_BRANCH' is now up to date with '$REMOTE/$TARGET_BRANCH' (GitHub was not modified)."
