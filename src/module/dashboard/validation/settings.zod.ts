import zod from 'zod';

import validationText from '../../../../json/messages/validationText';

import regex from '@/lib/regex';

export const settingsSchema = () => {
  return zod.object({
    email: zod
      .string({
        error: (issue) =>
          issue.input === undefined ? 'Email address is required' : 'Email address is required',
      })
      .trim()
      .toLowerCase()
      .min(1, { message: 'Email address is required' })
      .email({ message: validationText.error.email_format })
      .regex(regex.emailRegex, {
        message: validationText.error.email_format,
      }),
    phone: zod.string().trim().min(1, { message: 'Phone number is required' }),
    countryCode: zod.string().trim().min(1, { message: 'Country code is required' }),
    address: zod.string().trim().min(1, { message: 'Address is required' }),
    brokerDisclaimer: zod.string().trim().min(1, { message: 'Broker Disclaimer is required' }),
    contactUsEmail: zod
      .string({
        error: (issue) =>
          issue.input === undefined
            ? 'Contact Us Email is required'
            : 'Contact Us Email is required',
      })
      .trim()
      .toLowerCase()
      .min(1, { message: 'Contact Us Email is required' })
      .email({ message: validationText.error.email_format })
      .regex(regex.emailRegex, {
        message: validationText.error.email_format,
      }),
    contactUsPhone: zod
      .string({
        error: (issue) =>
          issue.input === undefined
            ? 'Contact Us Phone is required'
            : 'Contact Us Phone is required',
      })
      .trim()
      .min(1, { message: 'Contact Us Phone is required' }),
    contactUsCountryCode: zod
      .string({
        error: (issue) =>
          issue.input === undefined
            ? 'Contact Us Country Code is required'
            : 'Contact Us Country Code is required',
      })
      .trim()
      .min(1, { message: 'Contact Us Country Code is required' }),
    youtube: zod
      .string()
      .trim()
      .refine((val) => !val || zod.string().url().safeParse(val).success, {
        message: 'Please enter a Youtube valid URL',
      })
      .optional(),
    facebook: zod
      .string()
      .trim()
      .refine((val) => !val || zod.string().url().safeParse(val).success, {
        message: 'Please enter a Facebook valid URL',
      })
      .optional(),
    instagram: zod
      .string()
      .trim()
      .refine((val) => !val || zod.string().url().safeParse(val).success, {
        message: 'Please enter an Instagram valid URL',
      })
      .optional(),
    linkedin: zod
      .string()
      .trim()
      .refine((val) => !val || zod.string().url().safeParse(val).success, {
        message: 'Please enter a LinkedIn valid URL',
      })
      .optional(),
    twitter: zod
      .string()
      .trim()
      .refine((val) => !val || zod.string().url().safeParse(val).success, {
        message: 'Please enter a Twitter valid URL',
      })
      .optional(),
    tiktok: zod
      .string()
      .trim()
      .refine((val) => !val || zod.string().url().safeParse(val).success, {
        message: 'Please enter a TikTok valid URL',
      })
      .optional(),
    airCharterAssociation: zod
      .string()
      .trim()
      .refine((val) => !val || zod.string().url().safeParse(val).success, {
        message: 'Please enter a valid Air Charter Association URL',
      })
      .optional(),
    betterBusinessBureau: zod
      .string()
      .trim()
      .refine((val) => !val || zod.string().url().safeParse(val).success, {
        message: 'Please enter a valid Better Business Bureau URL',
      })
      .optional(),
    nbaa: zod
      .string()
      .trim()
      .refine((val) => !val || zod.string().url().safeParse(val).success, {
        message: 'Please enter a valid NBAA URL',
      })
      .optional(),
    argus: zod
      .string()
      .trim()
      .refine((val) => !val || zod.string().url().safeParse(val).success, {
        message: 'Please enter a valid ARGUS URL',
      })
      .optional(),
    wyvern: zod
      .string()
      .trim()
      .refine((val) => !val || zod.string().url().safeParse(val).success, {
        message: 'Please enter a valid Wyvern URL',
      })
      .optional(),
    aboutUsTitle: zod
      .string({
        error: (issue) =>
          issue.input === undefined ? 'About Us Title is required' : 'About Us Title is required',
      })
      .trim()
      .min(1, { message: 'About Us Title is required' }),
    aboutUsDescription: zod
      .string({
        error: (issue) =>
          issue.input === undefined
            ? 'About Us Description is required'
            : 'About Us Description is required',
      })
      .trim()
      .min(1, { message: 'About Us Description is required' }),
    aboutUsUrl: zod
      .string({
        error: (issue) =>
          issue.input === undefined ? 'About Us URL is required' : 'About Us URL is required',
      })
      .trim()
      .min(1, { message: 'About Us URL is required' })
      .refine((val) => !val || zod.string().url().safeParse(val).success, {
        message: 'Please enter a valid URL',
      }),
    compareAircraftTitle: zod
      .string({
        error: (issue) =>
          issue.input === undefined
            ? 'Compare Aircraft Title is required'
            : 'Compare Aircraft Title is required',
      })
      .trim()
      .min(1, { message: 'Compare Aircraft Title is required' }),
    compareAircraftDescription: zod
      .string({
        error: (issue) =>
          issue.input === undefined
            ? 'Compare Aircraft Description is required'
            : 'Compare Aircraft Description is required',
      })
      .trim()
      .min(1, { message: 'Compare Aircraft Description is required' }),
    compareAircraftUrl: zod
      .string({
        error: (issue) =>
          issue.input === undefined
            ? 'Compare Aircraft URL is required'
            : 'Compare Aircraft URL is required',
      })
      .trim()
      .min(1, { message: 'Compare Aircraft URL is required' })
      .refine((val) => !val || zod.string().url().safeParse(val).success, {
        message: 'Please enter a valid URL',
      }),
  });
};

export type TSettingsSchemaType = zod.output<ReturnType<typeof settingsSchema>>;
