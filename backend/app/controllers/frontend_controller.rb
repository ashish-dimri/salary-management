# Serves the built React app's index.html for browser routes (/employees,
# /insights, ...), so a refresh or a shared link works with client-side
# routing. Hashed assets are served as static files from public/.
class FrontendController < ApplicationController
  def show
    # index.html names the current asset hashes, so it must never be cached
    # long-term, unlike the assets themselves.
    response.headers["Cache-Control"] = "no-cache"
    render html: File.read(Rails.configuration.x.spa_index).html_safe
  end
end
