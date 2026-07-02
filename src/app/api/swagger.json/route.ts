import { getApiDocs } from '@/lib/swagger';

export function GET() {
  const spec = getApiDocs();
  return Response.json(spec);
}
