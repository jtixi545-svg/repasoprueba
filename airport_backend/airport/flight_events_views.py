from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from bson import ObjectId
from bson.errors import InvalidId
from datetime import datetime, timezone
from .mongo import db
from .mongo_serializers import FlightEventSerializer

col = db["flight_events"]

def fix_id(doc):
    doc["id"] = str(doc["_id"]); del doc["_id"]; return doc

def oid_or_none(id_str):
    try: return ObjectId(id_str)
    except InvalidId: return None

@api_view(["GET", "POST"])
@permission_classes([IsAuthenticated])
def flight_events_list_create(request):
    if request.method == "GET":
        q = dict(request.query_params)
        if "flight_id" in q:
            q["flight_id"] = int(q["flight_id"])
        docs = [fix_id(d) for d in col.find(q)]
        return Response(docs)
    serializer = FlightEventSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    data = serializer.validated_data
    data.setdefault("created_at", datetime.now(timezone.utc))
    res = col.insert_one(data)
    return Response(fix_id(col.find_one({"_id": res.inserted_id})), status=status.HTTP_201_CREATED)

@api_view(["GET", "PUT", "PATCH", "DELETE"])
@permission_classes([IsAuthenticated])
def flight_events_detail(request, id: str):
    _id = oid_or_none(id)
    if _id is None:
        return Response({"detail": "id inválido"}, status=status.HTTP_400_BAD_REQUEST)
    if request.method == "GET":
        doc = col.find_one({"_id": _id})
        if not doc: return Response({"detail": "No encontrado"}, status=404)
        return Response(fix_id(doc))
    if request.method in ["PUT", "PATCH"]:
        serializer = FlightEventSerializer(data=request.data, partial=(request.method == "PATCH"))
        serializer.is_valid(raise_exception=True)
        col.update_one({"_id": _id}, {"$set": serializer.validated_data})
        doc = col.find_one({"_id": _id})
        if not doc: return Response({"detail": "No encontrado"}, status=404)
        return Response(fix_id(doc))
    res = col.delete_one({"_id": _id})
    if res.deleted_count == 0:
        return Response({"detail": "No encontrado"}, status=404)
    return Response(status=status.HTTP_204_NO_CONTENT)