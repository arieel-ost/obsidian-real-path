import { PluginSettingTab } from 'obsidian';
import type { App, SettingDefinitionItem } from 'obsidian';
import type RealPathPlugin from './main';
import type { PathFormat } from './paths';

export interface RealPathSettings {
	format: PathFormat;
	buttons: 'icons' | 'text';
	position: 'note' | 'header' | 'status-bar';
	onlyLinked: boolean;
}

export const DEFAULT_SETTINGS: RealPathSettings = {
	format: 'home',
	buttons: 'icons',
	position: 'note',
	onlyLinked: false,
};

export class RealPathSettingTab extends PluginSettingTab {
	constructor(
		app: App,
		private readonly plugin: RealPathPlugin,
	) {
		super(app, plugin);
	}

	getSettingDefinitions(): SettingDefinitionItem<keyof RealPathSettings>[] {
		return [
			{
				name: 'Path format',
				desc: 'How the path is shown. Copying always gives the full path.',
				control: {
					type: 'dropdown',
					key: 'format',
					options: {
						home: 'Home folder as ~',
						full: 'Full path',
						vault: 'Relative to the vault',
						folder: 'Folder only',
					},
				},
			},
			{
				name: 'Buttons',
				desc: 'Show the copy and file manager buttons as icons or as text.',
				control: {
					type: 'dropdown',
					key: 'buttons',
					options: { icons: 'Icons', text: 'Text' },
				},
			},
			{
				name: 'Position',
				desc: 'The header needs "Show tab title bar" in the appearance settings. The status bar shows only the active file, and only in the main window.',
				control: {
					type: 'dropdown',
					key: 'position',
					options: {
						header: 'Header, next to the title',
						note: 'Own line above the file',
						'status-bar': 'Status bar',
					},
				},
			},
			{
				name: 'Only show linked files',
				desc: 'Hide the path for files that are really in the vault folder.',
				control: { type: 'toggle', key: 'onlyLinked' },
			},
		];
	}

	getControlValue(key: keyof RealPathSettings): unknown {
		return this.plugin.settings[key];
	}

	async setControlValue(key: keyof RealPathSettings, value: unknown): Promise<void> {
		await this.plugin.changeSettings({ [key]: value });
	}
}
