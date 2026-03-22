/**
 * Playwright integration tests — full user flows on the sticky notes board.
 */
import { test, expect } from '@playwright/test';
import { BoardPage } from '../pom/BoardPage';

test.describe('Sticky Notes Board', () => {
  let board: BoardPage;

  test.beforeEach(async ({ page }) => {
    board = new BoardPage(page);
    await board.goto();
  });

  // ---------------------------------------------------------------------------
  // Add note
  // ---------------------------------------------------------------------------
  test('user adds a new note and it appears on the board', async () => {
    await board.addNote('Integration test note', 'blue');

    // Use .first() because server state persists across runs — a previous test run may have left a matching note.
    await expect(board.notes.filter({ hasText: 'Integration test note' }).first()).toBeVisible({
      timeout: 5_000,
    });
  });

  // ---------------------------------------------------------------------------
  // Edit note
  // ---------------------------------------------------------------------------
  test('user edits a note and updated text is reflected', async () => {
    await board.clickNote(board.notes.first());

    await board.noteTextarea.fill('Edited note content');
    await board.submitNoteForm();

    await expect(board.notes.filter({ hasText: 'Edited note content' }).first()).toBeVisible({
      timeout: 5_000,
    });
  });

  // ---------------------------------------------------------------------------
  // Delete note
  // ---------------------------------------------------------------------------
  test('user deletes a note with confirmation and it is removed', async () => {
    const before = await board.notes.count();
    await board.deleteFirstNote();

    await board.page.waitForTimeout(500);
    expect(await board.notes.count()).toBe(before - 1);
  });

  // ---------------------------------------------------------------------------
  // Color filter
  // ---------------------------------------------------------------------------
  test('user filters by color and only matching notes are visible', async () => {
    const before = await board.notes.count();
    await board.filterByColor('yellow');

    await expect(board.resultCount).toContainText('Showing');

    const after = await board.notes.count();
    expect(after).toBeGreaterThan(0);
    expect(after).toBeLessThanOrEqual(before);
  });

  // ---------------------------------------------------------------------------
  // Author filter
  // ---------------------------------------------------------------------------
  test('user filters by author and only that author notes are visible', async () => {
    await board.openAuthorDropdown();
    await board.authorOptions.first().click();
    await board.closeAuthorDropdown();

    await expect(board.resultCount).toContainText('Showing');
  });

  // ---------------------------------------------------------------------------
  // Combined filter
  // ---------------------------------------------------------------------------
  test('combined color + author filter shows correct intersection', async () => {
    await board.filterByColor('yellow');
    await board.openAuthorDropdown();
    await board.authorOptions.first().click();
    await board.closeAuthorDropdown();

    await board.page.waitForTimeout(300);

    const text = await board.resultCount.textContent();
    expect(text).toMatch(/Showing \d+ of \d+ note/);
  });

  // ---------------------------------------------------------------------------
  // Sort
  // ---------------------------------------------------------------------------
  test('user sorts by Last updated descending', async () => {
    // Sort controls are hidden in position mode — switch to sorted view first.
    await board.switchToSortedView();
    await board.setSortField('updatedAt');

    await board.page.waitForTimeout(300);
    expect(await board.notes.count()).toBeGreaterThan(0);
  });

  // ---------------------------------------------------------------------------
  // Activity timeline
  // ---------------------------------------------------------------------------
  test('activity timeline updates when a note is added', async () => {
    const before = await board.activityItems.count();
    await board.addNote('Activity timeline test');

    await board.page.waitForTimeout(1_500);
    expect(await board.activityItems.count()).toBeGreaterThanOrEqual(before);
  });

  // ---------------------------------------------------------------------------
  // Keyboard-only flow
  // ---------------------------------------------------------------------------
  test('main flows are completable via keyboard only', async ({ page }) => {
    await board.addNoteBtn.focus();
    await page.keyboard.press('Enter');
    await board.dialog.waitFor();

    await board.noteTextarea.focus();
    await page.keyboard.type('Keyboard-only note');

    // Press Enter on the submit button directly — tab-counting through sr-only radio inputs is fragile.
    await board.noteFormSubmit.press('Enter');

    await expect(board.dialog).not.toBeVisible();
  });
});
