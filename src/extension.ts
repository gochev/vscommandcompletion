import * as vscode from 'vscode';

export function activate(context: vscode.ExtensionContext) {
  console.log('Command Completion extension is now active');

  // Register the command that will execute actions
  const executeActionCommand = vscode.commands.registerCommand(
    'commandCompletion.executeAction',
    async (action: vscode.CodeAction | vscode.Command, document: vscode.TextDocument, position: vscode.Position, dotCount: number, actionRange: vscode.Range) => {
      console.log('=== Executing action ===');
      const actionAny = action as any;
      console.log('Title:', 'title' in action ? action.title : 'N/A');
      console.log('Action keys:', Object.keys(action));
      console.log('Has edit property:', 'edit' in action);
      console.log('Has command property:', 'command' in action);
      console.log('Has kind property:', 'kind' in action);
      console.log('Has diagnostics property:', 'diagnostics' in action);
      console.log('Has isPreferred property:', 'isPreferred' in action);
      console.log('Edit value:', actionAny.edit);
      console.log('Command value:', actionAny.command);
      console.log('Kind value:', actionAny.kind);
      
      // Check if this is a lazy action that needs to be resolved
      // Check for 'kind' property as indicator of CodeAction (not just 'edit')
      const hasKind = 'kind' in action;
      const hasDiagnostics = 'diagnostics' in action;
      const hasIsPreferred = 'isPreferred' in action;
      const isCodeAction = hasKind || hasDiagnostics || hasIsPreferred;
      console.log('Detection - hasKind:', hasKind, 'hasDiagnostics:', hasDiagnostics, 'hasIsPreferred:', hasIsPreferred);
      console.log('Detected as CodeAction:', isCodeAction);
      
      if (isCodeAction && !actionAny.edit && !actionAny.command) {
        console.log('Action is lazy (no edit/command), attempting to resolve...');
        
        // Try method 1: Re-fetch WITHOUT kind filter (get all actions)
        try {
          console.log('Trying to resolve by re-fetching all actions at position');
          const codeActions = await vscode.commands.executeCommand<vscode.CodeAction[]>(
            'vscode.executeCodeActionProvider',
            document.uri,
            actionRange
          );

          
          console.log('Re-fetched', codeActions?.length || 0, 'code actions without filter');
          
          if (codeActions && codeActions.length > 0) {
            const resolved = codeActions.find(a => a.title === actionAny.title);
            console.log('Found matching action by title:', !!resolved);
            if (resolved) {
              console.log('Matched action - Has edit:', !!(resolved as any).edit, 'Has command:', !!(resolved as any).command);
              if ((resolved as any).edit || (resolved as any).command) {
                console.log('Successfully resolved! Using it.');
                action = resolved;
                actionAny.edit = (resolved as any).edit;
                actionAny.command = (resolved as any).command;
              } else {
                console.log('Matched action still has no edit/command - trying wider range');
                // Try with a slightly wider range
                const widerRange = new vscode.Range(
                  actionRange.start.translate(-1, 0),
                  actionRange.end.translate(1, 0)
                );
                const widerActions = await vscode.commands.executeCommand<vscode.CodeAction[]>(
                  'vscode.executeCodeActionProvider',
                  document.uri,
                  widerRange
                );
                console.log('Re-fetched', widerActions?.length || 0, 'code actions with wider range');
                const widerResolved = widerActions?.find(a => a.title === actionAny.title);
                if (widerResolved && ((widerResolved as any).edit || (widerResolved as any).command)) {
                  console.log('Found with wider range! Using it.');
                  action = widerResolved;
                  actionAny.edit = (widerResolved as any).edit;
                  actionAny.command = (widerResolved as any).command;
                }
              }
            }
          }
        } catch (error) {
          console.error('Failed to resolve:', error);
        }
        
        // If still not resolved, try method 2: Check if action has diagnostics we can use
        if (!actionAny.edit && !actionAny.command && actionAny.diagnostics && actionAny.diagnostics.length > 0) {
          console.log('Trying to resolve using diagnostics');
          try {
            const diagnostic = actionAny.diagnostics[0];
            const codeActions = await vscode.commands.executeCommand<vscode.CodeAction[]>(
              'vscode.executeCodeActionProvider',
              document.uri,
              diagnostic.range
            );
            
            if (codeActions) {
              const resolved = codeActions.find(a => a.title === actionAny.title);
              if (resolved && (resolved.edit || resolved.command)) {
                console.log('Resolved using diagnostics! Has edit:', !!resolved.edit, 'Has command:', !!resolved.command);
                action = resolved;
              }
            }
          } catch (error) {
            console.error('Failed to resolve using diagnostics:', error);
          }
        }
      }
      
      // First, remove the dots we typed
      const dotRange = new vscode.Range(
        position.translate(0, -dotCount),
        position
      );
      const dotEdit = new vscode.WorkspaceEdit();
      dotEdit.delete(document.uri, dotRange);
      await vscode.workspace.applyEdit(dotEdit);
      
      // Small delay to ensure the edit is applied
      await new Promise(resolve => setTimeout(resolve, 50));

      // Now execute the action
      let hasEdit = false;
      let hasCommand = false;

      // Apply workspace edit if present
      if (actionAny.edit) {
        console.log('Applying workspace edit from action');
        hasEdit = true;
        const success = await vscode.workspace.applyEdit(actionAny.edit);
        console.log('Workspace edit applied:', success);
      }

      // Execute command if present (some actions have both edit and command)
      if (actionAny.command) {
        const cmd = actionAny.command;
        
        // Check if it's a string (plain command name) or object (Command with args)
        if (typeof cmd === 'string') {
          console.log('Executing plain command string:', cmd);
          hasCommand = true;
          try {
            await vscode.commands.executeCommand(cmd);
            console.log('Command executed successfully');
          } catch (error) {
            console.error('Command execution failed:', error);
          }
        } else if (cmd.command) {
          console.log('Executing command:', cmd.command);
          console.log('Command arguments:', cmd.arguments);
          hasCommand = true;
          try {
            await vscode.commands.executeCommand(cmd.command, ...(cmd.arguments || []));
            console.log('Command executed successfully');
          } catch (error) {
            console.error('Command execution failed:', error);
          }
        }
      }

      if (!hasEdit && !hasCommand) {
        console.warn('Action could not be executed');
        console.warn('This action cannot be automated - it likely requires user interaction or UI');
        console.warn('Use Ctrl+. (Quick Fix menu) to access this action manually');
        
        // Show a subtle message to the user
        vscode.window.showInformationMessage(
          `"${actionAny.title}" requires user interaction. Use Ctrl+. to access it.`,
          { modal: false }
        );
      }
      
      console.log('=== Action execution complete ===');
    }
  );

  // Register the completion provider
  const provider = new CommandCompletionProvider();
  const disposable = vscode.languages.registerCompletionItemProvider(
    { scheme: 'file' },
    provider,
    '.'
  );

  context.subscriptions.push(executeActionCommand, disposable);
}

