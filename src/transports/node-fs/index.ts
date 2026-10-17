import { jsonStringify } from "@little-nebulae/json";
import { DEFAULT_LOG_DIR_NAME } from "@little-nebulae/log";
import {
  generateEntryNameFromDate,
  generateEntryNameFromDateTime,
  generateEntryNameFromTime,
  nodeWriteFile,
} from "@little-nebulae/node-fs";
import { superjsonDeserialize } from "@little-nebulae/superjson";
import { join } from "node:path";
import build from "pino-abstract-transport";

import type { PinoNodeFsTransportOptions } from "@/transports/node-fs/types";

import { PinoLogSchema } from "@/schemas";

export async function pinoNodeFsTransport({
  enablePerDayDir = true,
}: PinoNodeFsTransportOptions) {
  return build(async (source) => {
    for await (const loggedObject of source) {
      const parseResult = PinoLogSchema.safeParse(loggedObject);
      if (!parseResult.success) {
        return;
      }
      const { serializedLog } = parseResult.data;

      const deserializeResult = superjsonDeserialize(serializedLog);
      if (!deserializeResult.success) {
        return;
      }
      const log = deserializeResult.data;

      const stringifyResult = jsonStringify(serializedLog);
      if (!stringifyResult.success) {
        return;
      }
      const text = stringifyResult.data.value;

      const date = log.context.atWhen;
      const path = enablePerDayDir
        ? join(
            DEFAULT_LOG_DIR_NAME.ROOT,
            DEFAULT_LOG_DIR_NAME.MAIN,
            generateEntryNameFromDate(date),
            `${generateEntryNameFromTime(date)}.json`,
          )
        : join(
            DEFAULT_LOG_DIR_NAME.ROOT,
            DEFAULT_LOG_DIR_NAME.MAIN,
            `${generateEntryNameFromDateTime(date)}.json`,
          );

      const writeResult = await nodeWriteFile({ path, data: text });
      if (!writeResult.success) {
        return;
      }
    }
  });
}
