import { defineComponent, h } from "vue";
import type { PropType } from "vue";
import { generateAvatarUrl } from "../core/generator";
import type { AvatarOptions } from "../core/types";

const DEFAULT_AVATAR_SIZE = 96;
const MAX_AVATAR_SIZE = 1024;

function normalizeAvatarSize(size: number | undefined): number {
  if (size === undefined || !Number.isFinite(size) || size <= 0) {
    return DEFAULT_AVATAR_SIZE;
  }

  return Math.min(Math.max(Math.floor(size), 1), MAX_AVATAR_SIZE);
}

export interface AvatarProps extends AvatarOptions {
  hash: string;
  alt?: string;
}

export const Avatar = defineComponent({
  name: "OpenAvatar",
  inheritAttrs: false,
  props: {
    hash: {
      type: String,
      required: true
    },
    shape: {
      type: String as PropType<AvatarOptions["shape"]>,
      default: "rounded-square"
    },
    size: {
      type: Number,
      default: DEFAULT_AVATAR_SIZE
    },
    title: {
      type: String,
      default: undefined
    },
    alt: {
      type: String,
      default: undefined
    }
  },
  setup(props, { attrs }) {
    return () => {
      const normalizedSize = normalizeAvatarSize(props.size);
      const svgTitle = props.title ?? props.alt ?? props.hash;
      const label = props.alt ?? props.title ?? props.hash;

      return h("img", {
        ...attrs,
        src: generateAvatarUrl(props.hash, {
          shape: props.shape,
          size: normalizedSize,
          title: svgTitle
        }),
        width: normalizedSize,
        height: normalizedSize,
        alt: label
      });
    };
  }
});
