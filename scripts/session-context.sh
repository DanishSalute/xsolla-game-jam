#!/usr/bin/env bash
# SessionStart hook: tells each teammate's agent what the others did since last time.
cd "${CLAUDE_PROJECT_DIR:-.}" 2>/dev/null || exit 0
git rev-parse --git-dir >/dev/null 2>&1 || exit 0
git fetch -q origin 2>/dev/null
echo "== Team sync (auto) =="
echo "Branch: $(git branch --show-current) | $(git status -sb | head -1)"
if git rev-parse -q --verify origin/main >/dev/null; then
  behind=$(git rev-list --count HEAD..origin/main 2>/dev/null)
  [ "${behind:-0}" -gt 0 ] && echo "WARNING: $behind commit(s) on origin/main you don't have. Run /jam-sync before coding."
  echo "-- Latest on origin/main:"; git log --oneline -8 origin/main
fi
echo "-- TASKS.md (doing/review):"; grep -E '\| (doing|review) \|' TASKS.md 2>/dev/null || echo "(none in progress)"
echo "-- Last decisions:"; tail -n 5 DECISIONS.md 2>/dev/null
exit 0
