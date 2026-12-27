# Images of the local stack. One build of the workspace feeds them all.
# They are for development: a production image would drop development dependencies and sources.

FROM node:24.23.0-trixie-slim@sha256:83079001d4ca6bf276035aa1c7b819b9542fc87a858a4fdc52ccc014bbf92143 AS dependencies
# No tool of the workspace may report usage or ask a question while it builds.
ENV COREPACK_ENABLE_DOWNLOAD_PROMPT=0 NX_DAEMON=false NX_NO_CLOUD=true NG_CLI_ANALYTICS=false
RUN corepack enable
WORKDIR /repo
# The lockfile alone decides what is downloaded, so this layer is reused until it changes.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm fetch

FROM dependencies AS build
COPY . .
# Not --offline: pnpm checks the age of each locked version against the registry again.
RUN pnpm install --frozen-lockfile --prefer-offline && pnpm build

# API, worker and migrations.
FROM build AS server
ENV NODE_ENV=production
USER node

# Lint, type check and tests.
FROM build AS tools
CMD ["pnpm", "verify"]

# A browser for the page tests, of the version that the lockfile names. Only the two Playwright packages are
# copied first, so that a change of code does not fetch the browser again.
FROM node:24.23.0-trixie-slim@sha256:83079001d4ca6bf276035aa1c7b819b9542fc87a858a4fdc52ccc014bbf92143 AS browser
ENV PLAYWRIGHT_BROWSERS_PATH=/ms-playwright
COPY --from=build /repo/node_modules/playwright /opt/playwright/node_modules/playwright
COPY --from=build /repo/node_modules/.pnpm/node_modules/playwright-core /opt/playwright/node_modules/playwright-core
RUN node /opt/playwright/node_modules/playwright/cli.js install --with-deps --only-shell chromium

FROM browser AS page-test
WORKDIR /repo
COPY --from=build /repo /repo
CMD ["node", "--test", "--test-reporter=spec", "scripts/app/page.test.mjs"]

# The built page, and the way from the page to the API.
FROM caddy:2.11.9-alpine@sha256:003a97808e781aa9f7e75cc2f43d34d461099031faf5e20faefb9f61126836f0 AS web
COPY infra/caddy/Caddyfile.local /etc/caddy/Caddyfile
COPY --from=build /repo/apps/web/dist/web/browser /srv
# The fonts and icons that the style sheets and the page ask for. They stay in the design system in Git.
COPY --from=build /repo/design/ak-default/exports/fonts/*.woff2 /srv/assets/fonts/
COPY --from=build /repo/design/ak-default/exports/icons/sprite.svg /srv/assets/icons/
