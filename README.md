# Class Island

Classroom quiz games where every right answer helps build an island.

Teachers make classes and question sets, host games and see reports. Students play fourteen games, collect 42 characters and 24 animals, grow an island, and sail a class ship to eight regions over the year.

Play it: https://jackhueter12-stack.github.io/class-island/

## Good to know

This is an early version.

- **Hosted games work between devices.** The teacher hosts a game, and players type the Game ID on their own device. The teacher's page has to stay open, because it runs the game.
- Players' pages connect straight to the teacher's page. The free PeerJS service introduces them, and nothing from the game is stored online. Some school networks may block this kind of connection.
- [Terms of Service](https://jackhueter12-stack.github.io/class-island/#terms) and [Privacy](https://jackhueter12-stack.github.io/class-island/#privacy)
- **Question sets can be shared as a link.** Students open it and practice on any device.
- Accounts, classes and islands are saved in the browser you use, so they don't follow you to another computer. You can save a copy to a file and open it there. Please don't enter real student information, and use nicknames in games.

## The code

The readable code is in `src/`. `site.js` is the same code packed into one small file. To pack it again, run `npm install`, then `node build-site.mjs <folder>` inside `src/`. The other `.js` files next to `index.html` are from an older version and aren't used.

React, HTM, PeerJS and QR Code Generator are used under their own open source licenses. Fonts are under the SIL Open Font License. The characters, art and code of Class Island are © 2026, all rights reserved.
