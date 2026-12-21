require_relative "boot"

require "rails"
# Pick the frameworks you want:
require "active_model/railtie"
require "active_job/railtie"
require "active_record/railtie"
# require "active_storage/engine"
require "action_controller/railtie"
# require "action_mailer/railtie"
# require "action_mailbox/engine"
# require "action_text/engine"
require "action_view/railtie"
# require "action_cable/engine"
# require "rails/test_unit/railtie"

# Require the gems listed in Gemfile, including any gems
# you've limited to :test, :development, or :production.
Bundler.require(*Rails.groups)

module Hookline
  class Application < Rails::Application
    # Initialize configuration defaults for originally generated Rails version.
    config.load_defaults 8.1

    # Please, add to the `ignore` list any other `lib` subdirectories that do
    # not contain `.rb` files, or that should not be reloaded or eager loaded.
    # Common ones are `templates`, `generators`, or `middleware`, for example.
    config.autoload_lib(ignore: %w[assets tasks])

    # Configuration for the application, engines, and railties goes here.
    #
    # These settings can be overridden in specific environments using the files
    # in config/environments, which are processed later.
    #
    # config.time_zone = "Central Time (US & Canada)"
    # config.eager_load_paths << Rails.root.join("extras")

    # Only loads a smaller set of middleware suitable for API only apps.
    # Middleware like session, flash, cookies can be added back manually.
    # Skip views, helpers and assets when generating a new resource.
    config.api_only = true

    # Bearer token for /api with full access. When unset, no request gets admin access.
    config.x.admin_token = ENV["HOOKLINE_ADMIN_TOKEN"]
    # Optional read-only token, safe to publish for a demo.
    config.x.viewer_token = ENV["HOOKLINE_VIEWER_TOKEN"]

    # Demo mode limits subscriptions to the built-in receiver and enables demo data.
    config.x.demo_mode = ENV["HOOKLINE_DEMO_MODE"] == "1"
    # Public base URL. Render sets RENDER_EXTERNAL_URL automatically.
    config.x.app_url = ENV["APP_URL"].presence || ENV["RENDER_EXTERNAL_URL"].presence
    # The one non-demo subscription target allowed in demo mode (see PaymentPipeline).
    config.x.payment_pipeline_url = ENV["HOOKLINE_LEDGERLINE_URL"]&.strip.presence
  end
end
