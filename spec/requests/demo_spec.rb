require "rails_helper"

RSpec.describe "GET /demo" do
  before { Rails.configuration.x.viewer_token = "public-viewer" }
  after { Rails.configuration.x.viewer_token = nil }

  it "gives visitors the read-only token in demo mode", :demo_mode do
    get "/demo"

    expect(json_body).to eq("viewer_token" => "public-viewer")
    get "/api/session", headers: api_headers(json_body["viewer_token"])
    expect(json_body).to eq("role" => "viewer")
  end

  it "gives nothing away outside demo mode" do
    get "/demo"

    expect(response).to have_http_status(:not_found)
    expect(response.body).to be_empty
  end

  it "has nothing to give without a viewer token", :demo_mode do
    Rails.configuration.x.viewer_token = nil

    get "/demo"

    expect(response).to have_http_status(:not_found)
  end

  it "never gives away the admin token, even when both are set to the same value", :demo_mode do
    Rails.configuration.x.viewer_token = ApiHelpers::ADMIN_TOKEN

    get "/demo"

    expect(response).to have_http_status(:not_found)
    expect(response.body).to be_empty
  end
end
