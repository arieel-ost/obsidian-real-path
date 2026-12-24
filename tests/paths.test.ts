import assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { after, before, test } from 'node:test';
import { formatPath, locate, shorten } from '../src/paths.ts';

let root: string;
let vault: string;
let outside: string;

const write = (file: string) => {
	fs.mkdirSync(path.dirname(file), { recursive: true });
	fs.writeFileSync(file, 'test');
};

before(() => {
	root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'real-path-')));
	vault = path.join(root, 'vault');
	outside = path.join(root, 'outside');
	fs.mkdirSync(vault);
	write(path.join(vault, 'folder', 'plain.md'));
	write(path.join(outside, 'target.md'));
	write(path.join(outside, 'project', 'deep', 'inside.md'));
});

after(() => fs.rmSync(root, { recursive: true }));

const link = (target: string, name: string) => fs.symlinkSync(target, path.join(vault, name));

test('a normal file is where the vault says it is', () => {
	assert.deepEqual(locate(vault, 'folder/plain.md'), {
		path: path.join(vault, 'folder', 'plain.md'),
		linked: false,
		missing: false,
		vault,
	});
});

test('a linked file gives its target', () => {
	link(path.join(outside, 'target.md'), 'linked.md');
	assert.deepEqual(locate(vault, 'linked.md'), {
		path: path.join(outside, 'target.md'),
		linked: true,
		missing: false,
		vault,
	});
});

test('a relative link and a chain of links are followed to the end', () => {
	link('../outside/target.md', 'relative.md');
	link('relative.md', 'chain.md');
	assert.equal(locate(vault, 'chain.md').path, path.join(outside, 'target.md'));
});

test('a file inside a linked folder counts as linked', () => {
	link(path.join(outside, 'project'), 'project');
	assert.deepEqual(locate(vault, 'project/deep/inside.md'), {
		path: path.join(outside, 'project', 'deep', 'inside.md'),
		linked: true,
		missing: false,
		vault,
	});
});

test('a link to another file in the vault counts as linked', () => {
	link('folder/plain.md', 'inner.md');
	const location = locate(vault, 'inner.md');
	assert.equal(location.path, path.join(vault, 'folder', 'plain.md'));
	assert.equal(location.linked, true);
});

test('a vault opened through a link does not mark its own files', () => {
	const alias = path.join(root, 'vault-alias');
	fs.symlinkSync(vault, alias);
	const location = locate(alias, 'folder/plain.md');
	assert.equal(location.path, path.join(vault, 'folder', 'plain.md'));
	assert.equal(location.linked, false);
});

test('a broken link gives the place it points to', () => {
	link('../outside/gone.md', 'broken.md');
	assert.deepEqual(locate(vault, 'broken.md'), {
		path: path.join(outside, 'gone.md'),
		linked: true,
		missing: true,
		vault,
	});
});

test('a chain that ends in a broken link gives the last place', () => {
	link('broken.md', 'broken-chain.md');
	assert.equal(locate(vault, 'broken-chain.md').path, path.join(outside, 'gone.md'));
});

test('a file inside a broken linked folder keeps the rest of its path', () => {
	link(path.join(outside, 'gone-folder'), 'gone-folder');
	assert.deepEqual(locate(vault, 'gone-folder/a/b.md'), {
		path: path.join(outside, 'gone-folder', 'a', 'b.md'),
		linked: true,
		missing: true,
		vault,
	});
});

test('a deleted normal file is missing but not linked', () => {
	assert.deepEqual(locate(vault, 'folder/deleted.md'), {
		path: path.join(vault, 'folder', 'deleted.md'),
		linked: false,
		missing: true,
		vault,
	});
});

test('links that point at each other do not hang', () => {
	link('loop-b.md', 'loop-a.md');
	link('loop-a.md', 'loop-b.md');
	assert.equal(locate(vault, 'loop-a.md').missing, true);
});

test('names with spaces and accents stay as they are', () => {
	const name = 'Ünï cödé – note (1).md';
	write(path.join(outside, name));
	link(path.join(outside, name), name);
	assert.equal(locate(vault, name).path, path.join(outside, name));
});

test('shorten writes the home folder as ~', () => {
	assert.equal(shorten('/home/ada/notes/a.md', '/home/ada', '/'), '~/notes/a.md');
	assert.equal(shorten('/home/ada', '/home/ada', '/'), '~');
	assert.equal(shorten('C:\\Users\\ada\\a.md', 'C:\\Users\\ada', '\\'), '~\\a.md');
});

test('shorten leaves other folders alone', () => {
	assert.equal(shorten('/home/adam/a.md', '/home/ada', '/'), '/home/adam/a.md');
	assert.equal(shorten('/mnt/a.md', '/home/ada', '/'), '/mnt/a.md');
});

test('formatPath writes each format', () => {
	link('../outside/project/deep/inside.md', 'format.md');
	const location = locate(vault, 'format.md');
	assert.equal(formatPath(location, 'full', root), path.join(outside, 'project', 'deep', 'inside.md'));
	assert.equal(formatPath(location, 'home', root), path.join('~', 'outside', 'project', 'deep', 'inside.md'));
	assert.equal(formatPath(location, 'folder', root), path.join('~', 'outside', 'project', 'deep'));
	assert.equal(formatPath(location, 'vault', root), path.join('..', 'outside', 'project', 'deep', 'inside.md'));
	assert.equal(formatPath(locate(vault, 'folder/plain.md'), 'vault', root), path.join('folder', 'plain.md'));
});
