# Usage Guide

## How to Test the Extension

1. Open this project in VSCode/Cursor
2. Press `F5` to launch the Extension Development Host
3. In the new window, open any code file (TypeScript, JavaScript, Java, etc.)
4. Type some code and then type `.` after a variable, expression, or statement
5. You'll see a completion menu with available commands:
   - Quick Fixes (if there are errors/warnings)
   - Refactorings (extract method, inline, etc.)
   - Navigation commands (go to definition, find references, etc.)
6. Select a command and it will execute, automatically removing the dot(s)

## Features

### 1. Quick Fixes
Shows available quick fixes for errors and warnings at the current position.

### 2. Refactorings
Shows all available refactoring options:
- Extract method/function
- Extract variable/constant
- Inline variable/method
- Move to new file
- Rename symbol
- And more (language-specific)

### 3. Navigation Commands
Shows navigation options when on a symbol:
- Go to Definition
- Go to Type Definition
- Go to Implementation
- Find All References
- Peek Definition
- Rename Symbol

## Examples

### Example 1: Quick Fix
```typescript
const x: number = "hello";  // Type error
// Type: x.
// Shows: "Change type to 'string'" quick fix
```

### Example 2: Refactoring
```typescript
function calculate() {
  const result = 10 + 20;
  // Select "10 + 20" and type: .
  // Shows: "Extract to constant", "Extract to function", etc.
}
```

### Example 3: Navigation
```typescript
const myFunction = () => {};
// Place cursor on "myFunction" and type: .
// Shows: "Go to Definition", "Find All References", "Rename Symbol", etc.
```

## Multiple Dots
You can type multiple dots (`.`, `..`, `...`) and they will all be removed when executing a command.

## Sorting
Commands are sorted by priority:
1. Quick Fixes (most important)
2. Extract Refactorings
3. Other Refactorings
4. Source Actions
5. Navigation Commands

## Language Support
Works with all languages that have VSCode language server support:
- TypeScript/JavaScript
- Python
- Java
- C/C++
- Go
- Rust
- And many more!
