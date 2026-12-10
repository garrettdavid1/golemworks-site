# Products

Open **Products** in the sidebar. A product is what someone works on: one or more repos (Golemworks is its app, its hub and its site), or the share of a big repo that belongs to it (one repo can hold an EHR, a billing app and the libraries they share). When you want to understand how one product works, the Products page shows you that product and leaves the rest of the repo out.

## Suggested products

Golemworks suggests products from each repo's architecture map:

- Repos that belong together, such as golemworks, golemworks-hub and golemworks-site, become one product.
- A repo with several apps (folders under apps/ or services/) becomes one product per app, with the libraries that app uses. A library two apps share is in both.

A suggestion is marked **suggested**. Press **Confirm** to keep it, or **Dismiss** to make it go away for good. **Rename** changes its name; **Remove** takes away one you confirmed. **Add product** makes your own: give it a name and tick its repos.

## A product's picture

Click a product to see it drawn: every part of its repos in one picture, each repo in its own color (the key above the picture says which). The picture is in bands: apps and UI on top, services in the middle, data and storage at the bottom, so an arrow from a part to one it uses mostly runs down. A dashed arrow is one repo calling another, such as the app talking to the hub, labeled with how (http, websocket). Click a part to open its repo. Below the picture you can add a repo to the product or remove one.

## A repo through the product's lens

Open a repo from a product and **Show only** that product is on: parts outside the product are hidden, and the page says how many. Turn it off to see the whole repo, with the parts outside the product drawn with dashed edges. Each part has an **In** box: tick or untick it to say whether the part belongs to the product. Open a repo straight from the Repos list and you see all of it. A part that a later scan finds is not added to a product you confirmed: turn Show only off to see it, and tick **In** to add it.

## Scanning a repo

Under **Repos**, type a repo (owner/repo or its GitHub link) and press **Scan**. Golemworks reads it from GitHub and draws its map; the first scan also has Claude name the parts, which takes about a minute and uses some Claude usage. **Scan again** rebuilds a map you already have, keeping the names you gave. After that, Golemworks keeps scanned repos up to date in the background, unless that is turned off in its config. If a scan fails (a mistyped name, or a repo your GitHub sign-in cannot read), the repo stays in the list and says why; fix it and press **Scan** again. The same maps power **PR quality**.
