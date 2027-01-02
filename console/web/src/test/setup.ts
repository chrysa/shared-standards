import "@testing-library/jest-dom/vitest";
import "@/i18n";

// jsdom has no modal dialog: open/close is enough here, focus handling is the browser's job.
HTMLDialogElement.prototype.showModal ??= function showModal(this: HTMLDialogElement) {
  this.open = true;
};
HTMLDialogElement.prototype.close ??= function close(this: HTMLDialogElement) {
  this.open = false;
};
