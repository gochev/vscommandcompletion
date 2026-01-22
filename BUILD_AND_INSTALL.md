# Quick Build and Install Guide

## For Testing on Your Own VSCode/Cursor

### Step 1: Install vsce (one-time setup)

```bash
npm install -g @vscode/vsce
```

### Step 2: Build the extension

```bash
# Make sure you're in the project directory
cd /Users/naydengochev/Projects/vscommandcompletion

# Install dependencies (if not done already)
npm install

# Compile TypeScript
npm run compile

# Package the extension
vsce package
```

This creates a file like `command-completion-0.1.0.vsix`

### Step 3: Install in VSCode/Cursor

1. Open VSCode or Cursor
2. Press `Cmd+Shift+P` (Mac) or `Ctrl+Shift+P` (Windows/Linux)
3. Type: "Extensions: Install from VSIX"
4. Select the `.vsix` file you just created
5. Click "Install"
6. Reload the window when prompted

### Step 4: Test it!

1. Open a Java, TypeScript, or any code file
2. Type some code
3. Type `.` after a variable or in a class
4. See the commands in the autocomplete menu!

## Updating After Changes

If you make changes to the code:

```bash
# Recompile
npm run compile

# Rebuild the package
vsce package

# Uninstall old version first (in VSCode/Cursor)
# Then install the new .vsix file
```

## Quick Test Without Installing

```bash
# Open the project in VSCode/Cursor
# Press F5 to launch Extension Development Host
# Test in the new window that opens
```

This is faster for quick testing but doesn't persist after closing.

## Troubleshooting

### "vsce: command not found"
```bash
npm install -g @vscode/vsce
```

### "Missing publisher name" when packaging
This is OK for local testing. The .vsix file will still work.

### Extension not working after install
1. Reload the window: `Cmd+Shift+P` → "Developer: Reload Window"
2. Check if extension is enabled: Extensions view → Search for "Command Completion"
3. Check the Output panel: View → Output → Select "Extension Host"
