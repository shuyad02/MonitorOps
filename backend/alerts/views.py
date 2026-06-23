from rest_framework import viewsets, mixins
from .models import Alert
from .serializers import AlertSerializer
from rest_framework.permissions import IsAuthenticated
from users.permissions import IsAdminOrReadOnly
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import filters

class AlertViewSet(viewsets.ModelViewSet):
    queryset = Alert.objects.all()
    serializer_class = AlertSerializer
    permission_classes = [IsAuthenticated, IsAdminOrReadOnly]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['alert_type', 'is_resolved', 'server__id']
    search_fields = ['message', 'server__hostname']
    ordering_fields = ['timestamp']
    ordering = ['-timestamp']
