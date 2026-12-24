import * as fs from 'fs';
import * as nodePath from 'path';

export interface RealLocation {
	/** Full path on disk after following every link. */
	path: string;
	/** True when a link inside the vault leads to this file. */
	linked: boolean;
	/** True when nothing exists at `path`, for example after the target was deleted. */
	missing: boolean;
	/** Full path of the vault folder after following every link. */
	vault: string;
}

export type PathFormat = 'home' | 'full' | 'vault' | 'folder';

/** The operating system stops at a similar depth, so a loop of links ends here too. */
const MAX_LINKS = 40;

/** Finds where a file in the vault really is. `vaultPath` uses forward slashes, as Obsidian does. */
export function locate(basePath: string, vaultPath: string): RealLocation {
	const { path, missing } = follow(nodePath.join(basePath, vaultPath));
	// The vault folder itself can be behind a link. That does not make each file in it a link.
	const vault = follow(basePath).path;
	return { path, linked: path !== nodePath.join(vault, vaultPath), missing, vault };
}

/** Follows every link in `path`. When the end does not exist, returns where it should have been. */
function follow(path: string, depth = 0): { path: string; missing: boolean } {
	try {
		return { path: fs.realpathSync(path), missing: false };
	} catch {
		// Broken link, loop, no permission or no such file. Find the first part that still exists.
	}

	let existing = path;
	let rest = '';
	for (;;) {
		const parent = nodePath.dirname(existing);
		try {
			if (fs.lstatSync(existing).isSymbolicLink() && depth < MAX_LINKS) {
				const target = nodePath.resolve(follow(parent, depth + 1).path, fs.readlinkSync(existing));
				return { path: follow(nodePath.join(target, rest), depth + 1).path, missing: true };
			}
			return { path: nodePath.join(existing, rest), missing: true };
		} catch {
			if (parent === existing) return { path, missing: true };
			rest = nodePath.join(nodePath.basename(existing), rest);
			existing = parent;
		}
	}
}

export function formatPath(location: RealLocation, format: PathFormat, home: string): string {
	switch (format) {
		case 'full':
			return location.path;
		case 'vault':
			return nodePath.relative(location.vault, location.path);
		case 'folder':
			return shorten(nodePath.dirname(location.path), home);
		case 'home':
			return shorten(location.path, home);
	}
}

/** Writes the home folder as `~`. */
export function shorten(path: string, home: string, separator: string = nodePath.sep): string {
	if (path === home) return '~';
	return path.startsWith(home + separator) ? '~' + path.slice(home.length) : path;
}
