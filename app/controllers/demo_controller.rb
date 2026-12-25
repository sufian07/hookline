# The public demo. "show" hands visitors the read-only viewer token, which demo mode makes
# public, so they can look around without signing in. "receive" is a stand-in subscriber: it answers like a flaky receiver, so retries,
# backoff and dead letters are visible without sending traffic anywhere else.
class DemoController < ApplicationController
  rate_limit to: 600, within: 1.minute, name: "demo-receiver", store: RateLimits.store

  def show
    token = Rails.configuration.x.viewer_token
    return head :not_found unless Rails.configuration.x.demo_mode && token.present?
    # A misconfigured deployment must never give away write access.
    return head :not_found unless AccessRole.for(token) == :viewer

    render json: { viewer_token: token }
  end

  def receive
    return head :not_found unless Rails.configuration.x.demo_mode

    head DemoReceiver.status_for(rand)
  end
end
