import type { Instrumentation } from "next";

export const onRequestError: Instrumentation.onRequestError = (error, request, context) => {
  console.error(JSON.stringify({
    event: "request_error",
    method: request.method,
    route: context.routePath,
    phase: context.routeType,
    digest: typeof error === "object" && error !== null && "digest" in error && typeof error.digest === "string" ? error.digest : undefined,
  }));
};
