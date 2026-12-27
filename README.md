# Shop Stock

Know what to order today.

<img src="docs/screenshots/stock.png" width="260" alt="The stock list"> 

## What it does

- Keep a name, a quantity and a minimum for each item.
- Change the quantity with large plus and minus buttons.
- Never go below zero.
- Mark items below their minimum in a strong colour.
- Show at the top how many items to order, with their names.
- Refuse a name that is already in the list.
- Remove an item, with Undo for six seconds.
- Send the order list.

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

React Native and Expo SDK 58, TypeScript, and SQLite on the phone.

## Documents

- [Requirements](docs/REQUIREMENTS.md): who it is for, what it must do and how each point is checked
- [Architecture](docs/ARCHITECTURE.md): how the code is built, and why

## Limits

- The quantity changes one by one. There is no field yet to type a new number.
- If the phone is lost, the list is lost too.
- It was used in a browser. It has not been tried on a real phone yet.

The names and amounts in the app are invented examples.

## License

MIT. You may use, change and share this code, also in paid products, as long as you keep the copyright notice. See [LICENSE](LICENSE).
