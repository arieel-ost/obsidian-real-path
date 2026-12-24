import { setIcon, setTooltip } from 'obsidian';
import type { RealLocation } from './paths';

export interface BarActions {
	copy(win: Window): void;
	reveal(): void;
}

/** One line with the real path. It stays in place and only changes its text. */
export class PathBar {
	readonly el: HTMLElement;
	private readonly pathEl: HTMLElement;
	private readonly pathTextEl: HTMLElement;
	private readonly noteEl: HTMLElement;
	private shown = '';

	constructor(parent: HTMLElement, revealLabel: string, icons: boolean, actions: BarActions) {
		this.el = parent.createDiv({ cls: 'real-path-bar' });
		// A pop-out window has its own clipboard, so pass on the window that was clicked.
		const copy = () => actions.copy(this.el.win);

		this.pathEl = this.el.createSpan({ cls: 'real-path-text' });
		// Where space is short, the styles cut the start of the path. That needs an isolated text inside.
		this.pathTextEl = this.pathEl.createEl('bdi', { attr: { dir: 'ltr' } });
		this.pathEl.addEventListener('click', () => {
			// Selecting a part of the path with the mouse also ends in a click.
			if (this.el.win.getSelection()?.isCollapsed ?? true) copy();
		});
		this.noteEl = this.el.createSpan({ cls: 'real-path-note', text: '(broken link)' });

		const buttons = this.el.createDiv({ cls: 'real-path-buttons' });
		this.addButton(buttons, 'Copy', 'copy', icons, copy);
		this.addButton(buttons, revealLabel, 'folder-open', icons, () => actions.reveal());
	}

	show(location: RealLocation, text: string): void {
		const key = [text, location.path, location.missing].join('\n');
		if (key === this.shown) return;
		this.shown = key;

		this.pathTextEl.setText(text);
		setTooltip(this.pathEl, location.path);
		this.noteEl.toggle(location.missing);
	}

	remove(): void {
		this.el.remove();
	}

	private addButton(
		parent: HTMLElement,
		label: string,
		icon: string,
		asIcon: boolean,
		action: () => void,
	): void {
		const button = parent.createEl('button', { cls: 'real-path-button' });
		if (asIcon) {
			button.addClass('clickable-icon');
			setIcon(button, icon);
			setTooltip(button, label);
		} else {
			button.setText(label);
		}
		button.addEventListener('click', action);
	}
}
