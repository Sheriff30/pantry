import type { MetadataRoute } from 'next';

import { LANGS, to } from '@/lib/lang';
import { SITE_URL } from '@/lib/site';
import { getKitchens } from '@/server/street';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const paths = ['/', ...(await getKitchens('en')).map(({ slug }) => `/kitchens/${slug}`)];
  return paths.flatMap((path) =>
    LANGS.map((lang) => ({
      url: SITE_URL + to(lang, path),
      alternates: { languages: Object.fromEntries(LANGS.map((each) => [each, SITE_URL + to(each, path)])) },
    })),
  );
}
