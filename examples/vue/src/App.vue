<script setup lang="ts">
import { computed, ref } from "vue";
import { generateAvatar } from "open-avatar";
import { Avatar } from "open-avatar/vue";

function shortHash(value: string): string {
  const normalized = value.trim() || "demo-user";
  let first = 2166136261;
  let second = 2166136261 ^ 0x9e3779b9;

  for (let index = 0; index < normalized.length; index += 1) {
    const code = normalized.charCodeAt(index);

    first ^= code;
    first = Math.imul(first, 16777619);
    second ^= code + index;
    second = Math.imul(second, 16777619);
  }

  return `${(first >>> 0).toString(36)}${(second >>> 0).toString(36)}`.slice(0, 12);
}

function randomVariant(): string {
  return Math.floor(Math.random() * 0x100000000).toString(36);
}

function createEditableHash(seed: string): string {
  return `op-${shortHash(seed)}:${randomVariant()}`;
}

const seed = ref("tenant-user-42");
const baseHash = ref(createEditableHash(seed.value));
const avatar = computed(() => generateAvatar(baseHash.value, { shape: "circle" }));

function randomizeAvatar() {
  baseHash.value = createEditableHash(seed.value);
}
</script>

<template>
  <main class="shell">
    <section class="hero" aria-label="OpenAvatar Vue integration">
      <div>
        <p class="eyebrow">Vue Example</p>
        <h1>OpenAvatar</h1>
        <p>
          Generate a random avatar from your own user key, review variants, then save the
          snapshot hash to keep the exact same avatar.
        </p>
      </div>

      <Avatar
        :hash="avatar.hash"
        shape="circle"
        :size="168"
        alt="Vue OpenAvatar preview"
      />
    </section>

    <section class="panel" aria-label="Avatar workflow">
      <label>
        <span>User key</span>
        <input v-model="seed" />
      </label>

      <div class="actions">
        <button type="button" @click="randomizeAvatar">Random variant</button>
      </div>

      <div class="hash-row">
        <span>Snapshot hash</span>
        <code>{{ avatar.hash }}</code>
      </div>
    </section>
  </main>
</template>
