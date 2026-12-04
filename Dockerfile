# One image for the whole app: Vite builds the React frontend, Rails serves
# it alongside the JSON API. Same origin, so no CORS and a strict
# same-site session cookie.

# --- Frontend build ---------------------------------------------------------
FROM node:26-slim AS frontend
WORKDIR /frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# --- Gems -------------------------------------------------------------------
FROM ruby:3.3.14-slim AS gems
RUN apt-get update -qq && \
    apt-get install --no-install-recommends -y build-essential libpq-dev libyaml-dev && \
    rm -rf /var/lib/apt/lists/*
ENV BUNDLE_DEPLOYMENT=1 BUNDLE_PATH=/usr/local/bundle BUNDLE_WITHOUT=development:test
WORKDIR /rails
COPY backend/Gemfile backend/Gemfile.lock ./
RUN bundle install && rm -rf "${BUNDLE_PATH}"/ruby/*/cache
COPY backend/ ./
RUN bundle exec bootsnap precompile --gemfile app/ lib/

# --- Runtime ----------------------------------------------------------------
FROM ruby:3.3.14-slim
RUN apt-get update -qq && \
    apt-get install --no-install-recommends -y libpq5 && \
    rm -rf /var/lib/apt/lists/*
ENV RAILS_ENV=production BUNDLE_DEPLOYMENT=1 BUNDLE_PATH=/usr/local/bundle BUNDLE_WITHOUT=development:test
WORKDIR /rails
COPY --from=gems /usr/local/bundle /usr/local/bundle
COPY --from=gems /rails /rails
# Hashed assets go to public/ (cached for a year); index.html goes to spa/,
# where FrontendController serves it uncached.
COPY --from=frontend /frontend/dist/ public/
RUN mkdir -p spa && mv public/index.html spa/index.html

RUN useradd rails --create-home --shell /bin/bash && \
    mkdir -p log tmp && chown -R rails:rails log tmp
USER rails

ENTRYPOINT ["/rails/bin/docker-entrypoint"]
EXPOSE 3000
CMD ["bin/rails", "server", "-b", "0.0.0.0"]
