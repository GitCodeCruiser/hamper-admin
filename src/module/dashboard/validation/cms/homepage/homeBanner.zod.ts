import zod from 'zod';

import { IMAGE_ACCEPT } from '@/constant';

const imageFieldSchema = (label: string) =>
  zod
    .union([zod.string(), zod.instanceof(File)], {
      error: (issue) =>
        issue.input === undefined ? `${label} is required` : `${label} is required`,
    })
    .refine((value) => value !== null, { message: `${label} is required` })
    .refine(
      (value) => {
        if (value === null) return false;
        if (typeof value === 'string') return true;
        return IMAGE_ACCEPT.split(',').includes((value as File).type);
      },
      { message: 'Invalid image format. Please upload a valid image.' },
    );

export const homeBannerSchema = () => {
  return zod.object({
    bannerImage: imageFieldSchema('Banner image'),
    bannerTitle: zod.string().trim().min(1, { message: 'Banner title is required' }),
    bannerSubtitle: zod.string().trim().optional(),
  });
};

export type THomeBannerSchemaType = zod.output<ReturnType<typeof homeBannerSchema>>;
