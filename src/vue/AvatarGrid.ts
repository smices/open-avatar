import { computed, defineComponent, h, ref, watch } from "vue";
import type { PropType } from "vue";
import { MAX_RANDOM_AVATAR_BATCH, generateRandomAvatars } from "../core/generator";
import type { AvatarOptions, AvatarResult } from "../core/types";
import { Avatar } from "./Avatar";

const DEFAULT_GRID_SIZE = 96;
const MAX_GRID_SIZE = 1024;

function createAvatarBatch(count: number, options: AvatarOptions): AvatarResult[] {
  return Array.from(generateRandomAvatars(count, options));
}

function normalizeGridCount(count: number): number {
  if (!Number.isFinite(count) || count <= 0) {
    return 0;
  }

  return Math.min(Math.floor(count), MAX_RANDOM_AVATAR_BATCH);
}

function normalizeGridSize(size: number): number {
  if (!Number.isFinite(size) || size <= 0) {
    return DEFAULT_GRID_SIZE;
  }

  return Math.min(Math.max(Math.floor(size), 1), MAX_GRID_SIZE);
}

export interface AvatarGridProps {
  count?: number;
  size?: number;
  shape?: AvatarOptions["shape"];
}

export const AvatarGrid = defineComponent({
  name: "OpenAvatarGrid",
  props: {
    count: {
      type: Number,
      default: 10
    },
    size: {
      type: Number,
      default: DEFAULT_GRID_SIZE
    },
    shape: {
      type: String as PropType<AvatarOptions["shape"]>,
      default: "rounded-square"
    }
  },
  emits: {
    batchChange: (_avatars: AvatarResult[]) => true
  },
  setup(props, { attrs, emit }) {
    const normalizedCount = computed(() => normalizeGridCount(props.count));
    const normalizedSize = computed(() => normalizeGridSize(props.size));
    const avatars = ref<AvatarResult[]>([]);

    const refreshBatch = () => {
      const nextAvatars = createAvatarBatch(normalizedCount.value, { shape: props.shape });

      avatars.value = nextAvatars;
      emit("batchChange", nextAvatars);
    };

    watch([normalizedCount, () => props.shape], refreshBatch, { immediate: true });

    return () =>
      h("div", attrs, [
        h(
          "button",
          {
            type: "button",
            onClick: refreshBatch
          },
          `Random ${normalizedCount.value}`
        ),
        h(
          "div",
          {
            style: {
              display: "grid",
              gap: "8px",
              gridTemplateColumns: `repeat(auto-fill, minmax(${normalizedSize.value}px, 1fr))`
            }
          },
          avatars.value.map((avatar) =>
            h(Avatar, {
              key: avatar.hash,
              hash: avatar.hash,
              shape: props.shape ?? avatar.shape,
              size: normalizedSize.value,
              alt: ""
            })
          )
        )
      ]);
  }
});
