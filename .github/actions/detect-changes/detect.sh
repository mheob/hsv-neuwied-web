#!/usr/bin/env bash
# Prints `code=false` if a pull request or push changes documentation only, otherwise `code=true`.
# Whatever cannot be told for sure counts as code.
set -uo pipefail

# A renamed file counts with both names, so that code moved into a Markdown file stays code.
names='.filename, (.previous_filename // empty)'

if [ -n "${PR:-}" ]; then
	files=$(gh api --paginate "repos/$GITHUB_REPOSITORY/pulls/$PR/files?per_page=100" --jq ".[] | $names") || files=''
elif [ -n "${BEFORE:-}" ]; then
	files=$(gh api "repos/$GITHUB_REPOSITORY/compare/$BEFORE...$SHA" --jq ".files[] | $names") || files=''
	# The comparison lists at most 300 files.
	[ "$(grep -c . <<< "$files")" -lt 300 ] || files=''
else
	files=''
fi

if [ -n "$files" ] && ! grep -qvE '(\.md$|^docs/)' <<< "$files"; then
	echo 'code=false'
else
	echo 'code=true'
fi
