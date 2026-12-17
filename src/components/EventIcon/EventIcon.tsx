import { Box } from "@chakra-ui/react";
import type { ReactElement } from "react";
import { EVENT_TYPE_META, type EventType } from "../../types";
import { EVENT_ICONS } from "../../utils/constants";

interface EventIconProps {
  type: EventType;
  boxSize?: string;
}

/**
 * Иконка события, соответствующая его типу (торт, книга, спорт и т.д.).
 * Цвет задаётся на обёртке и наследуется svg через currentColor.
 */
export function EventIcon({ type, boxSize = "1.5rem" }: EventIconProps) {
  const Component = EVENT_ICONS[type];

  return (
    <Box
      as="span"
      display="inline-flex"
      alignItems="center"
      justifyContent="center"
      flexShrink={0}
      lineHeight={0}
      color={EVENT_TYPE_META[type].colorHex}
    >
      <Component style={{ width: boxSize, height: boxSize }} />
    </Box>
  );
}
