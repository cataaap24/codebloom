import type { AppRouter } from "../../../server/routers";
import { appRouter } from "../../../server/routers";
import { TRPCClientError, type TRPCLink } from "@trpc/client";
import { observable } from "@trpc/server/observable";
import type { TrpcContext } from "../../../server/_core/context";
import { localUser, setLocalProfile } from "./localDb";

/**
 * Terminating tRPC link that runs the real app router inside the browser.
 * Paired with the Vite alias that points the router's `./db` at localDb.ts.
 */
export const localLink: TRPCLink<AppRouter> = () => {
  return ({ op }) =>
    observable(observer => {
      const ctx = {
        user: localUser(),
        req: { protocol: "https", headers: {} },
        // logout clears the cookie on the server; locally it forgets the profile
        res: { clearCookie: () => setLocalProfile(null) },
      } as unknown as TrpcContext;

      const caller = appRouter.createCaller(ctx) as unknown as Record<string, unknown>;
      const fn = op.path.split(".").reduce<unknown>((node, key) => (node as Record<string, unknown>)?.[key], caller);

      Promise.resolve()
        .then(() => {
          if (typeof fn !== "function") throw new Error(`Unknown procedure ${op.path}`);
          return (fn as (input: unknown) => Promise<unknown>)(op.input);
        })
        .then(data => {
          observer.next({ result: { type: "data", data } });
          observer.complete();
        })
        .catch(err => observer.error(TRPCClientError.from(err)));
    });
};
