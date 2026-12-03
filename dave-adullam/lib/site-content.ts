import { cache } from "react";
import { defaultContent } from "./content";
import { readContent } from "./storage";

// Visitors always get a working page, even if storage is briefly unavailable.
export const getContent = cache(async () => {
  try {
    return await readContent();
  } catch (e) {
    console.error("Could not load saved content", e);
    return defaultContent;
  }
});
