import { PluginSettingTab } from 'obsidian';
import type { App, SettingDefinitionItem } from 'obsidian';
import type RealPathPlugin from './main';

export interface RealPathSettings {
	position: 'note' | 'status-bar';
	onlyLinked: boolean;
	shortenHome: boolean;
}

export const DEFAULT_SETTINGS: RealPathSettings = {
	position: 'note',
	onlyLinked: false,
	shortenHome: true,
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
				name: 'Position',
				desc: 'The status bar shows only the active file, and only in the main window.',
				control: {
					type: 'dropdown',
					key: 'position',
					options: { note: 'Above the file', 'status-bar': 'Status bar' },
				},
			},
			{
				name: 'Only show linked files',
				desc: 'Hide the path for files that are really in the vault folder.',
				control: { type: 'toggle', key: 'onlyLinked' },
			},
			{
				name: 'Shorten home folder',
				desc: 'Show your home folder as ~. Copying always gives the full path.',
				control: { type: 'toggle', key: 'shortenHome' },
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
