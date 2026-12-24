# Real path

An [Obsidian](https://obsidian.md) plugin that shows where the open file really is on your computer.

If you put symbolic links in your vault, Obsidian shows the path of the link. Real path follows the link and shows the path of the file behind it, in one line above the note.

![A linked note in Obsidian. The line above it shows ~/projects/website/README.md, the word link, and a Show in Finder button.](images/screenshot.png)

## What it does

- Shows the real path of the open file. Works for notes, canvases, bases, images and PDFs, in split panes and pop-out windows.
- Marks files that come through a link with "(link)". This includes files inside a linked folder.
- Marks a link as "(broken link)" when its target is gone, and shows where it pointed.
- Copies the full path when you click it.
- Opens the folder with the file selected when you click **Show in Finder**. On Windows the button says **Show in Explorer**, on Linux **Show in file manager**.

Both actions are also commands, so you can give them hotkeys: **Copy path** and **Show in Finder**.

## Settings

| Setting | Default | What it changes |
| --- | --- | --- |
| Position | Above the file | Puts the path above each file or in the status bar. The status bar shows only the active file, and only in the main window. |
| Only show linked files | Off | Hides the path for files that are really in the vault folder. |
| Shorten home folder | On | Writes your home folder as `~`. Copying always gives the full path. |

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

## License

[MIT](LICENSE)
