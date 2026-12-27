# Shop Stock: requirements

Version 1.0, 27 December 2026

## 1. Purpose

**Problem.** An item is missed only when a customer asks for it. Counting everything each evening takes too long.

**Users.** Owners of small shops, kitchens and home businesses with up to about a hundred items.

**Goal.** The first line on the screen says what to order today, and one tap writes the order.

## 2. User stories

- As a shop owner I see in one second what is running low.
- As a helper I change a number with my thumb while I hold a box in the other hand.
- As a buyer I send the whole order to my supplier as one message.

## 3. Functional requirements

| No. | The app must | It is right when | Checked by |
|---|---|---|---|
| FR-1 | Keep a name, a quantity and a minimum for each item. | All three are needed to add an item. | Browser check |
| FR-2 | Change the quantity with large plus and minus buttons. | The buttons are at least 44 points in size. Fast taps are all counted. | Browser check |
| FR-3 | Never go below zero. | “−” at zero changes nothing. | Browser check |
| FR-4 | Mark items below their minimum in a strong colour. | Orange border, number and bar. Exactly the minimum is still enough. | Unit test and browser check |
| FR-5 | Show at the top how many items to order, with their names. | “2 items to order today”, “1 item to order today” or “Nothing to order today”. | Unit test and browser check |
| FR-6 | Refuse a name that is already in the list. | A message says so, and the old item stays as it was. | Browser check |
| FR-7 | Remove an item, with Undo for six seconds. | “Undo” brings it back in the same place. | Browser check |
| FR-8 | Send the order list. | WhatsApp opens with one line for each low item. | Unit test for the text; browser check for the link. Not checked with WhatsApp on a phone yet |

“Unit test” means the tests in this repository. “Browser check” means a script that used the web version like a person. None of the points has been checked on a real phone yet.

## 4. Rules

- Low means quantity < minimum.
- The bar is full at twice the minimum.
- Quantities are whole numbers.

## 5. Data

| Table | Content |
|---|---|
| items | id, name (unique, capitals do not matter), quantity (0 or more), minimum (0 or more) |

The first start adds a few invented examples, so the screen is not empty.

## 6. Quality requirements

| Topic | Requirement |
|---|---|
| Offline | Everything works without internet. Only WhatsApp itself needs it. |
| Data | The data stays on the phone. The app sends nothing anywhere by itself. |
| Safe saving | Changes are saved one after another, in the order they were made. If saving fails, a red message says so. |
| Small screens | Works from 360 points wide, without scrolling sideways. |
| Accessibility | Every button and field has a spoken name. State is never shown by colour alone where a mistake would matter. |
| Language | Short, plain English. |
| Platforms | Android 7 or newer, iOS 16.4 or newer, and current browsers. |

## 7. Not part of version 1

- Barcodes
- Prices and the value of the stock
- Several shops or several phones
- Sales reports

## 8. Known limits

- The quantity changes one by one. There is no field yet to type a new number.
- If the phone is lost, the list is lost too.
