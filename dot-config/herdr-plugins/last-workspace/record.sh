#!/usr/bin/env bash
# workspace.focused hook: keep the current and previous workspace ids in the
# plugin state dir so bin/herdr-last-workspace can toggle between them.
ws=$(jq -r '.data.workspace_id // empty' <<<"$HERDR_PLUGIN_EVENT_JSON")
[ -n "$ws" ] || exit 0
dir="$HERDR_PLUGIN_STATE_DIR"
cur=$(cat "$dir/current" 2>/dev/null)
[ "$ws" = "$cur" ] && exit 0
[ -n "$cur" ] && printf '%s\n' "$cur" > "$dir/previous"
printf '%s\n' "$ws" > "$dir/current"
