# Changelog

All notable changes to the "Command Completion" extension will be documented in this file.

## [0.2.0] - 2026-01-22

### Performance Improvements
- **Non-blocking completion provider** - No longer blocks other autocomplete providers
- **Smart caching** - 2-second cache for repeated completions at same position
- **Timeout protection** - 1s timeout for code actions, 500ms for navigation commands
- **Parallel fetching** - Navigation commands now fetch simultaneously (4x faster)
- **Cancellation support** - Stops processing when user continues typing
- **Optimized for Dart/Flutter** - Works smoothly even with slow language servers

### Changed
- Commands now appear after normal autocomplete suggestions (non-blocking)
- Improved performance especially noticeable in large Dart/Flutter projects
- Reduced logging verbosity for better performance

## [0.1.0] - 2026-01-22

### Added
- Initial release
- Postfix completion for IDE commands via `.` trigger
- Support for refactoring commands (Generate Constructors, Getters/Setters, etc.)
- Support for navigation commands (Go to Definition, Find References, etc.)
- Support for quick fixes with command implementations
- Smart filtering of lazy actions that don't work
- Automatic dot removal when executing commands
- Multi-language support (Java, TypeScript, JavaScript, Python, Go, Dart, etc.)

### Performance
- Non-blocking completion provider (doesn't block other autocomplete)
- 2-second cache for repeated completions at same position
- 1-second timeout for code actions
- 500ms timeout for navigation commands
- Parallel fetching of navigation providers (4x faster)
- Cancellation support to stop processing when user continues typing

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
