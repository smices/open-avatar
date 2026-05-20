# OpenAvatar

OpenAvatar is a TypeScript SVG avatar generator with deterministic hashes, a demo page, and framework wrappers for React and Vue.

It generates head-focused SVG avatars from selectable parts, including background, hair, skin, expression, beard, and eyewear. The returned hash records the exact selected combination, so a saved avatar can be reproduced even if more options are added later.

## Features

- Deterministic SVG avatar generation from any string or saved OpenAvatar hash.
- Stable snapshot hashes in the `op-xxx-xxx:xxxx~category:value` format.
- Transparent, solid color, and patterned backgrounds.
- `circle`, `rounded-square`, and `square` output shapes.
- React and Vue component entry points.
- Bilingual demo UI with random batches, option filters, hash loading, and integration examples.
- MIT licensed.

## Install

```bash
npm install open-avatar
```

For local development in this repository:

```bash
npm install
npm run dev
```

## Core API

```ts
import {
  generateAvatar,
  generateAvatarSvg,
  generateAvatarUrl,
  generateRandomAvatar,
  generateRandomAvatars,
  getAvatarParts,
  getTotalCombinations
} from "open-avatar";

const avatar = generateAvatar("user-42", {
  shape: "rounded-square",
  size: 160,
  title: "User 42"
});

console.log(avatar.hash);
console.log(avatar.svg);
console.log(avatar.url);
console.log(avatar.parts);
```

`generateAvatar()` returns:

```ts
type AvatarResult = {
  hash: string;
  svg: string;
  url: string;
  shape: "rounded-square" | "circle" | "square";
  parts: AvatarParts;
};
```

## Hashes

OpenAvatar accepts any string as input. User-provided values are normalized into a short root hash, then the generated avatar returns a snapshot hash that stores the selected parts:

```ts
const draft = generateAvatar("customer:10086");

// Save this value after the user is satisfied.
const savedHash = draft.hash;

// Later, the same hash reproduces the same avatar.
const fixed = generateAvatar(savedHash);
```

Snapshot hashes are intentionally longer than a simple seed. They preserve the exact generated combination, so future option additions do not change existing saved avatars.

## React

```tsx
import { Avatar } from "open-avatar/react";

export function UserAvatar() {
  return (
    <Avatar
      hash="op-user-42:1yf1e7~background:trianglify-blue~hair:bob-black~skin:peach~expression:happy-raisedExcited-smile~beard:none~clothing:shirtCrewNeck~eyewear:none"
      shape="circle"
      size={96}
      title="User avatar"
    />
  );
}
```

## Vue

```vue
<script setup lang="ts">
import { Avatar } from "open-avatar/vue";
</script>

<template>
  <Avatar
    hash="op-user-42:1yf1e7~background:trianglify-blue~hair:bob-black~skin:peach~expression:happy-raisedExcited-smile~beard:none~clothing:shirtCrewNeck~eyewear:none"
    shape="rounded-square"
    :size="96"
    title="User avatar"
  />
</template>
```

## Demo

```bash
npm run dev
```

The demo includes:

- 9-avatar random preview grid.
- Hash loading and fixed avatar preview.
- Random-by-string workflow for choosing and saving a final hash.
- Option filters with localized display names.
- Light, dark, circular, rounded, square, navigation, menu, and dense stacked examples.
- Collapsible React/Vue integration notes.

## Examples

Runnable examples live in `examples/`.

```bash
cd examples/react
npm install
npm run dev
```

```bash
cd examples/vue
npm install
npm run dev
```

The examples use Vite aliases to import this repository during local development. In an external project, install `open-avatar` and remove the local aliases.

## Development

```bash
npm test
npm run build
```

Example builds:

```bash
cd examples/react
npm run build
```

```bash
cd examples/vue
npm run build
```

## License

OpenAvatar is released under the MIT License. See `LICENSE`.

This project uses DiceBear Avataaars assets and APIs. See `THIRD_PARTY_NOTICES.md` for attribution details.
