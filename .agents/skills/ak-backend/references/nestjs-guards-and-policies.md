# nestjs-guards-and-policies

**The starting application has no guard, no sign-in and no permissions.** A new address is open to everybody who reaches the server. Say so in the hand over.

The design, the tested guard and the access tests belong to `ak-access-tenancy`: open that skill. Do not write a second guard, a role check in a service or a check in the page alone.

What matters when you write a module:

- Has the project added sign-in already? Then every method of every controller carries its mark, or the address answers 401 or 403, and the access test of the installation asks for a row for it.
- The order of Nest is middleware, guards, interceptors, pipes, handler. So a caller without the right gets 403 before the input is checked against its schema. The body is read by middleware before that: broken JSON gets 400 and a body over the limit 413, whoever sends it.
- A guard decides who may call. Which row it may touch is decided in the service, with the tenant from `tenantRows` and, where it matters, the owner of the row in the `where`.
- The tenant never comes from a header, a body or the path. `TenantResolver` gives it; inside the code `currentContext()` does.
- A job has no person. Check the right in the request, before `addToOutbox`.

Source: <https://docs.nestjs.com/faq/request-lifecycle> (through Context7 `/nestjs/docs.nestjs.com`, read 2026-12-29); the body reader: `configureHttp` of the platform.
