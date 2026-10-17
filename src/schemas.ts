import type { Log } from "@little-nebulae/log";
import type { SuperJSONResultOf } from "@little-nebulae/superjson";

import { SuperJSONResultSchema } from "@little-nebulae/superjson";
import {
  NonEmptyStringSchema,
  PositiveIntegerSchema,
} from "@little-nebulae/zod";
import { z } from "zod";

export const PinoLogSchema = z.looseObject({
  level: z.number(),
  time: PositiveIntegerSchema,
  pid: PositiveIntegerSchema,
  hostname: NonEmptyStringSchema,
  deserializedLog: SuperJSONResultSchema.transform(
    (value) => value as SuperJSONResultOf<Log>,
  ),
});
export type PinoLog = z.infer<typeof PinoLogSchema>;
