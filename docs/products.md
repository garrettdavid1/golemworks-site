# Products

Open **Products** in the sidebar. A product is what someone works on: one or more repos (Golemworks is its app, its hub and its site), or the share of a big repo that belongs to it (one repo can hold an EHR, a billing app and the libraries they share). When you want to understand how one product works, the Products page shows you that product and leaves the rest of the repo out.

## Suggested products

Golemworks suggests products from each repo's architecture map:

- Repos that belong together, such as golemworks, golemworks-hub and golemworks-site, become one product.
- A repo with several apps (folders under apps/ or services/) becomes one product per app, with the libraries that app uses. A library two apps share is in both.
- Apps can sit one folder lower, as in an Nx monorepo. apps/browser/ehr (the web app) and apps/server/ehr (its server) share the name ehr, so they make one product with the libraries each uses. A folder inside an app, such as apps/web/functions, belongs to that app, and so does a function folder named after it, such as apps/lambda/admin-pre-token-generator for admin.
- Apps that call each other over http, such as a web app and the api it calls, are suggested as one product, however many apps call in a ring.
- An app's product holds the libraries its running code uses. Tests, seed files, mocks, stories, build configs and e2e projects don't count, and nothing is followed on through tools/ or scripts/, which touch every app's code. So a database library's seed script doesn't pull another app's database into this product.
- A product is named after its app folder: apps/browser/order-desk is Order Desk, and a short name like ehr is written EHR.

Suggestions wait on the **Suggested** tab, so the **Products** tab holds only the products you confirmed; each tab's count says how many it holds. Each tab is a table of name, repos and parts (the Suggested tab adds why it was suggested). Click a column's header to sort by it, and click again to reverse; the order stays until you change it. Click a row, or press Enter on it, to open the product's map, and use the up and down arrows to move between rows. On a narrow window each product shows as a short block of lines. Press **Confirm** to keep a suggestion (it moves to Products), or **Dismiss** to make it go away for good. **Rename** changes its name; **Remove** takes away one you confirmed. **Add product** makes your own: give it a name and tick its repos.

## Finding your way

The top left of the page shows where you are: a trail of the pages above this one, such as Products › Shop › acme/shop, with the open page's title under it, naming the product or repo and its view (data flow, code imports). Click any earlier step to go back to it. The back arrow, or Alt+Left, goes up one page.

## Data flow and code imports

A product's map and a repo's map each have two views, switched at the top: **Data flow** (the one a map opens on) and **Code imports**. Your choice is kept for both maps.

In **Data flow** an arrow runs the way data moves, colored by how it moves (HTTP, shared database, file, queue, schedule) and labeled, once Claude has checked the flows, with the first few words on what moves. Point at a box, or reach it with Tab, to see only what it trades data with: the box, its arrows and the boxes at their other ends stay bright, with each arrow's words in full, and the rest fades. Point at an arrow to see only that arrow and its two boxes. Click an arrow to keep it lit, and click it again, press Escape or click an empty spot to let go; on a phone, tap a box or an arrow. A box that opens its repo opens on a click, or on a second tap. The picture uses the full width of the page, each arrow enters a box at a point of its own, and a label is drawn only where it covers no box, no other arrow and no other label; a note under the picture says how many were left off, and turning kinds off makes room for them. On a phone the boxes stack in a column. A call to a service that only reads points from that service to the one asking, so a product that pulls records from an EHR shows the EHR as a source; a call that reads and writes has a head at each end. Golemworks tells the two apart when the call goes through a TypeScript axios client generated from the service's API; any other call, and one that may write, points from the caller. A map built by an older version shows this after its next build. A part outside the product that sends it data or takes data from it is drawn too, as a dashed box marked "not in this product". A shared database is drawn once, as a box of its own with an arrow from the app that owns it and one to each app that reads it; outside systems sit in a band at the bottom, and timed jobs come from a Schedule box. A solid arrow was found in the code, a dotted one is a guess still to check, and a dashed one is a call Claude named with no code found for it. The chips above the picture turn each kind on and off. Read the list under the picture, or rest the pointer on an arrow, for the files and lines that show each flow. On a product's data flow the list also has each call between its repos.

**Code imports** is the picture described below: which part uses which.

## A product's picture

Click a product to see it drawn: every part of its repos in one picture, each repo in its own color (the key above the picture says which). Under each part's name is what it does, or its folders until Claude has said; a part that is the whole repo says the whole repo. The picture is in bands: apps and UI on top, services in the middle, data and storage at the bottom, so an arrow from a part to one it uses mostly runs down. A dashed arrow is one repo calling another, such as the app talking to the hub, labeled with how (http, websocket). Click a part to open its repo. Below the picture you can add a repo to the product or remove one.

## A repo through the product's lens

Open a repo from a product and **Show only** that product is on: parts outside the product are hidden, and the page says how many (Data flow still draws the ones the product trades data with, marked "not in this product"). Turn it off to see the whole repo, with the parts outside the product drawn with dashed edges. Each part has an **In** box: tick or untick it to say whether the part belongs to the product. Open a repo on the **Repos** page and you see all of it. A part that a later scan finds is not added to a product you confirmed: turn Show only off to see it, and tick **In** to add it.

## Scanning a repo

Scan repos on the **Repos** page in the sidebar: Products suggests products from the maps a scan draws. With no repo scanned yet, the empty Products page has an **Open Repos** button.
