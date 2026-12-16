import { Box } from "@chakra-ui/react";
import type { ReactElement } from "react";
import { EVENT_COLOR_HEX, EVENT_TYPE_META, type EventType } from "../../types";
import {
  BookOpenIcon,
  BriefcaseIcon,
  CakeIcon,
  DumbbellIcon,
  HeartPulseIcon,
  PlaneIcon,
  StarIcon,
  UsersIcon,
  type IconProps,
} from "../icons/Icons";

const ICONS: Record<EventType, (props: IconProps) => ReactElement> = {
  birthday: CakeIcon,
  meeting: UsersIcon,
  study: BookOpenIcon,
  sport: DumbbellIcon,
  work: BriefcaseIcon,
  medical: HeartPulseIcon,
  travel: PlaneIcon,
  other: StarIcon,
};

interface EventIconProps {
  type: EventType;
  boxSize?: string;
}

/**
 * Иконка события, соответствующая его типу (торт, книга, спорт и т.д.).
 * Цвет задаётся на обёртке и наследуется svg через currentColor.
 */
export function EventIcon({ type, boxSize = "1.5rem" }: EventIconProps) {
  const Component = ICONS[type];

  return (
    <Box
      as="span"
      display="inline-flex"
      alignItems="center"
      justifyContent="center"
      flexShrink={0}
      lineHeight={0}
      color={EVENT_COLOR_HEX[EVENT_TYPE_META[type].color]}
    >
      <Component style={{ width: boxSize, height: boxSize }} />
    </Box>
  );
}
