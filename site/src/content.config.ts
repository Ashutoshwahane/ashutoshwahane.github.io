import { defineCollection, reference, z } from 'astro:content';
import { glob } from 'astro/loaders';

const work = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/work' }),
  schema: z.object({
    title: z.string(),
    tagline: z.string(),
    summary: z.string(),
    order: z.number(),
    featured: z.boolean().default(false),
    draft: z.boolean().default(false),
    status: z.enum(['live', 'beta', 'building']),
    statusLabel: z.string(),
    platformsShort: z.string(),
    facts: z.array(z.object({ label: z.string(), value: z.string() })).default([]),
    features: z.array(z.object({ title: z.string(), text: z.string() })).default([]),
    theme: z.enum(['glass', 'night', 'sand']),
    icon: z.string().optional(),
    screenshot: z.string().optional(),
    screenshotAlt: z.string().optional(),
    image: z.string().optional(),
    // store listing frames, shown as a swipeable strip on the app page
    shots: z.array(z.object({ src: z.string(), alt: z.string(), w: z.number(), h: z.number() })).default([]),
    website: z.string().url().optional(),
    primaryCta: z.object({ label: z.string(), href: z.string() }).optional(),
    secondaryCta: z.object({ label: z.string(), href: z.string() }).optional(),
    // Listed on /apps (the Instagram link page) only when this is set.
    apps: z.object({
      platforms: z.array(z.enum(['iphone', 'android', 'mac'])).min(1),
      platformLabel: z.string(),
      line: z.string(),
      // small images for the /apps page (it is opened on phones from Instagram)
      icon: z.string().optional(),
      shot: z.string().optional(),
      links: z.array(z.object({
        label: z.string(),
        href: z.string(),
        store: z.string().optional(),
        ghost: z.boolean().default(false),
      })).min(1),
    }).optional(),
  }),
});

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    category: z.enum(['story', 'ai', 'android']),
    product: reference('work').optional(),
    image: z.string().optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { work, blog };
