# Build image
FROM node:20-alpine AS base

WORKDIR /app

# Install dependencies
COPY package*.json *config.* .eslintrc.json ./
RUN npm install --ignore-scripts --prefer-offline

# Add commands
COPY docker/commands /app/commands  # Заменили $ROOT на абсолютный путь /app
RUN chmod +x /app/commands/*         # Здесь тоже заменили $ROOT
ENV PATH="/app/commands:$PATH"      # Заменили $ROOT на /app

# Dev image
FROM base AS dev

ENTRYPOINT [ "entrypoint.sh" ]


# Build image
FROM base AS build

# Build
ARG APP_ENV_FILE .env

COPY $APP_ENV_FILE .env
COPY public public
COPY src src

RUN npm run build


# App image
FROM node:20-alpine AS app

WORKDIR /app

COPY --from=build /app .

# Add commands
COPY docker/commands /app/commands  # Заменили $ROOT на абсолютный путь /app
RUN chmod +x /app/commands/*         # Здесь тоже заменили $ROOT
ENV PATH="/app/commands:$PATH"      # Заменили $ROOT на /app

ENTRYPOINT [ "entrypoint.sh" ]
CMD [ "start.sh" ]
