from django.urls import path
from .views import GateListView, FlightListCreateView
from .airlines_views import airlines_list_create, airlines_detail
from .flight_events_views import flight_events_list_create, flight_events_detail

urlpatterns = [
    path("gates/", GateListView.as_view()),
    path("flights/", FlightListCreateView.as_view()),
    path("airlines/", airlines_list_create),
    path("airlines/<str:id>/", airlines_detail),
    path("flight-events/", flight_events_list_create),
    path("flight-events/<str:id>/", flight_events_detail),
]