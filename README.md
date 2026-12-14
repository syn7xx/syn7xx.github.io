# TALES FROM THE TERMINAL

> *"That is not dead which can eternal lie, and with strange aeons even death may die."*

This is not a website. It is a haunted house with a URL — a single hand-written
HTML file that flickers like a tape left too long in the machine. There is a
graveyard that breathes, a skull that watches you read, and a board in the
front room that spells things you did not ask for. Everything you see is one
page. No framework, no build step, no scaffolding. Just the dark and a little
three.js.

Stay long enough and the walls start talking.

---

## ⚰ What is buried here

| The thing | What it is |
|-----------|------------|
| `index.html` | The whole séance — HTML, CSS, JS. The skull's bones are sewn into it as base64, so it haunts even offline. |
| `skull.glb` | The skull itself, in the open, over http(s). Courtesy of Jake K-H (CC BY · Poly Pizza). |
| `404.html` | The grave you fall into when a link dies. GitHub Pages finds it on its own. |
| `data.json` | A preserved specimen: your repos, frozen so the living API is not tormented on every visit. The contribution streak is fetched live on the page. |
| `scripts/snapshot.mjs` | The embalmer. Regenerates `data.json` with a real token. |
| `.github/workflows/snapshot.yml` | The ritual. Runs at dawn — daily, and whenever something changes. |
| `og.png` | The share-preview card — how the house looks from the street. |
| `manifest.webmanifest` + `icon-*.png` | For install / "add to home screen" — the sigil as an app. |

---

## 🩸 Why `data.json` exists (a warning about limits)

The living GitHub API only lets an uninvited guest knock **sixty times an hour**
before it slams the door. Come as a stranger and you find empty graves.

So the crypt keeps its own record. A small ritual runs on schedule, borrows a key
(`GITHUB_TOKEN`, five thousand knocks an hour), and writes what it finds into
`data.json`. Visitors never touch the raw API — they read the preserved record,
and the graves are always full. If the file is missing, the page falls back to
the live séance, but it rarely has to.

The burial ground is the exception: the contribution streak is fetched live, not
snapshotted. A rolling year gains a day and drops a day every midnight, so
freezing it made the ritual commit a new `data.json` every single day. Repos only
change when you push to one, so they stay in the file.

---

## 🕯 What waits inside

- A **graveyard** rendered in three.js — fog that crawls, embers that rise, and a
  skull that turns its head to follow the cursor.
- An **Ouija board** in the hero. Rest your hand on it and the planchette spells
  a message the dead have been holding in.
- **CRYPT_OS**, a terminal that answers even when no one living is typing.
- **Three moods of rot**: CRYPT (toxic green), BLOOD (deep red), BONE (old cream).
- The **burial ground** — your GitHub contributions, one square per restless day.
- A **constellation** of tools, a **descent** through the years, and whispers that
  arrive when you stop moving.
- The **book of the dead** — a guestbook (giscus) where the living can leave a
  mark. Powered by GitHub Discussions; a GitHub account is the toll.

And the usual little doorways, for those who look: whisper `bloodymary`, type
`666` or `idkfa`, press `R` to drag the tape back to the beginning. The console
keeps a greeting for the curious. There are older comments buried deeper. Read
on, if you have the stomach for it.

---

## 🪦 To raise it on your own machine

```bash
python3 -m http.server 8080
# then open http://localhost:8080
```

Or simply double-click `index.html` — it works with the lights off, no server,
no network, because the skull is already inside the walls.

---

*Built in the dark. Shipped at dawn. Do not distribute — the tape remembers.*
&nbsp;&nbsp;— syn7xx