export function deactivate() {}

class CommandCompletionProvider implements vscode.CompletionItemProvider {
  private cache = new Map<string, { items: vscode.CompletionItem[], timestamp: number }>();
  private readonly CACHE_TTL = 2000; // 2 seconds cache

  provideCompletionItems(
    document: vscode.TextDocument,
    position: vscode.Position,
    token: vscode.CancellationToken,
    context: vscode.CompletionContext
  ): vscode.ProviderResult<vscode.CompletionItem[] | vscode.CompletionList> {
    console.log('Command completion triggered at position:', position);
    
    const line = document.lineAt(position).text;
    const textBeforeCursor = line.substring(0, position.character);

    // Count consecutive dots at the end
    const dotMatch = textBeforeCursor.match(/\.+$/);
    if (!dotMatch) {
      console.log('No dots found, skipping');
      return [];
    }

    const dotCount = dotMatch[0].length;
    console.log('Found', dotCount, 'dot(s)');

    // Position before the dots for getting actions
    const actionPosition = position.translate(0, -dotCount);
    const range = new vscode.Range(actionPosition, actionPosition);

    // Check cache first
    const cacheKey = `${document.uri.toString()}:${actionPosition.line}:${actionPosition.character}`;
    const cached = this.cache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < this.CACHE_TTL) {
      console.log('Using cached completion items');
      return cached.items;
    }

    // Return a promise that resolves asynchronously
    // This allows other completion providers to show their results first
    const resultPromise = this.getCompletionItemsAsync(document, position, actionPosition, range, dotCount, token);
    
    // Cache the result
    resultPromise.then(items => {
      if (!token.isCancellationRequested && items.length > 0) {
        this.cache.set(cacheKey, { items, timestamp: Date.now() });
        // Clean up old cache entries
        if (this.cache.size > 50) {
          const oldestKey = this.cache.keys().next().value;
          if (oldestKey) {
            this.cache.delete(oldestKey);
          }
        }
      }
    });

