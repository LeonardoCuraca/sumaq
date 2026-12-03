import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.NEXTAUTH_URL ||
    'https://www.sumaqimportaciones.com';

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin/', '/api/', '/finalizar-compra', '/pedido-confirmado'],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
