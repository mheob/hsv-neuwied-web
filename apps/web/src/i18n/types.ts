import type { de } from './de.ts';

/** The shape every locale follows: the nested keys of the German texts, with plain strings. */
export type Dictionary = DeepString<typeof de>;

type DeepString<T> = { -readonly [K in keyof T]: T[K] extends string ? string : DeepString<T[K]> };

type DeepPartial<T> = { [K in keyof T]?: DeepPartial<T[K]> };

/** A locale may translate only part of the texts; the rest falls back to German. */
export type PartialDictionary = DeepPartial<Dictionary>;

/** The dot-separated paths of all texts, e.g. `header.menu`. */
export type TranslationKey = Paths<Dictionary>;

type Paths<T, Prefix extends string = ''> = {
	[K in keyof T & string]: T[K] extends string ? `${Prefix}${K}` : Paths<T[K], `${Prefix}${K}.`>;
}[keyof T & string];
