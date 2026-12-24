/** The one part of Electron this plugin uses. */
declare module 'electron' {
	export const shell: {
		showItemInFolder(fullPath: string): void;
	};
}
