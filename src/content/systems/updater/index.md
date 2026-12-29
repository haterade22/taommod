---
title: 'A Safer TAOM Updater'
order: 15
track: 'Tools'
status: tools
teaser: 'The TAOM launcher installs TAOM, keeps it current, and now starts the co-op tools and sends crash reports.'
header: ./header.webp
date: 2026-12-06
source: '2026-12-systems/text/4-launcher.md'
---
Friends of the Free Peoples, and servants of the Shadow,

The TAOM Launcher is the gate to everything else. It installs TAOM, keeps it current, and now starts the co-op tools and sends crash reports. In three days it went from **2.2.16 to 2.2.19**. You do not need to download anything: the launcher updates itself when you start it.

**The short version**
- **Signed by us:** the launcher carries our own signature, and its updater refuses a launcher without it
- **Co-op in one click:** a new CO-OP card starts the Client Launcher and the Server Tool
- **Crash reports:** after a crash, send the files to the team with one click
- **A safer Uninstall:** it never deletes in your game folder
- **The right version on every channel:** no more "Up to Date" for the wrong build
- **New to the launcher?** Below is every step, one click at a time

![overview](./01_updater.webp)

## How to use the TAOM Launcher

New to TAOM, or helping a friend? Here is every step, one click at a time. The numbers in this picture show what each part of the window does.

![map](./02_updater_numbered.webp)

### Get started

1. Download the TAOM Launcher from [taommod.com/download](https://taommod.com/download/).
2. Double-click it. If Windows shows a blue box "Windows protected your PC", click **More info**. The publisher must be **Michael Williams**. Then click **Run anyway**.
3. The launcher says **Admin Privileges Needed**. Click **Restart as administrator**.
4. Windows asks if this app may make changes to your PC. Check the line **Verified publisher: Michael Williams**, then click **Yes**. Another name? Click **No** and tell us in the TAOM Discord.
5. Everyone can play the Public Build. With development access you can also play the Development Build: click the gear at the top right, click **Link Discord Account**, and sign in to Discord in your browser.
6. When you see **Thank you for supporting TAOM**, click **Switch**. The picture below still shows the older words, “You have development access!”; the button is the same.
7. Click **Download Update**. The first time, this button installs TAOM. Wait until you see **Update Complete**.

![start](./03_get_started.webp)

### Every day

1. Start the game from Steam, as always. The TAOM Launcher does not start the game.
2. In the Bannerlord launcher, turn on the mods in the order of the **Load Order Guide**, on the right of the TAOM Launcher.
3. When a new version comes, the TAOM Launcher tells you when it starts: **Update to** and the version. Click **Download Update** again.
4. Want updates by themselves? Click the gear and tick **Update automatically**.
5. To play together, scroll down to **CO-OP**. Click **Join a friend** or **Host a server**.
6. Something wrong? Click the wrench at the top right, then **Send my logs**. Post the code you get in the TAOM Discord.
7. To uninstall, click the wrench and scroll to the end. Click **Uninstall Mod**, then **Yes, Uninstall**. This deletes the TAOM Launcher's own files. TAOM's folders in the game's Modules folder stay: delete them by hand.

**Keep your own mods in their own folders.** An update removes files in TAOM's folders that TAOM does not ship.

![daily](./04_every_day.webp)

## What changed this week

![releases](./05_launcher_releases.webp)

### Signed with our own name (2.2.16)

Since 2.2.16 the launcher is signed with our own certificate, and Windows shows **Michael Williams** as the publisher. The small program that installs launcher updates checks that signature, and it refuses a launcher without it.

### Co-op in one click (2.2.16)

Scroll down to the **CO-OP** card. **Join a friend** starts the Client Launcher, and **Host a server** starts the Server Tool. The first click downloads the tool, checks it, and starts it. Our co-op newsletter has the full story.

### Crash reports (2.2.19)

After a crash, the launcher offers to send the crash files to the team, and gives you a code to post in Discord. Our crash report newsletter has the full story.

### A safer Uninstall (2.2.17 to 2.2.19)

- **2.2.17:** "Uninstall mod" deletes nothing when its mod folder is the game folder, holds the game or sits inside it, or is a drive or a Windows folder. It no longer follows links out of the mod folder, and it tells you why it stopped.
- **2.2.18:** "Remove config files" now deletes the launcher's real cache. Before, it deleted a folder the launcher no longer used, and the cache stayed.
- **2.2.19:** the Uninstall panel now says what it deletes. TAOM's modules in the game's Modules folder stay, and the panel tells you how to remove them by hand.

### The right version on every channel (2.2.16)

A tester saw an older Patreon build shown as "Up to Date" under Testing. A file check of TAOM takes minutes, and a channel change during the check gave the old channel's result to the new one. Now the channel lists stay locked while the launcher works, and each check counts for the channel it started with. A launcher that shows the wrong version corrects it at the next check for updates.

### For mod authors (2.2.16)

An update or a repair now stops before it changes anything when a module we ship holds work files in its AssetSources folder that our release does not have. Before, the update would have deleted them.

I hope you see what we are trying to do. Build out core and vital systems that all work together to provide you the ultimate experience in a Lord of the Rings setting with Bannerlord... for now ;)
