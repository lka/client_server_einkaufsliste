/**
 * Inline editor for the quantity (menge) of a shopping list item.
 * Click on an item label turns it into an input; Enter/blur saves, Escape cancels.
 */

import { shoppingListState } from '../../state/shopping-list-state.js';
import { showError } from '../components/toast.js';

/**
 * Replace the item label with an input field to edit the quantity.
 * The state notifies listeners on success, which re-renders the list.
 */
export function startMengeEdit(label: HTMLElement, itemId: string): void {
  const item = shoppingListState.getItems().find(i => i.id === itemId);
  if (!item) {
    return;
  }

  const original = item.menge ?? '';
  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'menge-edit-input';
  input.value = original;
  input.placeholder = 'Menge';
  input.setAttribute('aria-label', `Menge für ${item.name}`);

  let finished = false;
  const restore = () => {
    if (input.isConnected) {
      input.replaceWith(label);
    }
  };

  const finish = async (save: boolean) => {
    if (finished) {
      return;
    }
    finished = true;

    const value = input.value.trim();
    if (!save || value === original) {
      restore();
      return;
    }

    input.disabled = true;
    const success = await shoppingListState.updateItemMenge(itemId, value);
    if (!success) {
      showError('Menge konnte nicht geändert werden.');
      restore();
    }
    // On success the list is re-rendered via state subscription
  };

  input.addEventListener('keydown', (e: KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      void finish(true);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      void finish(false);
    }
  });
  input.addEventListener('blur', () => void finish(true));

  label.replaceWith(input);
  input.focus();
  input.select();
}
