Rails.application.routes.draw do
  # Health check for the hosting platform's load balancer.
  get "up" => "rails/health#show", as: :rails_health_check

  namespace :api do
    namespace :v1 do
      resource :session, only: %i[create show destroy]
      resources :employees, only: %i[index show create update destroy]
      resource :lookups, only: :show

      scope :insights, controller: :insights, as: :insights do
        get :overview
        get :countries
        get "countries/:country_code/job_titles", action: :job_titles, as: :country_job_titles
        get :departments
        get :distribution
        get :summary
      end
    end
  end

  # Everything else that a browser asks for is a client-side route.
  root "frontend#show"
  get "*path", to: "frontend#show",
               constraints: ->(request) { !request.path.start_with?("/api/") && request.format.html? }
end