    return resultPromise;
  }

  private async getCompletionItemsAsync(
    document: vscode.TextDocument,
    position: vscode.Position,
    actionPosition: vscode.Position,
    range: vscode.Range,
    dotCount: number,
    token: vscode.CancellationToken
  ): Promise<vscode.CompletionItem[]> {
    const completionItems: vscode.CompletionItem[] = [];

    try {
      // Check for cancellation before expensive operations
      if (token.isCancellationRequested) {
        console.log('Completion cancelled before fetching actions');
        return [];
      }

      // Add timeout to prevent blocking for too long
      const timeoutPromise = new Promise<vscode.CodeAction[]>((resolve) => {
        setTimeout(() => {
          console.log('Code action fetch timed out');
          resolve([]);
        }, 1000); // 1 second timeout
      });

      // 1. Get Code Actions (Quick Fixes and Refactorings) with timeout
      const codeActionsPromise = vscode.commands.executeCommand<vscode.CodeAction[]>(
        'vscode.executeCodeActionProvider',
        document.uri,
        range
      );

      const codeActions = await Promise.race([codeActionsPromise, timeoutPromise]);
      
      if (token.isCancellationRequested) {
        console.log('Completion cancelled after fetching actions');
        return [];
      }
      
      console.log('Found', codeActions?.length || 0, 'code actions');

      if (codeActions) {
        for (const action of codeActions) {
          // Filter out lazy actions that will never work
          if (!action.edit && !action.command) {
            continue;
          }
          
          // Filter out "Source Actions..." as it just opens a menu
          if (action.title === 'Source Actions...') {
            continue;
          }
          
          const item = new vscode.CompletionItem(
            action.title,
            this.getCompletionKind(action.kind)
          );
          
          item.detail = this.getActionDetail(action.kind);
          item.sortText = this.getSortText(action.kind, action.title);
          
          // Don't insert any text, just execute the command
          item.insertText = '';
          item.keepWhitespace = false;
          item.range = new vscode.Range(position, position);
          
          // Store the action to execute later
          item.command = {
            command: 'commandCompletion.executeAction',
            title: action.title,
            arguments: [action, document, position, dotCount, range]
          };

          completionItems.push(item);
        }
      }

      if (token.isCancellationRequested) {
        console.log('Completion cancelled before navigation');
        return completionItems;
      }

      // 2. Add Navigation Commands (only if not cancelled)
      const navigationCommands = await this.getNavigationCommands(document, actionPosition, token);
      completionItems.push(...navigationCommands.map(cmd => {
        const item = new vscode.CompletionItem(
          cmd.label,
          vscode.CompletionItemKind.Reference
        );
        item.detail = cmd.detail;
        item.sortText = `~9_${cmd.label}`; // Sort navigation commands last (after normal autocomplete)
        
        // Don't insert any text, just execute the command
        item.insertText = '';
        item.keepWhitespace = false;
        item.range = new vscode.Range(position, position);
        
        item.command = {
          command: 'commandCompletion.executeAction',
          title: cmd.label,
          arguments: [cmd.command, document, position, dotCount, range]
        };
        return item;
      }));

    } catch (error) {
      console.error('Error getting completion items:', error);
    }

    return completionItems;
  }

  private getCompletionKind(kind?: vscode.CodeActionKind): vscode.CompletionItemKind {
    if (!kind) {
      return vscode.CompletionItemKind.Method;
    }

    const kindString = kind.value;
    if (kindString.startsWith('quickfix')) {
      return vscode.CompletionItemKind.Method;
    } else if (kindString.startsWith('refactor')) {
      return vscode.CompletionItemKind.Function;
    } else if (kindString.startsWith('source')) {
      return vscode.CompletionItemKind.Module;
    }
    return vscode.CompletionItemKind.Method;
  }

  private getActionDetail(kind?: vscode.CodeActionKind): string {
    if (!kind) {
      return 'Action';
    }

    const kindString = kind.value;
    if (kindString.startsWith('quickfix')) {
      return 'Quick Fix';
    } else if (kindString.startsWith('refactor.extract')) {
      return 'Extract Refactoring';
    } else if (kindString.startsWith('refactor.inline')) {
      return 'Inline Refactoring';
    } else if (kindString.startsWith('refactor.rewrite')) {
      return 'Rewrite Refactoring';
    } else if (kindString.startsWith('refactor.move')) {
      return 'Move Refactoring';
    } else if (kindString.startsWith('refactor')) {
      return 'Refactoring';
    } else if (kindString.startsWith('source')) {
      return 'Source Action';
    }
    return 'Action';
  }

  private getSortText(kind: vscode.CodeActionKind | undefined, title: string): string {
    if (!kind) {
      return `~5_${title}`;
    }

    const kindString = kind.value;
    // Sort order: Normal autocomplete first, then our commands last
    // Using ~ prefix to sort after normal suggestions (which typically start with letters/numbers)
    if (kindString.startsWith('quickfix')) {
      return `~1_${title}`;
    } else if (kindString.startsWith('refactor.extract')) {
      return `~2_${title}`;
    } else if (kindString.startsWith('refactor')) {
      return `~3_${title}`;
    } else if (kindString.startsWith('source')) {
      return `~4_${title}`;
    }
    return `~5_${title}`;
  }

  private async getNavigationCommands(
    document: vscode.TextDocument,
    position: vscode.Position,
    token: vscode.CancellationToken
  ): Promise<Array<{ label: string; detail: string; command: vscode.Command }>> {
    const commands: Array<{ label: string; detail: string; command: vscode.Command }> = [];

    try {
      // Check for cancellation
      if (token.isCancellationRequested) {
        return commands;
      }
      // Check if there's a symbol at the current position or just before it
      let wordRange = document.getWordRangeAtPosition(position);
      console.log('Navigation - word range at position:', wordRange, 'position:', position);
      
      // If no word at current position, try one character back
      if (!wordRange && position.character > 0) {
        const positionBefore = position.translate(0, -1);
        wordRange = document.getWordRangeAtPosition(positionBefore);
        console.log('Navigation - word range at position-1:', wordRange);
        if (wordRange) {
          position = positionBefore; // Use the position where we found the word
        }
      }
      
      if (!wordRange) {
        console.log('No word at position, skipping navigation commands');
        return commands;
      }
      
      console.log('Found word at position, checking for navigation options');

      // Fetch all navigation providers in parallel with timeout
      const timeout = 500; // 500ms timeout for navigation commands
      const timeoutPromise = new Promise<null>((resolve) => setTimeout(() => resolve(null), timeout));

      const [definitions, typeDefinitions, implementations, references] = await Promise.all([
        Promise.race([
          vscode.commands.executeCommand<vscode.Location[]>('vscode.executeDefinitionProvider', document.uri, position),
          timeoutPromise
        ]),
        Promise.race([
          vscode.commands.executeCommand<vscode.Location[]>('vscode.executeTypeDefinitionProvider', document.uri, position),
          timeoutPromise
        ]),
        Promise.race([
          vscode.commands.executeCommand<vscode.Location[]>('vscode.executeImplementationProvider', document.uri, position),
          timeoutPromise
        ]),
        Promise.race([
          vscode.commands.executeCommand<vscode.Location[]>('vscode.executeReferenceProvider', document.uri, position),
          timeoutPromise
        ])
      ]);

      // Check cancellation after fetching
      if (token.isCancellationRequested) {
        return commands;
      }

      // Add commands based on results
      if (definitions && definitions.length > 0) {
        commands.push({
          label: 'Go to Definition',
          detail: 'Navigation',
          command: {
            command: 'editor.action.revealDefinition',
            title: 'Go to Definition'
          }
        });

        commands.push({
          label: 'Peek Definition',
          detail: 'Navigation',
          command: {
            command: 'editor.action.peekDefinition',
            title: 'Peek Definition'
          }
        });
      }

      if (typeDefinitions && typeDefinitions.length > 0) {
        commands.push({
          label: 'Go to Type Definition',
          detail: 'Navigation',
          command: {
            command: 'editor.action.goToTypeDefinition',
            title: 'Go to Type Definition'
          }
        });
      }

      if (implementations && implementations.length > 0) {
        commands.push({
          label: 'Go to Implementation',
          detail: 'Navigation',
          command: {
            command: 'editor.action.goToImplementation',
            title: 'Go to Implementation'
          }
        });
      }

      if (references && references.length > 0) {
        commands.push({
          label: 'Find All References',
          detail: 'Navigation',
          command: {
            command: 'editor.action.goToReferences',
            title: 'Find All References'
          }
        });
      }

      // Always add Rename Symbol (doesn't need checking)
      commands.push({
        label: 'Rename Symbol',
        detail: 'Refactoring',
        command: {
          command: 'editor.action.rename',
          title: 'Rename Symbol'
        }
      });

    } catch (error) {
      console.error('Error getting navigation commands:', error);
    }

    return commands;
  }
}
