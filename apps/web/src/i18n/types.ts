import type { de } from './de.ts';

type DeepString<T> = { -readonly [K in keyof T]: T[K] extends string ? string : DeepString<T[K]> };

type DeepPartial<T> = { [K in keyof T]?: DeepPartial<T[K]> };

type Paths<T, Prefix extends string = ''> = {
	[K in keyof T & string]: T[K] extends string ? `${Prefix}${K}` : Paths<T[K], `${Prefix}${K}.`>;
}[keyof T & string];

/** The shape every locale follows: the nested keys of the German texts, with plain strings. */
type Dictionary = DeepString<typeof de>;

/** A locale may translate only part of the texts; the rest falls back to German. */
type PartialDictionary = DeepPartial<Dictionary>;

/** The dot-separated paths of all texts, e.g. `home.title`. */
type TranslationKey = Paths<Dictionary>;

export type { Dictionary, PartialDictionary, TranslationKey };
