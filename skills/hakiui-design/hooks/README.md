# Check after every edit (optional, off by default)

`after-edit.mjs` runs the checker on the one file Claude Code has just written and hands findings back to Claude. It does nothing until you add it.

Add this to `.claude/settings.local.json` in your project (only you) or `.claude/settings.json` (the team). Point the path at where this skill is installed:

```json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Write|Edit|MultiEdit",
        "hooks": [
          { "type": "command", "command": "node \"$CLAUDE_PROJECT_DIR/.claude/skills/hakiui-design/hooks/after-edit.mjs\"" }
        ]
      }
    ]
  }
}
```

If the file already has `hooks`, add the entry to the existing `PostToolUse` list. Needs Node 20+. Check it with `/hooks` in Claude Code; remove the entry to turn it off.

The hook runs after the edit, so it cannot block one. It checks the whole file, so older findings in that file show up too. A declared look (`slop-look`) is honoured. Otherwise the style comes from the file or the nearest `hakiui.json`; a style set only in another file (such as the app's provider) is not seen, so set `theme.style` in `hakiui.json`.
