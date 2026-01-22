# Quick Start Guide

## Setup (Do this once)

1. Open this project in VSCode/Cursor
2. Run: `npm install` (if not done already)
3. Run: `npm run compile`
4. Press `F5` to start debugging

## Testing (Every time)

1. **Open Debug Console** (in the MAIN VSCode window)
   - View → Debug Console
   - This shows what the extension is doing

2. **In the Extension Host window:**
   - Create a test file (e.g., `Test.java`)
   - Write some code
   - Type `.` after a variable/statement
   - Or press `Ctrl+Space` to trigger manually

3. **Check the Debug Console**
   - Should see: "Command completion triggered"
   - Should see: "Found X code actions"
   - Should see: "Action: [name] - Has edit: true/false - Has command: true/false"
   - When you select: "=== Executing action ==="

## Quick Test Code

### Java
```java
public class Test {
    String name;  // Place cursor after 'String' and type '.'
                  // Should show: "Add 'final' modifier", etc.
    
    private int age;  // Place cursor on 'age' and type '.'
                      // Should show: "Rename Symbol", "Find References"
}
```

### TypeScript
```typescript
const myVar = 10;  // Place cursor after 'myVar' and type '.'
                   // Should show: "Rename Symbol", "Go to Definition"

function test() {
    const x = 5 + 5;  // Select '5 + 5', type '.'
                      // Should show: "Extract to constant"
}
```

## What Fixed

### ✅ Commands executing instead of printing
- Set `insertText = ''` on completion items
- Commands now execute properly

### ✅ Both edit AND command execution
- Some actions (like "Add final modifier") have both a workspace edit AND a command
- Now we execute BOTH in sequence

### ⚠️ Auto-trigger on `.`
- This is a VSCode/Cursor setting issue
- Use `Ctrl+Space` to trigger manually
- Or add to your settings.json:
```json
{
  "editor.quickSuggestions": {"other": true},
  "editor.suggestOnTriggerCharacters": true
}
```

## Debugging Tips

1. **Always check Debug Console** - it tells you what's happening
2. **Restart after code changes** - Stop debug session and press F5 again
3. **Try different cursor positions** - Some actions are position-sensitive
4. **Use Ctrl+Space** - If auto-trigger doesn't work

## Next Steps

- Test with different languages (Java, TypeScript, Python)
- Test different command types (Quick Fixes, Refactorings, Navigation)
- Check Debug Console for any errors
- Report what works and what doesn't
