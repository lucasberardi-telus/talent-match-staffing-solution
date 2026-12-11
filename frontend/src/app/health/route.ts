// Liveness check for the container and host. It doesn't call the backend, so
// a down API doesn't mark the frontend unhealthy.
export function GET() {
  return Response.json({ status: "ok" });
}
