import { resolveNewsRequest } from '../server/newsCore';

interface ServerlessReq {
  query?: Record<string, string | string[] | undefined>;
}

interface ServerlessRes {
  setHeader: (name: string, value: string) => void;
  status: (code: number) => { json: (body: unknown) => void };
}

function getParam(val: string | string[] | undefined): string | undefined {
  if (Array.isArray(val)) return val[0];
  return typeof val === 'string' ? val : undefined;
}

export default async function handler(req: ServerlessReq, res: ServerlessRes) {
  res.setHeader('Cache-Control', 's-maxage=900, stale-while-revalidate=600');
  const result = await resolveNewsRequest({
    show: getParam(req.query?.show),
    shows: getParam(req.query?.shows),
    refresh: getParam(req.query?.refresh) === '1',
  });
  res.status(result.status).json(result.body);
}
