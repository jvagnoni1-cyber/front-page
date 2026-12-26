# Front Page

Students get the same facts, photos, quotes and headlines about one event, and build a front page from them.

Plain HTML, CSS and JavaScript. No build step, no accounts, no server, no outside requests.

## Run it

Double-click `index.html`, or put this folder on GitHub Pages: Settings, Pages, Deploy from a branch, then pick the branch and folder.

## Add a story

1. Copy `stories/story-1` and give the copy the next free number: `stories/story-6`, then `stories/story-7` and so on.
2. Edit its `story.js`.
3. Replace the pictures in its `photos` folder.

It appears on the start screen on the next load. Nothing else needs changing. Gaps of one or two numbers are fine.

If a story file has a typing mistake, the start screen names the file.

### What goes in `story.js`

| Part | What it is |
| --- | --- |
| `title`, `summary` | Shown on the start screen |
| `subject` | Finishes the line "Readers will see ... as" |
| `date` | Printed on the front page |
| `facts` | 8 facts |
| `photos` | 10 photos: `file` is the picture's name, `needed` says what it shows |
| `quotes` | 6 quotes: `name`, `role`, `text` |
| `headlines` | 6 headlines |

Order does not matter. Everything is shuffled for each new page.

### Swap a photo

The photos were made with AI. The people in them do not exist. Photos 2 and 3 in every story show the same moment.

To use your own, save it over the old one with the same name, such as `photo-01.jpg`. Or use any name and change `file`. JPG, PNG and WebP all work. About 1500 pixels on the long side is plenty.

If students already have saved pages, add new items to the end of a list. Changing the order swaps what is on their pages.

## Printing

Print locks the page for good. To try another version, start a new page. On a shared laptop, the private line stays hidden until the class has typed three words.

"Left on the floor" works out facts from the fact box and the ones students tick as used in their own paragraph.

## Saving and comparing

These are under **More** on a page.

- **Save picture** makes a PNG of a printed page, 2000 by 2680 pixels. Browsers block this when the site is opened by double-clicking `index.html`. It works on GitHub Pages.
- **Save project** makes a small `.json` file of a page, printed or not. It works either way. It includes the private line, which stays hidden in the app until the class has typed three words.

On the start screen:

- **Load project files** adds pages from other laptops. Pick several files at once. Nothing already on the laptop is replaced.
- **Compare pages** puts 2 to 4 pages on the same story side by side.

Every laptop needs the same stories. A project file stores which photo, quote or fact was used, not a copy of it.

## Outlets

Words are in `outlets/outlets.js`. Type, colour and layout style are in `outlets/outlets.css`.

## Where student work is kept

In the browser on that laptop, and nowhere else. "Delete my work" removes it. Clearing browser data removes it too. Safari also deletes it if the site is not used for seven days.

## Folders

- `js`, `css`: the app
- `fonts`: open-licensed fonts, with their licences
