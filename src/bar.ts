import { setTooltip } from 'obsidian';
import type { RealLocation } from './paths';

export interface BarActions {
	copy(win: Window): void;
	reveal(): void;
}

/** One line with the real path. It stays in place and only changes its text. */
export class PathBar {
	readonly el: HTMLElement;
	private readonly pathEl: HTMLButtonElement;
	private readonly noteEl: HTMLElement;
	private shown = '';

	constructor(parent: HTMLElement, revealLabel: string, actions: BarActions) {
		this.el = parent.createDiv({ cls: 'real-path-bar' });
		this.pathEl = this.el.createEl('button', { cls: 'real-path-button real-path-text' });
		this.noteEl = this.el.createSpan({ cls: 'real-path-note' });
		const revealEl = this.el.createEl('button', {
			cls: 'real-path-button real-path-reveal',
			text: revealLabel,
		});
		// A pop-out window has its own clipboard, so pass on the window that was clicked.
		this.pathEl.addEventListener('click', () => actions.copy(this.el.win));
		revealEl.addEventListener('click', () => actions.reveal());
	}

	show(location: RealLocation, text: string): void {
		const note = location.missing ? '(broken link)' : location.linked ? '(link)' : '';
		const key = [text, location.path, note].join('\n');
		if (key === this.shown) return;
		this.shown = key;

		this.pathEl.setText(text);
		setTooltip(this.pathEl, `Copy real path: ${location.path}`);
		this.noteEl.setText(note);
		this.noteEl.toggle(note !== '');
	}

	remove(): void {
		this.el.remove();
	}
}
