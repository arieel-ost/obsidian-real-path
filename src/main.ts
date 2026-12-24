import { homedir } from 'os';
import { shell } from 'electron';
import { FileSystemAdapter, FileView, Notice, Platform, Plugin } from 'obsidian';
import type { TFile } from 'obsidian';
import { PathBar } from './bar';
import { formatPath, locate } from './paths';
import type { RealLocation } from './paths';
import { DEFAULT_SETTINGS, RealPathSettingTab } from './settings';
import type { RealPathSettings } from './settings';

const REVEAL_LABEL = Platform.isMacOS
	? 'Show in Finder'
	: Platform.isWin
		? 'Show in Explorer'
		: 'Show in file manager';

export default class RealPathPlugin extends Plugin {
	settings: RealPathSettings = DEFAULT_SETTINGS;
	private readonly bars = new Map<FileView, PathBar>();
	private statusItem: HTMLElement | null = null;
	private statusBar: PathBar | null = null;

	async onload(): Promise<void> {
		await this.loadSettings();
		this.addSettingTab(new RealPathSettingTab(this.app, this));

		this.addCommand({
			id: 'copy',
			name: 'Copy path',
			checkCallback: (checking) =>
				this.withActiveFile(checking, (file) => void this.copy(file, activeWindow)),
		});
		this.addCommand({
			id: 'reveal',
			name: REVEAL_LABEL,
			checkCallback: (checking) => this.withActiveFile(checking, (file) => this.reveal(file)),
		});

		const update = () => this.update();
		const { vault, workspace } = this.app;
		workspace.onLayoutReady(() => {
			this.registerEvent(workspace.on('file-open', update));
			this.registerEvent(workspace.on('layout-change', update));
			this.registerEvent(workspace.on('active-leaf-change', update));
			this.registerEvent(vault.on('rename', update));
			this.update();
		});
	}

	onunload(): void {
		this.removeBars();
	}

	async onExternalSettingsChange(): Promise<void> {
		await this.loadSettings();
		this.rebuild();
	}

	async changeSettings(change: Partial<RealPathSettings>): Promise<void> {
		this.settings = { ...this.settings, ...change };
		this.rebuild();
		await this.saveData(this.settings);
	}

	private async loadSettings(): Promise<void> {
		const saved = (await this.loadData()) as Partial<RealPathSettings> | null;
		this.settings = { ...DEFAULT_SETTINGS, ...saved };
	}

	/** The buttons are made once per bar, so new settings need new bars. */
	private rebuild(): void {
		this.removeBars();
		this.update();
	}

	/** Brings every bar in line with the open files. Safe to call often: it changes only what differs. */
	private update(): void {
		if (this.settings.position === 'status-bar') {
			this.removeNoteBars();
			this.updateStatusBar();
		} else {
			this.removeStatusBar();
			this.updateNoteBars();
		}
	}

	private updateNoteBars(): void {
		const seen = new Set<FileView>();
		this.app.workspace.iterateAllLeaves(({ view }) => {
			// Outline, backlinks and similar panels also have a file, but they are not for navigation.
			if (!(view instanceof FileView) || !view.navigation || !view.file) return;
			const header = view.containerEl.querySelector(':scope > .view-header');
			const location = this.locate(view.file);
			if (!header || !location || !this.isWanted(location)) return;

			seen.add(view);
			let bar = this.bars.get(view);
			if (!bar) {
				bar = this.createBar(view.containerEl, () => view.file);
				this.bars.set(view, bar);
			}
			this.place(bar.el, header);
			bar.show(location, this.format(location));
		});

		for (const [view, bar] of this.bars) {
			if (seen.has(view)) continue;
			bar.remove();
			this.bars.delete(view);
		}
	}

	/** Moves the bar only when it is not there yet, so keyboard focus stays. */
	private place(bar: HTMLElement, header: Element): void {
		if (this.settings.position === 'header') {
			const actions = header.querySelector(':scope > .view-actions');
			if (bar.parentElement !== header) header.insertBefore(bar, actions);
		} else if (header.nextElementSibling !== bar) {
			header.after(bar);
		}
	}

	private updateStatusBar(): void {
		this.statusItem ??= this.addStatusBarItem();
		this.statusBar ??= this.createBar(this.statusItem, () => this.app.workspace.getActiveFile());
		const file = this.app.workspace.getActiveFile();
		const location = file && this.locate(file);
		const wanted = location !== null && this.isWanted(location);
		this.statusItem.toggle(wanted);
		if (wanted) this.statusBar.show(location, this.format(location));
	}

	private createBar(parent: HTMLElement, getFile: () => TFile | null): PathBar {
		return new PathBar(parent, REVEAL_LABEL, this.settings.buttons === 'icons', {
			copy: (win) => {
				const file = getFile();
				if (file) void this.copy(file, win);
			},
			reveal: () => {
				const file = getFile();
				if (file) this.reveal(file);
			},
		});
	}

	private removeBars(): void {
		this.removeNoteBars();
		this.removeStatusBar();
	}

	private removeNoteBars(): void {
		for (const bar of this.bars.values()) bar.remove();
		this.bars.clear();
	}

	private removeStatusBar(): void {
		this.statusItem?.remove();
		this.statusItem = null;
		this.statusBar = null;
	}

	private isWanted(location: RealLocation): boolean {
		return location.linked || !this.settings.onlyLinked;
	}

	private format(location: RealLocation): string {
		return formatPath(location, this.settings.format, homedir());
	}

	private locate(file: TFile): RealLocation | null {
		const { adapter } = this.app.vault;
		return adapter instanceof FileSystemAdapter ? locate(adapter.getBasePath(), file.path) : null;
	}

	private withActiveFile(checking: boolean, action: (file: TFile) => void): boolean {
		const file = this.app.workspace.getActiveFile();
		if (file && !checking) action(file);
		return file !== null;
	}

	private async copy(file: TFile, win: Window): Promise<void> {
		const location = this.locate(file);
		if (!location) return;
		try {
			await win.navigator.clipboard.writeText(location.path);
			new Notice('Real path copied');
		} catch {
			new Notice('Could not copy the path');
		}
	}

	private reveal(file: TFile): void {
		const location = this.locate(file);
		if (!location) return;
		if (location.missing) {
			new Notice(`Nothing found at ${location.path}`);
			return;
		}
		shell.showItemInFolder(location.path);
	}
}
