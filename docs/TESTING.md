# Testing Guide

## How to Test

1. **Restart the Extension**
   - Stop the current debug session
   - Press `F5` to start a new one
   - This loads the latest compiled code

2. **Open the Debug Console**
   - In the **original** VSCode window (not the extension host), go to: `View → Debug Console`
   - This shows console.log output from the extension

3. **Test in the Extension Host Window**
   - Create a Java file (e.g., `Test.java`)
   - Type some code:
   ```java
   public class Test {
       private String name;
   }
   ```

4. **Test Different Scenarios**

### Scenario 1: Quick Fixes
```java
public class Test {
    String name; // Missing access modifier
}
```
- Place cursor after `String` and type `.`
- Look for "Add 'final' modifier" or similar quick fixes
- Check Debug Console for logs

### Scenario 2: Refactorings
```java
public class Test {
    private String name;
    private int age;
}
```
- Place cursor on class name or inside class
- Type `.`
- Look for "Generate getters and setters"

### Scenario 3: Navigation
```java
public class Test {
    private String name;
    
    public String getName() {
        return name;
    }
}
```
- Place cursor on `name` variable
- Type `.`
- Look for "Go to Definition", "Find All References"

## Debugging

### Check the Debug Console

You should see logs like:
```
Command completion triggered at position: ...
Found 1 dot(s)
Found 5 code actions
Executing action: ...
```

### If Nothing Shows Up

1. **Check if completion is triggered**
   - If you don't see "Command completion triggered" in logs, the provider isn't running
   - Try `Ctrl+Space` manually

2. **Check if actions are found**
   - If you see "Found 0 code actions", the language server isn't providing actions
   - Make sure the file has actual code and errors/warnings

3. **Check if action executes**
   - If you see "Executing action" but nothing happens, check what type of action it is
   - Look for "Applying workspace edit" or "Executing command"

### Common Issues

#### "Add final modifier" doesn't work
This might be because:
1. The action has both `edit` and `command` - the new code handles this
2. The action requires the cursor to be in a specific position
3. Check Debug Console to see what's being executed

#### Auto-trigger on `.` doesn't work
This is a VSCode/Cursor setting issue:
1. Go to Settings (Cmd+,)
2. Search for "suggest on trigger"
3. Make sure "Editor: Suggest On Trigger Characters" is enabled
4. Search for "quick suggestions"
5. Make sure "Editor: Quick Suggestions" is enabled for "other"

You can also add to your user settings.json:
```json
{
  "editor.quickSuggestions": {
    "other": true
  },
  "editor.suggestOnTriggerCharacters": true
}
```

## Expected Behavior

1. Type `.` after code
2. Completion menu appears (or press Ctrl+Space)
3. Select a command
4. The `.` disappears
5. The command executes
6. Debug Console shows execution logs

## Language-Specific Notes

### Java
- Quick fixes work on errors/warnings (red/yellow squiggles)
- Refactorings work on classes, methods, fields
- "Generate getters/setters" requires being in a class with fields

### TypeScript/JavaScript
- Extract method/variable works on selected code
- Rename works on any identifier
- Quick fixes work on type errors

### Python
- Refactorings depend on the Python extension
- Quick fixes work on linting errors
