# Night Ledger classes

These are the only classes the app calls. A work item with none of this language comes back as "not enough to call".

| Class | What the words are describing | Who runs the next check |
| --- | --- | --- |
| Rate parity | The price a guest can see does not match the priced rate. | Revenue analyst |
| ARI push | Availability, rates, or inventory are not reaching a channel. | Channel operations |
| Restriction | Minimum stay, closed-to-arrival, or closed-to-departure. | Revenue analyst |
| Reservation delivery | A channel booking never landed in the property system. | Property, then channel operations |
| Oversell | More rooms are sold than the house can hold. | Property and revenue analyst |
| Group block | Allotment, cutoff, pickup, or the release back to transient inventory. | Revenue analyst |
| Mapping | A room type or rate plan code does not match the channel. | Channel operations |
| Payment or folio | A card or a virtual card will not post, or the folio is wrong. | Property front desk |

## Exposure

Exposure is a label from the class and the words in the work item. It is not a forecast and it is not a money amount.

- Walk risk: an oversell or a walk, or a reservation that never landed while a guest is due or already here.
- Guest waiting: a guest is at the desk or in house and payment will not post.
- Parity exposure: the public price and the priced rate disagree.
- Silent loss: a channel can hide or mis-state sale without a guest at the desk. Used for an ARI push, a restriction, or a mapping failure.
- Routine: the class is clear enough to start, and the text does not describe a guest waiting or a walk.
- Need facts: there is not enough incident language to choose a class.

When the call is split, the exposure follows the leading class only. Say that it is not settled.

## Facts the desk tries to read

Property, channel, stay, room type, rate plan, confirmation, and group block. Four fictional properties are recognized by name: The Marlowe (MAR-01), Harbor & Pine (HBR-014), Cedar House (CED-7), and Glass Wharf Inn (GLW-2). Four fictional channels are recognized by name: Northstar, Coastline, Staywell, and Wharfbook. Any other property is used only when the work item states a property code.

## What the app will not do

It will not change a rate, an inventory count, or a reservation. It will not invent a confirmation number. It posts a comment only when a person asks it to, and the comment is the shift note the app composed.
