import { z } from 'zod';
import { watchlistConfig as config } from '@project/config/watchlists';
import { instrumentById } from '@project/config/instruments';
const name = z
  .string()
  .trim()
  .min(1, 'Nhập tên danh sách.')
  .max(config.maxNameLength, 'Tên danh sách quá dài.');
const list = z.object({
  id: z.string().min(1),
  name,
  instrumentIds: z
    .array(z.string().refine((id) => !!instrumentById(id), 'Mã chưa được hỗ trợ.'))
    .max(config.maxSymbolsPerList)
    .refine((ids) => new Set(ids).size === ids.length, 'Danh sách có mã trùng.'),
});
export const watchlistDataSchema = z
  .object({
    version: z.literal(3),
    activeId: z.string(),
    lists: z.array(list).min(1).max(config.maxLists),
    trash: z.object({ list, index: z.number().int().nonnegative() }).nullable().default(null),
  })
  .refine(
    (data) => new Set(data.lists.map((item) => item.id)).size === data.lists.length,
    'ID danh sách trùng.',
  )
  .refine(
    (data) => data.lists.some((item) => item.id === data.activeId),
    'Danh sách đang chọn không tồn tại.',
  )
  .refine(
    (data) => data.lists.some((item) => item.id === config.defaultId),
    'Thiếu danh sách Yêu thích.',
  );
export type WatchlistData = z.infer<typeof watchlistDataSchema>;
export const emptyWatchlists = (): WatchlistData => ({
  version: 3,
  activeId: config.defaultId,
  trash: null,
  lists: [{ id: config.defaultId, name: config.defaultName, instrumentIds: [] }],
});
export function readWatchlists(current: string | null, legacy: string | null): WatchlistData {
  if (current !== null) return watchlistDataSchema.parse(JSON.parse(current));
  const data = emptyWatchlists();
  if (legacy !== null) {
    const ids = z.array(z.string()).parse(JSON.parse(legacy));
    data.lists[0].instrumentIds = [...new Set(ids)].filter((id) => !!instrumentById(id));
  }
  return watchlistDataSchema.parse(data);
}
export type WatchlistAction =
  | { type: 'restore' }
  | { type: 'select'; id: string }
  | { type: 'create'; id: string; name: string }
  | { type: 'rename'; id: string; name: string }
  | { type: 'delete'; id: string }
  | { type: 'toggle'; id: string; instrumentId: string }
  | { type: 'add'; id: string; instrumentIds: string[] }
  | { type: 'move'; id: string; instrumentId: string; direction: -1 | 1 };
export function changeWatchlists(data: WatchlistData, action: WatchlistAction): WatchlistData {
  if (
    action.type !== 'create' &&
    action.type !== 'restore' &&
    !data.lists.some((item) => item.id === action.id)
  )
    throw new Error('Danh sách không còn tồn tại.');
  let next = structuredClone(data);
  if (action.type === 'restore') {
    if (!next.trash) return next;
    if (next.lists.length >= config.maxLists)
      throw new Error('Danh sách đã đầy; xóa một nhóm trước khi khôi phục.');
    if (next.lists.some((item) => item.id === next.trash!.list.id))
      throw new Error('ID khôi phục đã tồn tại.');
    next.lists.splice(Math.min(next.trash.index, next.lists.length), 0, next.trash.list);
    next.activeId = next.trash.list.id;
    next.trash = null;
  } else if (action.type === 'select') next.activeId = action.id;
  else if (action.type === 'create') {
    if (next.lists.length >= config.maxLists)
      throw new Error(`Tối đa ${config.maxLists} danh sách trên thiết bị.`);
    next.lists.push({ id: action.id, name: action.name, instrumentIds: [] });
    next.activeId = action.id;
  } else if (action.type === 'delete') {
    if (action.id === config.defaultId) throw new Error('Giữ lại danh sách Yêu thích mặc định.');
    next.trash = {
      list: next.lists.find((item) => item.id === action.id)!,
      index: next.lists.findIndex((item) => item.id === action.id),
    };
    next.lists = next.lists.filter((item) => item.id !== action.id);
    if (next.activeId === action.id) next.activeId = config.defaultId;
  } else {
    const target = next.lists.find((item) => item.id === action.id)!;
    if (action.type === 'rename') target.name = action.name;
    else if (action.type === 'toggle')
      target.instrumentIds = target.instrumentIds.includes(action.instrumentId)
        ? target.instrumentIds.filter((id) => id !== action.instrumentId)
        : [...target.instrumentIds, action.instrumentId];
    else if (action.type === 'add')
      target.instrumentIds = [...new Set([...target.instrumentIds, ...action.instrumentIds])];
    else if (action.type === 'move') {
      const from = target.instrumentIds.indexOf(action.instrumentId),
        to = from + action.direction;
      if (from >= 0 && to >= 0 && to < target.instrumentIds.length)
        [target.instrumentIds[from], target.instrumentIds[to]] = [
          target.instrumentIds[to],
          target.instrumentIds[from],
        ];
    }
  }
  return watchlistDataSchema.parse(next);
}
