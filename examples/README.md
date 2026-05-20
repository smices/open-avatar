# OpenAvatar Examples

These examples show how to integrate OpenAvatar in common frontend stacks.

## React

```bash
cd examples/react
npm run dev
```

## Vue

```bash
cd examples/vue
npm run dev
```

Both examples import OpenAvatar with the public package paths:

```ts
import { generateAvatar } from "open-avatar";
import { Avatar } from "open-avatar/react";
import { Avatar } from "open-avatar/vue";
```

For local development, each example aliases `open-avatar` to this repository's `src` directory. In another project, install the package and remove the local alias.
