import { AngoFind } from "@mrbody/angofind";

export const angofind = new AngoFind({
    apiKey: process.env.ANGOFIND_API_KEY!,
});
