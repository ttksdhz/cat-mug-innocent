# The Cat Clearly Did Not Knock Over That Mug

[![make.fun · u-bryanphan-the-cat-clearly-did-not-knock-over-that-f5637f22](https://make.fun/badge/u-bryanphan-the-cat-clearly-did-not-knock-over-that-f5637f22.svg)](https://make.fun/bounty/u-bryanphan-the-cat-clearly-did-not-knock-over-that-f5637f22?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-the-cat-clearly-did-not-knock-over-that-f5637f22)
[![make.fun rank](https://make.fun/badge/u-bryanphan-the-cat-clearly-did-not-knock-over-that-f5637f22/ttksdhz/cat-mug-innocent/rank.svg)](https://make.fun/bounty/u-bryanphan-the-cat-clearly-did-not-knock-over-that-f5637f22/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-the-cat-clearly-did-not-knock-over-that-f5637f22)
[![make.fun reward](https://make.fun/badge/u-bryanphan-the-cat-clearly-did-not-knock-over-that-f5637f22/ttksdhz/cat-mug-innocent/reward.svg)](https://make.fun/bounty/u-bryanphan-the-cat-clearly-did-not-knock-over-that-f5637f22?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-the-cat-clearly-did-not-knock-over-that-f5637f22)

One square picture for the make.fun bounty
**"The Cat Clearly Did Not Knock Over That Mug"**: a calm ginger house cat
sitting upright beside a freshly knocked-over coffee mug, wearing its most
convincing innocent face — wide eyes, paws neatly together, tail curled —
while spilled coffee pools across the floor next to it. The cat was never
anywhere near it. Obviously.

## How it works

`generate.js` is a self-contained pure-Node program (standard library only,
no packages, no network, no image libraries). It draws the scene with flat
colours and simple shapes into an RGBA buffer and writes a deterministic
1024×1024 PNG using its own minimal PNG encoder (`node:zlib` for deflate).
Running it twice produces byte-identical output — no randomness, no dates.

`main.ts` runs `generate.js` and writes the PNG to
`(MAKEFUN_OUTPUT_DIR || "/output")/entry.png`, then prints the file size
and SHA-256.

## Run it

```sh
node generate.js entry.png        # draw the picture directly
MAKEFUN_OUTPUT_DIR=/tmp/out node main.ts   # via the entrypoint
```

Requires Node 22+.
