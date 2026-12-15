import { endpoints } from "@/lib/api/endpoints";
import type { HttpClient } from "@/lib/api/http";
import { messageSchema, voidSchema } from "@/schemas/common";
import { unsubscribeInfoSchema } from "@/schemas/newsletter";
import type { NewsletterSubscribeInput } from "@/types";

export function createNewsletterApi(http: HttpClient) {
    return {
        subscribe: (input: NewsletterSubscribeInput) =>
            http.post(endpoints.newsletter.subscribe, input, { schema: messageSchema }),

        confirm: (token: string) =>
            http.get(endpoints.newsletter.confirm(token), { schema: voidSchema }),

        unsubscribeInfo: (token: string) =>
            http.get(endpoints.newsletter.unsubscribeInfo(token), { schema: unsubscribeInfoSchema }),

        unsubscribe: (token: string) =>
            http.post(endpoints.newsletter.unsubscribe(token), undefined, { schema: voidSchema }),
    };
}

export type NewsletterApi = ReturnType<typeof createNewsletterApi>;