import { writeJsonWithSchema } from "@main/utils/json";
import type { Status } from "@shared/domain/status.types";
import type { CreateWorldlineRes } from "@shared/domain/worldline.types";
import type { WorldlineId } from "@shared/schemas/ids.schema";
import { WorldlineMetaSchema, type WorldlineMeta } from "@shared/schemas/worldline.schema";
import { validateFileName } from "@shared/utils/fileName";
import { randomUUID } from "crypto";
import { mkdir, rm } from "fs/promises";
import { join } from "path";

export async function createWorldline(worldlinePath: string, name: string): Promise<Status<CreateWorldlineRes>> {
    if (!validateFileName(name).valid) {
        return { status: 'error', code: 'ERR_INVALID_NAME' };
    }

    try {
        await mkdir(worldlinePath, { recursive: false });
    } catch {
        return { status: 'error', code: 'ERR_WORLDLINE_ALREADY_EXISTS' };
    }

    let committed = false;
    const wId = randomUUID() as WorldlineId;

    try {
        await mkdir(join(worldlinePath, '.worldline_data'), { recursive: true });

        const newWorldline: WorldlineMeta = {
            id: wId,
            domains: {},
            settings: {}
        };

        const writeWorldline = await writeJsonWithSchema(
            join(worldlinePath, '.worldline_data', 'worldline.json'),
            WorldlineMetaSchema,
            newWorldline
        );

        if (writeWorldline.status === 'invalid') {
            return { status: 'error', code: 'ERR_WORLDLINE_INVALID' };
        }
        if (writeWorldline.status === 'write-failed') {
            return { status: 'error', code: 'ERR_WORLDLINE_WRITE_FAILED' };
        }

        committed = true;
        return {
            status: 'ok',
            data: {
                id: wId,
                name,
                rootPath: worldlinePath
            }
        };
    } catch (error) {
        console.warn(error);
        return { status: 'error', code: 'ERR_UNKNOWN' };
    } finally {
        if (!committed) {
            await rm(worldlinePath, { recursive: true, force: true }).catch(() => {});
        }
    }
}