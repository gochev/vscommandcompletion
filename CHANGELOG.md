# Changelog

All notable changes to the "Command Completion" extension will be documented in this file.

## [0.1.0] - 2026-01-22

### Added
- Initial release
- Postfix completion for IDE commands via `.` trigger
- Support for refactoring commands (Generate Constructors, Getters/Setters, etc.)
- Support for navigation commands (Go to Definition, Find References, etc.)
- Support for quick fixes with command implementations
- Smart filtering of lazy actions that don't work
- Automatic dot removal when executing commands
- Multi-language support (Java, TypeScript, JavaScript, Python, Go, etc.)

### Features
- Commands appear after normal autocomplete suggestions
- Works with multiple dots (`.`, `..`, `...`)
- Comprehensive logging for debugging
- Graceful handling of actions that require user interaction

### Known Limitations
- Some language server actions (Add Javadoc, Organize Imports, Sort Members) are filtered out as they cannot be automated
- Auto-trigger on `.` may require VSCode settings adjustment (see README)

## [Unreleased]

### Planned Features
- Custom postfix templates (e.g., `.var`, `.for`, `.if`)
- Configuration options for filtering commands
- Support for more language-specific actions
- Icon for the extension
- Screenshots and demo GIF

---

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).
