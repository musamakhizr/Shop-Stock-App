# Shop Stock: architecture

## Overview

One app on one phone. There is no server.

```
mobile/
  src/app/           the pages and tabs (Expo Router), one short file for each address
  src/brand.ts       name and colours of the app
  src/store.ts       the data for all screens, and one queue for changes
  src/domain/        levels, orders, history and messages: plain functions with tests
  src/data/          reads and writes the database
  src/features/      the screens and their parts
  src/kit/           colours, motion and components, the same in all my apps
```

The parts depend on each other in one direction:

```
features  ->  data  ->  domain
```

`domain` knows nothing about screens, storage or React. So the sums can be tested in milliseconds, and the look can change without touching a rule.

## Decisions

### Every change is a movement

A quantity never changes alone. The function that changes it also writes a row into `movements`, in the same transaction, so the history always explains the number. The second migration turns the old quantity of each item into a first count, so nobody loses a number.

### Taps join into one line

Eight taps on minus are one sale of eight. A tap joins the last movement when that one was also made by tapping, less than five minutes ago. The new number is read and written inside the database, one tap after another, so two fast taps cannot both start from the same old number.

### The rows stay under the thumb

The list is sorted by need, but not after each tap: an item that comes above its minimum would jump away while the person is still tapping. `useSteadyList` sorts again when the page is opened, or when a filter or the search changes.

### The app asks whether the order was sent

It can open WhatsApp, but it cannot see what happens there. So it asks once, and only a “yes” marks the items as on the way.

### “Start” deletes examples, never a stock list

The database remembers whether it holds nothing but the invented examples. Someone who comes from version 1 sees the welcome pages too, and keeps everything.

### SQLite on the phone, and a queue for writes

The database enforces its own limits with CHECK and UNIQUE, so wrong data cannot get in. The store runs one change after another. If one fails, a message says so and the screen shows what is really saved.

### One kit for all screens

`src/kit` has the colours, motion, buttons, sheets, charts, the welcome pages and the settings. It is developed in a project of its own and copied into the app, so this repository works alone. Nothing in the kit knows this app: colours come from `src/brand.ts`. Every pair of text and background colour is tested for a contrast of 4.5 to 1, in the light and the dark theme.

### Motion explains, it does not decorate

A sheet follows the finger, a new row fades in, a bar grows to its value. Movement runs on the UI thread with Reanimated and takes about a quarter of a second. When the phone asks for less motion, there is less motion.

### A backup is a plain file

The settings can save all tables as one JSON file and bring them back. The file names the app and the version of the database. A file of another app or of a newer version is refused before anything is changed, and restoring is one transaction: everything or nothing.

## Changing the database

Add a new entry to `MIGRATIONS` in `src/data/database.ts`. Never edit an entry that people already have on their phones. The app runs the missing ones at the next start, each in one transaction.
