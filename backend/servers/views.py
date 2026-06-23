from rest_framework import viewsets, filters, views, status
from rest_framework.response import Response
from rest_framework.decorators import action
from django_filters.rest_framework import DjangoFilterBackend
from django.conf import settings
from django.utils import timezone
from .models import Server, AlertThreshold, UptimeCheck
from .serializers import ServerSerializer, AlertThresholdSerializer, UptimeCheckSerializer
from users.permissions import IsAdminOrReadOnly
from rest_framework.permissions import IsAuthenticated
import requests as http_requests

def log_audit(action, description, actor_email="System"):
    try:
        from audit.models import AuditLog
        AuditLog.objects.create(action=action, description=description, actor_email=actor_email)
    except Exception:
        pass



class ServerViewSet(viewsets.ModelViewSet):
    queryset = Server.objects.all()
    serializer_class = ServerSerializer
    permission_classes = [IsAuthenticated, IsAdminOrReadOnly]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['os', 'environment', 'is_active']
    search_fields = ['hostname', 'ip_address', 'tags']
    ordering_fields = ['last_seen', 'hostname']
    ordering = ['-last_seen']

    def perform_create(self, serializer):
        server = serializer.save()
        user_email = self.request.user.email if self.request.user else "System"
        log_audit('server_created', f"Added new server: {server.hostname} ({server.ip_address})", user_email)

    def perform_update(self, serializer):
        server = serializer.save()
        user_email = self.request.user.email if self.request.user else "System"
        log_audit('server_updated', f"Updated server: {server.hostname}", user_email)

    def perform_destroy(self, instance):
        hostname = instance.hostname
        user_email = self.request.user.email if self.request.user else "System"
        instance.delete()
        log_audit('server_deleted', f"Deleted server: {hostname}", user_email)


class AlertThresholdView(views.APIView):
    """Get or create/update thresholds for a server."""
    permission_classes = [IsAuthenticated]

    def get(self, request, server_id):
        threshold, _ = AlertThreshold.objects.get_or_create(server_id=server_id)
        return Response(AlertThresholdSerializer(threshold).data)

    def put(self, request, server_id):
        threshold, _ = AlertThreshold.objects.get_or_create(server_id=server_id)
        serializer = AlertThresholdSerializer(threshold, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            user_email = request.user.email if request.user else "System"
            log_audit('threshold_updated', f"Updated alert thresholds for server {threshold.server.hostname}", user_email)
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class UptimeCheckViewSet(viewsets.ModelViewSet):
    """CRUD for uptime checks. Also supports manual ping."""
    queryset = UptimeCheck.objects.all().select_related('server')
    serializer_class = UptimeCheckSerializer
    permission_classes = [IsAuthenticated]

    def perform_create(self, serializer):
        check = serializer.save()
        user_email = self.request.user.email if self.request.user else "System"
        log_audit('uptime_check_created', f"Added uptime monitor for: {check.name or check.url}", user_email)

    def perform_destroy(self, instance):
        url = instance.url
        user_email = self.request.user.email if self.request.user else "System"
        instance.delete()
        log_audit('uptime_check_deleted', f"Deleted uptime monitor for: {url}", user_email)

    @action(detail=True, methods=['post'], url_path='ping')
    def ping(self, request, pk=None):
        """Manually trigger a ping for this uptime check."""
        check = self.get_object()
        result = _do_ping(check)
        return Response(UptimeCheckSerializer(result).data)


def _do_ping(check: UptimeCheck):
    """Ping a URL and update UptimeCheck record. Returns updated instance."""
    try:
        start = timezone.now()
        resp = http_requests.get(check.url, timeout=10, allow_redirects=True)
        elapsed_ms = int((timezone.now() - start).total_seconds() * 1000)
        check.is_up = resp.status_code < 500
        check.last_response_ms = elapsed_ms
    except Exception:
        check.is_up = False
        check.last_response_ms = None
    check.save()
    return check


class UptimePingAllView(views.APIView):
    """Ping all uptime checks — called by a background task."""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        checks = UptimeCheck.objects.all()
        results = [_do_ping(c) for c in checks]
        return Response({'pinged': len(results)})
