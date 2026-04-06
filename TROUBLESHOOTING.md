# Troubleshooting

## Completion doesn't show automatically when typing `.`

This is likely due to VSCode/Cursor settings. Try these solutions:

### Solution 1: Check your settings.json

Add or verify these settings in your VSCode/Cursor `settings.json`:

```json
{
  "editor.quickSuggestions": {
    "other": true,
    "comments": false,
    "strings": false
  },
  "editor.suggestOnTriggerCharacters": true,
  "editor.acceptSuggestionOnCommitCharacter": true
}
```

### Solution 2: Language-specific settings

Some languages might have completion disabled. Check if you have language-specific overrides like:

```json
{
  "[typescript]": {
    "editor.quickSuggestions": {
      "other": true
    }
  }
}
```

### Solution 3: Trigger manually

If auto-trigger still doesn't work, you can always trigger manually with:
- **Windows/Linux**: `Ctrl+Space`
- **macOS**: `Cmd+Space` or `Ctrl+Space`

## Commands are being inserted as text instead of executing

This should now be fixed in the latest version. Make sure you:

1. Reload the extension development host (press `Ctrl+R` or `Cmd+R` in the extension host window)
2. Or restart the debug session (Stop and press `F5` again)

## Some commands work but others don't (e.g., "Add final modifier")

Some code actions have both workspace edits AND commands that need to be executed. The latest version handles this by:

1. First applying any workspace edit
2. Then executing any command

**To debug:**
1. Open the Debug Console (View → Debug Console in the main VSCode window)
2. Try the command
3. Look for logs like:
   - "Executing action: ..."
   - "Applying workspace edit"
   - "Executing command: ..."

If you see "Action had neither edit nor command", the action might be malformed or need special handling.

**For Java specifically:**
- Some quick fixes require the cursor to be on the exact element (e.g., on the field name, not after it)
- Try placing cursor directly on the word before typing `.`

## Extension not loading

1. Check the Output panel (View → Output)
2. Select "Extension Host" from the dropdown
3. Look for any error messages

## Commands not showing up

Make sure:
1. You're typing `.` after actual code (not in comments or strings)
2. The language server is active for your file type
3. For navigation commands, you need to be on a symbol (variable, function name, etc.)

## Testing the extension

1. Open a TypeScript or JavaScript file
2. Type some code like: `const x = 10`
3. Place cursor after `x` and type `.`
4. You should see commands in the completion menu
5. Select one - it should remove the `.` and execute the command
