import * as vscode from 'vscode';

export function activate(context: vscode.ExtensionContext) {
  let disposable = vscode.commands.registerCommand(
    'multicursor-jump.jumpToString',
    async () => {
      const editor = vscode.window.activeTextEditor;
      if (!editor) {
        return;
      }

      // Prompt user for search string
      const searchString = await vscode.window.showInputBox({
        prompt: 'Enter string to jump to',
        placeHolder: 'Search text...'
      });

      if (!searchString) {
        return;
      }

      const document = editor.document;
      const text = document.getText();
      const selections = editor.selections;
      
      // Sort cursors by position (top to bottom)
      const sortedSelections = [...selections].sort((a, b) => 
        a.active.compareTo(b.active)
      );

      const newSelections: vscode.Selection[] = [];

      for (let i = 0; i < sortedSelections.length; i++) {
        const currentSelection = sortedSelections[i];
        const currentOffset = document.offsetAt(currentSelection.active);
        
        // Determine search boundary (until next cursor or end of file)
        let searchLimit: number;
        if (i < sortedSelections.length - 1) {
          // There is a next cursor
          searchLimit = document.offsetAt(sortedSelections[i + 1].active);
        } else {
          // Last cursor - search until end of file
          searchLimit = text.length;
        }

        // Search for the string from current position
        const searchText = text.substring(currentOffset, searchLimit);
        const foundIndex = searchText.indexOf(searchString);

        if (foundIndex !== -1) {
          // String found - create new cursor at this position
          const newOffset = currentOffset + foundIndex;
          const newPosition = document.positionAt(newOffset);
          newSelections.push(new vscode.Selection(newPosition, newPosition));
        }
        // If not found, cursor is simply not added (disappears)
      }

      // Set the new cursor positions
      if (newSelections.length > 0) {
        editor.selections = newSelections;
      } else {
        vscode.window.showInformationMessage('No occurrences found.');
      }
    }
  );

  context.subscriptions.push(disposable);
}

export function deactivate() {}
