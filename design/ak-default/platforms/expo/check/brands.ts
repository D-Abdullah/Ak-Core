// Type check only, not part of the kit: the generated demo brands must have the shape of AkBrand, with no group that the provider does not read.
import * as aubergine from '../../../exports/expo/brands/demo-aubergine.ts';
import * as forest from '../../../exports/expo/brands/demo-forest.ts';
import { type } from '../../../exports/expo/theme.ts';
import type { AkBrand } from '../src/theme.tsx';

export const brands: AkBrand[] = [aubergine, forest];

type Unread<T> = Exclude<keyof T, keyof AkBrand>;
export const nothingUnread: [Unread<typeof aubergine>, Unread<typeof forest>] extends [never, never] ? true : false = true;

// A type style must name a family of the system, or textStyle() finds no font for it. The first line shows that the second fails for the family only.
export const knownFamily: AkBrand = { type: { ...type, bodyMdAr: { ...type.bodyMdAr, fontFamily: 'mono' } } };
// @ts-expect-error
export const unknownFamily: AkBrand = { type: { ...type, bodyMdAr: { ...type.bodyMdAr, fontFamily: 'missing' } } };
