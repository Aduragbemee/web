import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const CORE_API_URL = (process.env.CORE_API_URL || "http://localhost:8080").replace(/\/+$/, "");

async function proxyRequest(req: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  if (path.some((seg) => seg === ".." || seg === "." || seg.includes("\\"))) {
    return NextResponse.json(
      { error: { code: "invalid_path", message: "Invalid proxy path" } },
      { status: 400 }
    );
  }
  if (path[0] === "webhooks") {
    return NextResponse.json(
      { error: { code: "forbidden", message: "Webhook endpoints cannot be called through the web proxy" } },
      { status: 403 }
    );
  }

  const targetPath = `/api/v1/${path.join("/")}${req.nextUrl.search}`;
  const targetURL = `${CORE_API_URL}${targetPath}`;

  const forwardHeaders = new Headers();
  const contentType = req.headers.get("content-type");
  if (contentType) forwardHeaders.set("content-type", contentType);
  const auth = req.headers.get("authorization");
  if (auth) forwardHeaders.set("authorization", auth);
  const idempotencyKey = req.headers.get("idempotency-key");
  if (idempotencyKey) forwardHeaders.set("idempotency-key", idempotencyKey);
  const traceparent = req.headers.get("traceparent");
  if (traceparent) forwardHeaders.set("traceparent", traceparent);

  const hasBody = req.method !== "GET" && req.method !== "HEAD";
  const body = hasBody ? await req.arrayBuffer() : undefined;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);

  try {
    const upstream = await fetch(targetURL, {
      method: req.method,
      headers: forwardHeaders,
      body,
      signal: controller.signal,
      cache: "no-store",
    });

    const respHeaders = new Headers();
    const upstreamCT = upstream.headers.get("content-type");
    if (upstreamCT) respHeaders.set("content-type", upstreamCT);
    const reqID = upstream.headers.get("x-request-id");
    if (reqID) respHeaders.set("x-request-id", reqID);

    return new NextResponse(upstream.body, {
      status: upstream.status,
      headers: respHeaders,
    });
  } catch (err) {
    console.error("Core API proxy error:", err);
    return NextResponse.json(
      { error: { code: "upstream_unavailable", message: "Core API backend is unreachable" } },
      { status: 502 }
    );
  } finally {
    clearTimeout(timer);
  }
}

export const GET = proxyRequest;
export const POST = proxyRequest;
export const PUT = proxyRequest;
export const PATCH = proxyRequest;
export const DELETE = proxyRequest;
