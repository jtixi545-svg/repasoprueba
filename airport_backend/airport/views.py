from datetime import datetime
from rest_framework import generics, permissions
from .models import Gate, Flight
from .serializers import GateSerializer, FlightSerializer
from .mongo import db

events_col = db["flight_events"]


class GateListView(generics.ListCreateAPIView):
    """
    GET  /api/gates/  -> lista puertas de embarque (público)
    POST /api/gates/  -> crea una puerta (requiere token)
    """
    queryset = Gate.objects.all().order_by("id")
    serializer_class = GateSerializer

    def get_permissions(self):
        if self.request.method == "POST":
            return [permissions.IsAuthenticated()]
        return [permissions.AllowAny()]


class FlightListCreateView(generics.ListCreateAPIView):
    """
    GET  /api/flights/  -> lista vuelos (público)
    POST /api/flights/  -> crea un vuelo (requiere token) y genera
                            automáticamente un evento en MongoDB
    """
    queryset = Flight.objects.select_related("gate").all().order_by("-id")
    serializer_class = FlightSerializer

    def get_permissions(self):
        if self.request.method == "POST":
            return [permissions.IsAuthenticated()]
        return [permissions.AllowAny()]

    def perform_create(self, serializer):
        flight = serializer.save()
        events_col.insert_one({
            "flight_id": flight.id,
            "event_type": "CREATED",
            "source": "SYSTEM",
            "note": f"Vuelo {flight.flight_number} creado",
            "created_at": datetime.utcnow(),
        })