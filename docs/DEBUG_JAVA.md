# Debugging Java Commands

## Setup

1. **Stop** the current debug session
2. **Press F5** to restart with new logging
3. **Open Debug Console** in the main VSCode window (View → Debug Console)

## Test Case: "Add final modifier"

### Step 1: Create test file
Create `Test.java`:
```java
public class Test {
    String name;
}
```

### Step 2: Test the command
1. Place cursor on the word `String` (not after it, ON it)
2. Type `.` (or press Ctrl+Space)
3. Look for "Add 'final' modifier" in the completion menu
4. Select it

### Step 3: Check Debug Console
You should see output like:
```
=== Executing action ===
Title: Add 'final' modifier
Has edit: YES/NO
Has command: YES/NO
Applying workspace edit from action
Workspace edit applied: true/false
Executing command: ...
Command arguments: ...
Command executed successfully
=== Action execution complete ===
```

## What to Look For

### If "Has edit: NO" and "Has command: NO"
- The action is malformed or incomplete
- This is a bug in how we're capturing the action

### If "Has edit: YES" but nothing happens
- The workspace edit might be empty or invalid
- Check if "Workspace edit applied: false"

### If "Has command: YES" but nothing happens
- Check the command name and arguments
- The command might be failing silently
- Look for "Command execution failed" error

### If "Command execution failed"
- The error message will tell us what went wrong
- Common issues:
  - Wrong arguments
  - Command expects different context
  - Command needs the cursor in a specific position

## Test Case: "Add Javadoc"

### Step 1: Create test file
```java
public class Test {
    public void myMethod() {
    }
}
```

### Step 2: Test
1. Place cursor on `myMethod` (the method name)
2. Type `.`
3. Look for "Add Javadoc" or similar
4. Select it
5. Check Debug Console

## Other Commands to Test

### Generate Getters/Setters
```java
public class Test {
    private String name;
    private int age;
}
```
- Cursor inside the class (not on a specific field)
- Type `.`
- Look for "Generate Getters and Setters"

### Extract Method
```java
public class Test {
    public void test() {
        int x = 5;
        int y = 10;
        int z = x + y;  // Select this line, type '.'
    }
}
```

## What to Report

For each command that doesn't work, report:
1. The exact command name
2. The Debug Console output (copy the entire "=== Executing action ===" block)
3. What you expected to happen
4. What actually happened

## Common Patterns

### Pattern 1: Command only (no edit)
```
Has edit: NO
Has command: YES
Executing command: java.action.organizeImports
```
→ Should work if command exists

### Pattern 2: Edit only (no command)
```
Has edit: YES
Has command: NO
Applying workspace edit from action
```
→ Should work if edit is valid

### Pattern 3: Both edit and command
```
Has edit: YES
Has command: YES
Applying workspace edit from action
Executing command: ...
```
→ Both should execute in sequence

### Pattern 4: Neither (broken)
```
Has edit: NO
Has command: NO
```
→ This is a problem - the action is incomplete
