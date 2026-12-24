# Real path

An [Obsidian](https://obsidian.md) plugin that shows where the open file really is on your computer.

If you put symbolic links in your vault, Obsidian shows the path of the link. Real path follows the link and shows the path of the file behind it, in one line above the note.

![A linked note in Obsidian. The line above it shows ~/projects/website/README.md, then a copy icon and a folder icon.](images/screenshot.png)

## What it does

- Shows the real path of the open file. Works for notes, canvases, bases, images and PDFs, in split panes and pop-out windows.
- Follows links to files, and links to folders with files inside.
- Says "(broken link)" when the target is gone, and shows where the link pointed.
- Copies the full path when you click the path or the copy button.
- Opens the folder with the file selected when you click the folder button. It is named **Show in Finder** on macOS, **Show in Explorer** on Windows and **Show in file manager** on Linux.

Both actions are also commands, so you can give them hotkeys: **Copy path** and **Show in Finder**.

## Settings

| Setting | Options | Default |
| --- | --- | --- |
| Path format | Home folder as `~`, full path, relative to the vault, folder only. Copying always gives the full path. | Home folder as `~` |
| Buttons | Icons or text. | Icons |
| Position | Header next to the title, own line above the file, or status bar. The status bar shows only the active file, and only in the main window. | Own line above the file |
| Only show linked files | Hides the path for files that are really in the vault folder. | Off |

Where space is short, the header and the status bar cut the start of the path. Hover over it to see all of it.

## Privacy

- The plugin makes no network requests.
- It never changes, moves or creates your files. It saves only its own settings.
- It looks outside your vault for one reason: to follow a link and find out where the file is. It does not read what is in the file.

## Install

You need Obsidian 1.15.0 or later on a computer. The plugin does not run on phones and tablets.

1. Download `main.js`, `manifest.json` and `styles.css` from the [latest release](https://github.com/arieel-ost/obsidian-real-path/releases/latest).
2. Put them in the folder `.obsidian/plugins/real-path/` inside your vault.
3. Restart Obsidian and turn on **Real path** in **Settings → Community plugins**.

## Good to know

- Tested on macOS with Obsidian 1.15.0 and 1.16.2. Windows and Linux are not tested yet. If something looks wrong there, please [open an issue](https://github.com/arieel-ost/obsidian-real-path/issues).
- Obsidian leaves out links that are already broken when the vault opens. You see "(broken link)" when the target disappears while the file is open.

## Build it yourself

You need Node.js 22.18 or later.

```bash
npm install
npm test
npm run lint
npm run build
```

## Who makes it

Real path is made by [Arielle Ostankova](https://www.linkedin.com/in/arielle-ostankova/), founder of [Artware Studio](https://artware.studio/en/), a web studio in Munich.

We design and build websites, shops and portals for brands and companies. If you need one, [say hello](https://artware.studio/en/) :)

## License

[MIT](LICENSE)
