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
# A project without public files has no such folder, and the image of the web server copies from it.
RUN mkdir -p apps/web/public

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

# The built page, and the way from the page to the API. It runs as a user without rights.
FROM caddy:2.11.9-alpine@sha256:003a97808e781aa9f7e75cc2f43d34d461099031faf5e20faefb9f61126836f0 AS web
# Nothing here calls curl (the health check uses the wget of BusyBox), and its known faults would ship with it.
RUN apk del --no-network curl
COPY infra/caddy/Caddyfile.local /etc/caddy/Caddyfile
# The pages of a missing address. A file of the same name in apps/web/public/ takes the place of each.
COPY infra/caddy/404.html infra/caddy/404.en.html /srv/
COPY --from=build /repo/apps/web/public/ /srv/
COPY --from=build /repo/apps/web/dist/web/browser /srv
# The fonts and icons that the style sheets and the page ask for. They stay in the design system in Git.
COPY --from=build /repo/design/ak-default/exports/fonts/*.woff2 /srv/assets/fonts/
COPY --from=build /repo/design/ak-default/exports/icons/sprite.svg /srv/assets/icons/
# Who sends these files sends their licences too: of the packages in the scripts, and of each font family.
COPY --from=build /repo/apps/web/dist/staging/3rdpartylicenses.txt /srv/
COPY --from=build /repo/design/ak-default/exports/fonts/LICENSES.md /srv/assets/fonts/
COPY --from=build /repo/design/ak-default/exports/fonts/licenses /srv/assets/fonts/licenses
# Readable for the user below, also from a checkout that only its owner may read.
RUN chmod -R a+rX /srv /etc/caddy
USER 10001:10001
