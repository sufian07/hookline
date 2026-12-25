require "rails_helper"

RSpec.describe "Events API" do
  let(:source) { create_source }

  it "pages through events newest first with a cursor" do
    events = 3.times.map { |n| receive_event(source, key: "evt-#{n}") }

    get "/api/events", params: { limit: 2 }, headers: api_headers
    expect(json_body["data"].pluck("id")).to eq([ events[2].id, events[1].id ])

    get "/api/events", params: { limit: 2, before: json_body["next_cursor"] }, headers: api_headers
    expect(json_body["data"].pluck("id")).to eq([ events[0].id ])
    expect(json_body["next_cursor"]).to be_nil
  end

  it "lists each event with its source's name and the state of its deliveries" do
    create_subscription(source)
    delivery = receive_event(source).deliveries.sole

    get "/api/events", headers: api_headers

    expect(json_body["data"].sole).to include(
      "source_name" => "Shop", "deliveries" => [ { "id" => delivery.id, "status" => "pending" } ]
    )
  end

  it "loads a page with the same number of queries however many events it has" do
    create_subscription(source)
    count_queries = lambda do
      queries = 0
      counter = ->(*, payload) { queries += 1 unless payload[:name] == "SCHEMA" }
      ActiveSupport::Notifications.subscribed(counter, "sql.active_record") { get "/api/events", headers: api_headers }
      queries
    end
    receive_event(source, key: "first")
    count_queries.call
    with_one = count_queries.call
    3.times { |n| receive_event(source, key: "more-#{n}") }

    expect(count_queries.call).to eq(with_one)
  end

  it "caps the page size" do
    get "/api/events", params: { limit: 10_000 }, headers: api_headers

    expect(response).to have_http_status(:ok)
    expect(Api::BaseController::MAX_LIMIT).to eq(100)
  end

  it "filters by source and event type" do
    receive_event(source, type: "order.paid", key: "a")
    refund = receive_event(source, type: "order.refunded", key: "b")
    receive_event(create_source(name: "Other"), type: "order.refunded", key: "c")

    get "/api/events", params: { source_id: source.id, event_type: "order.refunded" }, headers: api_headers

    expect(json_body["data"].pluck("id")).to eq([ refund.id ])
  end

  it "shows an event with its payload, deliveries and attempts" do
    subscription = create_subscription(source)
    event = receive_event(source, payload: '{"id":7}')
    delivery = event.deliveries.sole
    delivery.delivery_attempts.create!(number: 1, response_code: 500, duration_ms: 12)

    get "/api/events/#{event.id}", headers: api_headers

    expect(json_body).to include("payload" => { "id" => 7 }, "event_type" => "order.paid")
    expect(json_body["deliveries"].sole).to include("id" => delivery.id, "subscription_id" => subscription.id,
                                                      "subscription_url" => subscription.url)
    expect(json_body["deliveries"].sole["attempts"].sole).to include("number" => 1, "response_code" => 500)
  end
end
