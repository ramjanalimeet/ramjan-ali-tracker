import { CORE_DEEP } from "./core";
import { DEEP, type IndustryDeep } from "./deep";
import { DEEP_EXTRA_1 } from "./deep-extra-1";
import { DEEP_EXTRA_2 } from "./deep-extra-2";
import { DEEP_EXTRA_5 } from "./deep-extra-5";
import { DEEP_EXTRA_6 } from "./deep-extra-6";

const ALL_DEEP: Record<string, IndustryDeep> = {
  ...CORE_DEEP,
  ...DEEP,
  ...DEEP_EXTRA_1,
  ...DEEP_EXTRA_2,
  ...DEEP_EXTRA_5,
  ...DEEP_EXTRA_6,
};

/** Every industry has an entry; the page fails the build without one. */
export const getDeep = (slug: string): IndustryDeep => ALL_DEEP[slug];
