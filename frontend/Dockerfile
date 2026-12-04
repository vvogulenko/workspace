FROM node:26.13.0-bookworm@sha256:a546d3f8acd2af4382668a7e6acd3bc4418e6a27478373e3246f8162f5181509 AS build
WORKDIR /app
# The npm install layer can be reused after source edits.
COPY package.json package-lock.json .npmrc ./
RUN npm ci
COPY . .

# CI enables the same test command available to developers.
ARG RUN_TESTS=false
RUN if [ "$RUN_TESTS" = "true" ]; then npm test; fi
RUN npm run build

FROM nginxinc/nginx-unprivileged:1.30.2-alpine@sha256:de3e40ec8b7debd7194fc798d4bbfb102c7f8b012b2c73032816b5f72393acdd
COPY nginx/default.conf nginx/backend-upstream.conf /etc/nginx/conf.d/
COPY --from=build /app/dist/app/browser/ /usr/share/nginx/html/
COPY --from=build /app/dist/app/3rdpartylicenses.txt /usr/share/nginx/html/
EXPOSE 8080
