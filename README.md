# Shop Stock

Know what to order today.

<img src="docs/screenshots/stock.png" width="200" alt="The stock list"> <img src="docs/screenshots/item.png" width="200" alt="One item"> <img src="docs/screenshots/sale.png" width="200" alt="Writing down a sale"> <img src="docs/screenshots/order.png" width="200" alt="The order list">

<img src="docs/screenshots/on-the-way.png" width="200" alt="What is on the way"> <img src="docs/screenshots/overview.png" width="200" alt="Overview"> <img src="docs/screenshots/new-item.png" width="200" alt="A new item"> <img src="docs/screenshots/welcome.png" width="200" alt="Welcome">

<img src="docs/screenshots/stock-dark.png" width="200" alt="The stock list in the dark theme"> <img src="docs/screenshots/settings.png" width="200" alt="Settings in the dark theme">

## How it works

```mermaid
flowchart TD
  stock["The shelf: the emptiest item comes first"] --> change["Sold, arrived, or counted"]
  change --> zero{"Would it go below zero?"}
  zero -- "yes" --> refuse["Not possible"]
  zero -- "no" --> saved[("Database on the phone")]
  saved --> low{"Below the minimum?"}
  low -- "no" --> stock
  low -- "yes" --> ordered{"Already on the way?"}
  ordered -- "yes" --> wait["Shown as on the way, not ordered twice"]
  ordered -- "no" --> list["Order list, filled up to twice the minimum"]
  list --> edit["Change the numbers, add other items"]
  edit --> whatsapp["Send the list by WhatsApp"] --> wait
  wait --> arrived["Arrived: one tap puts it on the shelf"] --> saved
  saved --> history["History of each item, and how many days it lasts"]
  saved --> overview["Value of the stock, best sellers, what stands still"]
```

Every change of a quantity is kept as a movement, so the history explains the number on the shelf.

## What it does

- Show at the top how many items to order, with their names. The emptiest shelf comes first.
- Change a quantity with large plus and minus buttons. It never goes below zero.
- Write down a sale, new goods or a count, with Undo.
- Keep the history of each item, how much of it was sold, and how many days it will last.
- Write the order list, filled up to twice the minimum, and send it by WhatsApp.
- Remember what is on the way, so nobody orders it twice.
- Put a whole delivery on the shelf with one tap.
- Show what the stock is worth, the best sellers, and what is standing still.
- Search, and filter by level and category.
- Save a backup and restore it. Light and dark theme.

**Server:** none, because one shop and one phone. Two phones with the same stock would be the reason to add one.

## Run it

You need [Node.js](https://nodejs.org) 22.13 or newer.

```
cd mobile
npm install
npm start
```

Then press `w` for the browser, or scan the QR code with Expo Go on your phone. The phone and the computer must be in the same Wi-Fi.

## Check it

```
cd mobile
npm run check
```

This runs the type check and the unit tests.

## Built with

React Native and Expo SDK 58, TypeScript, Expo Router, Reanimated, Gesture Handler, and SQLite on the phone.

## Documents

- [Requirements](docs/REQUIREMENTS.md): who it is for, what it must do and how each point is checked
- [Architecture](docs/ARCHITECTURE.md): how the code is built, and why
- [Privacy](docs/PRIVACY.md): what is saved, and where
- [Changes](CHANGELOG.md): what is new in each version

## Limits

- The app cannot see whether an order was really sent. It asks.
- The list is only on the phone. Save a backup in the settings now and then.
- It was used in a browser. It has not been tried on a real phone yet.

The names and amounts in the app are invented examples.

## License

MIT. You may use, change and share this code, also in paid products, as long as you keep the copyright notice. See [LICENSE](LICENSE).
