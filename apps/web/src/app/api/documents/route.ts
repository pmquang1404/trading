import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { documentationFiles } from '@project/config/documentation';
export const dynamic = 'force-dynamic';
export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get('id');
  const document = documentationFiles.find((entry) => entry.id === id);
  if (!document) return Response.json({ error: 'Tài liệu không tồn tại.' }, { status: 404 });
  const root = process.cwd().endsWith(path.join('apps', 'web'))
    ? path.resolve(process.cwd(), '../..')
    : process.cwd();
  try {
    const content = await readFile(path.join(root, document.path), 'utf8');
    return new Response(content, {
      headers: {
        'Content-Type': 'text/markdown; charset=utf-8',
        'Content-Disposition': `attachment; filename="${document.id}.md"`,
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch {
    return Response.json({ error: 'Chưa mở được tài liệu này.' }, { status: 404 });
  }
}
