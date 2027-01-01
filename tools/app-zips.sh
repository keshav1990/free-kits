#!/bin/bash
# Makes the zips in downloads: whole kits, and skills for the Claude app (downloads/app).
set -e
cd "$(dirname "$0")/.."
root=$PWD
rm -rf downloads
mkdir -p downloads/app
for kit in client-team email-sorter phone-receptionist reel-maker social-starter sorting-inbox what-works; do
  git archive --format=zip -o "downloads/$kit.zip" --prefix="$kit/" "HEAD:$kit"
done

work=$(mktemp -d)
pack() { (cd "$work" && zip -qr "$root/downloads/app/$1.zip" "$1"); }
git archive --prefix=social-starter/ HEAD:social-starter | tar -x -C "$work"
pack social-starter
for pair in phone-receptionist:build-receptionist sorting-inbox:sort-inbox what-works:find-what-works; do
  kit=${pair%:*} skill=${pair#*:}
  git archive --prefix="$skill/kit/" "HEAD:$kit" | tar -x -C "$work"
  mv "$work/$skill/kit/.claude/skills/$skill/SKILL.md" "$work/$skill/"
  rm -r "$work/$skill/kit/.claude"
  pack "$skill"
done

# The app takes one SKILL.md per zip, so the eight skills become pages that one skill points to.
git archive --prefix=client-team/kit/ HEAD:client-team | tar -x -C "$work"
cp tools/client-team-app.md "$work/client-team/SKILL.md"
mkdir "$work/client-team/kit/jobs"
for file in "$work"/client-team/kit/.claude/skills/*/SKILL.md; do
  mv "$file" "$work/client-team/kit/jobs/$(basename "$(dirname "$file")").md"
done
rm -r "$work/client-team/kit/.claude"
pack client-team
rm -r "$work"
