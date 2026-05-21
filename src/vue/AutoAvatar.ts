import { computed, defineComponent, h } from "vue";
import type { PropType } from "vue";
import { AutoAvatar as resolveAutoAvatarSource } from "../core/autoAvatar";
import type { AvatarOptions } from "../core/types";

const DEFAULT_AVATAR_SIZE = 96;
const MAX_AVATAR_SIZE = 1024;

function normalizeAvatarSize(size: number | undefined): number {
  if (size === undefined || !Number.isFinite(size) || size <= 0) {
    return DEFAULT_AVATAR_SIZE;
  }

  return Math.min(Math.max(Math.floor(size), 1), MAX_AVATAR_SIZE);
}

export interface AutoAvatarProps extends AvatarOptions {
  userIdOrName: string;
  avatar?: string | null;
  alt?: string;
}

export const AutoAvatar = defineComponent({
  name: "OpenAutoAvatar",
  inheritAttrs: false,
  props: {
    userIdOrName: {
      type: String,
      required: true
    },
    avatar: {
      type: String,
      default: undefined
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
    const normalizedSize = computed(() => normalizeAvatarSize(props.size));
    const source = computed(() => {
      return resolveAutoAvatarSource(props.userIdOrName, props.avatar, {
        shape: props.shape,
        size: normalizedSize.value,
        title: props.title ?? props.alt ?? props.userIdOrName
      });
    });

    return () => {
      const label = props.alt ?? props.title ?? props.userIdOrName;

      return h("img", {
        ...attrs,
        src: source.value.src,
        width: normalizedSize.value,
        height: normalizedSize.value,
        alt: label
      });
    };
  }
});
