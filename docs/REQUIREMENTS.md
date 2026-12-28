# Shop Stock: requirements

Version 2.0, 28 December 2026

## 1. Purpose

**Problem.** An item is missed only when a customer asks for it. Counting everything each evening takes too long.

**Users.** Owners of small shops, kitchens and home businesses with up to about a hundred items.

**Goal.** The first line on the screen says what to order today, and one tap writes the order.

## 2. User stories

- As a shop owner I see in one second what is running low.
- As a helper I change a number with my thumb while I hold a box in the other hand.
- As a buyer I send the whole order to my supplier as one message.
- As an owner I see what sells, what stands still, and how much money is on the shelf.

## 3. Functional requirements

| No. | The app must | It is right when | Checked by |
|---|---|---|---|
| FR-1 | Keep a name, a quantity and a minimum for each item, and a cost and a category if wanted. | Name, quantity and minimum are needed to add an item. | Unit test and browser check |
| FR-2 | Change the quantity with large plus and minus buttons. | The buttons are at least 44 points in size. Fast taps are all counted. The rows stay in their place while tapping. | Browser check |
| FR-3 | Never go below zero. | “−” at zero changes nothing. A sale of more than there is gets refused. | Unit test and browser check |
| FR-4 | Mark items below their minimum. | An orange border and bar, and the word “Low” or “Empty”. Exactly the minimum is still enough. | Unit test and browser check |
| FR-5 | Show at the top how many items to order, with their names. | “2 items to order today”, “1 item to order today” or “Nothing to order today”. | Unit test and browser check |
| FR-6 | Refuse a name that is already in the list. | A message says so, and the old item stays as it was. | Unit test and browser check |
| FR-7 | Remove an item, with Undo for six seconds. | “Undo” brings it back with its history. | Browser check |
| FR-8 | Send the order list. | WhatsApp opens with one line for each chosen item and the number to bring. | Unit test for the text; browser check for the link. Not checked with WhatsApp on a phone yet |
| FR-9 | Write down a sale, new goods and a count. | The form says first what will be on the shelf. “Undo” takes it back. | Unit test and browser check |
| FR-10 | Show the history of each item. | Grouped by day, the newest first, each with the number afterwards. Taps within five minutes are one line. | Unit test and browser check |
| FR-11 | Suggest how much to order. | So much that the shelf has twice the minimum. Every number can be changed, and items can be added or left out. | Unit test and browser check |
| FR-12 | Remember what is on the way. | The app asks whether the order was sent. Then the items leave the order list until they arrive. | Unit test and browser check |
| FR-13 | Put a delivery on the shelf. | One item or all of them. “Undo” makes them wait again. | Browser check |
| FR-14 | Find items. | By level, by category and by name, without looking at capitals. | Unit test and browser check |
| FR-15 | Show the value of the stock, the sales of seven days, the best sellers of 30 days, and what did not sell. | Only sales count as sold, not counts. | Unit test and browser check |
| FR-16 | Welcome a new person, who starts empty or with examples. | “Start” leaves no example behind, and never deletes the list of someone who used version 1. | Browser check for a new installation. The change of an old database was tried separately |
| FR-17 | Save, delete and restore all data. | After deleting and restoring, the list and the value are the same. | Browser check |

“Unit test” means the tests in this repository. “Browser check” means a script that used the web version like a person. None of the points has been checked on a real phone yet.

## 4. Rules

- Low means quantity < minimum.
- The bar is full at twice the minimum.
- Quantities are whole numbers. A cost is in whole rupees.
- An item that is on the way is not in the headline, also when it is low.
- “Enough for” is the quantity divided by the sales of a day in the last 30 days.
- The value of the stock is quantity × cost. Items without a cost count as zero, and the screen says how many have one.

## 5. Data

| Table | Content |
|---|---|
| items | id, name (unique, capitals do not matter), quantity (0 or more), minimum (0 or more), cost, category, ordered (on the way) |
| movements | id, item_id, kind (sale, arrival or count), change, at (local time), tapped. Deleted together with the item |
| settings | one row at most: shop name, WhatsApp of the supplier, and whether only examples are saved |

The welcome pages offer a few invented examples to look around. “Start” removes them.

## 6. Quality requirements

| Topic | Requirement |
|---|---|
| Offline | Everything works without internet. Only WhatsApp itself needs it. |
| Data | The data stays on the phone. The app sends nothing anywhere by itself. |
| Safe saving | Changes are saved one after another, in the order they were made. If saving fails, a message says so. |
| Backup | All data can be saved as a file, deleted, and restored. A wrong file changes nothing. |
| Light and dark | Follows the phone, or the choice in the settings. Text has a contrast of at least 4.5 to 1 in both. |
| Motion | Short, and less of it when the phone asks for less motion. |
| Small screens | Works from 360 points wide, without scrolling sideways. |
| Accessibility | Every button and field has a spoken name. State is never shown by colour alone where a mistake would matter. |
| Language | Short, plain English. |
| Platforms | Android 7 or newer, iOS 16.4 or newer, and current browsers. |

## 7. Not part of version 2

- Barcodes
- Selling prices and profit
- Several shops, several suppliers or several phones

## 8. Known limits

- The app cannot see whether an order was really sent. It asks.
- Changes to the numbers of an order are forgotten when the app is closed before sending.
- The backup is a file that the person saves. Nothing is copied to a server automatically.
