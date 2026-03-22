import { expect, Locator, Page } from '@playwright/test';

/**
 * Page Object Model for the sticky notes board.
 * Centralises all selectors and reusable actions so tests stay readable
 * when the DOM structure changes — only this file needs updating.
 */
export class BoardPage {
  readonly page: Page;

  // --- Locators ---
  readonly notes: Locator;
  readonly addNoteBtn: Locator;
  readonly dialog: Locator;
  readonly noteTextarea: Locator;
  readonly noteFormSubmit: Locator;
  readonly resultCount: Locator;
  readonly authorDropdownBtn: Locator;
  readonly authorDropdownBackdrop: Locator;
  readonly authorOptions: Locator;
  readonly sortedViewBtn: Locator;
  readonly positionViewBtn: Locator;
  readonly sortFieldSelect: Locator;
  readonly activityItems: Locator;
  readonly deleteConfirmBtn: Locator;

  constructor(page: Page) {
    this.page = page;
    this.notes = page.locator('[data-testid="note-card"]');
    this.addNoteBtn = page.locator('[data-testid="add-note-btn"]');
    this.dialog = page.locator('[role="dialog"]');
    this.noteTextarea = page.locator('textarea#note-text');
    this.noteFormSubmit = page.locator('[data-testid="note-form"] button[type="submit"]');
    this.resultCount = page.locator('[data-testid="result-count"]');
    this.authorDropdownBtn = page.locator('[data-testid="author-dropdown-btn"]');
    this.authorDropdownBackdrop = page.locator('[data-testid="author-dropdown-backdrop"]');
    this.authorOptions = page.locator('[role="option"]');
    this.sortedViewBtn = page.locator('[data-testid="view-sorted"]');
    this.positionViewBtn = page.locator('[data-testid="view-position"]');
    this.sortFieldSelect = page.locator('[data-testid="sort-field-select"]');
    this.activityItems = page.locator('aside ol li');
    this.deleteConfirmBtn = page.locator('[data-testid="delete-confirm-btn"]');
  }

  async goto() {
    await this.page.goto('/board');
    await this.notes.first().waitFor({ timeout: 10_000 });
  }

  /** Opens the add-note dialog and waits for it to appear. */
  async openAddNoteDialog() {
    await this.addNoteBtn.click();
    await this.dialog.waitFor();
  }

  /**
   * Selects a color in the note form.
   * The radio input is sr-only, so force:true bypasses the intercepting swatch span.
   */
  async selectNoteColor(color: string) {
    await this.page.locator(`[data-testid="color-radio-${color}"]`).click({ force: true });
  }

  /**
   * Clicks a note card to open the edit dialog.
   * force:true bypasses dnd-kit's pointer event interception in position canvas mode.
   */
  async clickNote(note: Locator) {
    await note.click({ force: true });
    await this.dialog.waitFor();
  }

  /** Submits the note form and waits for the dialog to close. */
  async submitNoteForm() {
    await this.noteFormSubmit.click();
    await expect(this.dialog).not.toBeVisible();
  }

  /** Full add-note flow: open dialog → fill text → pick color → submit. */
  async addNote(text: string, color = 'yellow') {
    await this.openAddNoteDialog();
    await this.noteTextarea.fill(text);
    await this.selectNoteColor(color);
    await this.submitNoteForm();
  }

  /**
   * Full delete flow for the first visible note.
   * Switches to sorted view first so dnd-kit wrappers don't intercept hover events.
   */
  async deleteFirstNote() {
    await this.switchToSortedView();
    const firstNote = this.notes.first();
    await firstNote.hover();
    await firstNote.locator('[data-testid="note-delete-btn"]').click();
    await this.dialog.waitFor();
    await this.deleteConfirmBtn.click();
    await expect(this.dialog).not.toBeVisible();
  }

  async filterByColor(color: string) {
    await this.page.locator(`[data-testid="color-filter-${color}"]`).click();
  }

  /** Opens the author dropdown and waits for options to appear. */
  async openAuthorDropdown() {
    await this.authorDropdownBtn.click();
    await this.page.locator('[role="listbox"]').waitFor();
  }

  /** Closes the author dropdown via its backdrop overlay. */
  async closeAuthorDropdown() {
    await this.authorDropdownBackdrop.click();
  }

  async switchToSortedView() {
    await this.sortedViewBtn.click();
  }

  async switchToPositionView() {
    await this.positionViewBtn.click();
  }

  async setSortField(value: string) {
    await this.sortFieldSelect.selectOption(value);
  }
}
