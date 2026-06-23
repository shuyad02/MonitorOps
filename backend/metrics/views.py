from rest_framework import viewsets, status, mixins, views
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.db.models import Avg
from django.utils import timezone
from django.core.mail import send_mail
from django.conf import settings
from datetime import timedelta
from .models import Metric
from .serializers import MetricSerializer
from alerts.models import Alert
from servers.models import Server, AlertThreshold

import csv
import requests as http_requests
from django.http import HttpResponse


# ── Notification Helpers ─────────────────────────────────────────────────────

def send_alert_email(server_hostname, alert_type, message):
    """Send email notification for critical alerts."""
    try:
        recipient = getattr(settings, 'ALERT_NOTIFICATION_EMAIL', None)
        if not recipient or settings.EMAIL_HOST_USER == 'your-email@gmail.com':
            return
        subject = f"[MonitorOps] {alert_type} Alert — {server_hostname}"
        body = f"""MonitorOps Alert Notification
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Server    : {server_hostname}
Alert Type: {alert_type}
Message   : {message}
Time      : {timezone.now().strftime('%Y-%m-%d %H:%M:%S UTC')}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
View dashboard: http://localhost:3000/dashboard/alerts""".strip()
        send_mail(subject, body, settings.DEFAULT_FROM_EMAIL, [recipient], fail_silently=True)
    except Exception:
        pass


def send_webhook_notification(server_hostname, alert_type, message):
    """Send Slack/Discord webhook notification."""
    try:
        webhook_url = getattr(settings, 'ALERT_WEBHOOK_URL', None)
        if not webhook_url:
            return

        color = "#ef4444" if alert_type == "Critical" else "#f59e0b"
        emoji = "🚨" if alert_type == "Critical" else "⚠️"

        # Try Slack format first — Discord also accepts this via webhook
        payload = {
            "username": "MonitorOps",
            "text": f"{emoji} *{alert_type} Alert* — {server_hostname}",
            "attachments": [{
                "color": color,
                "fields": [
                    {"title": "Server", "value": server_hostname, "short": True},
                    {"title": "Type", "value": alert_type, "short": True},
                    {"title": "Details", "value": message, "short": False},
                ],
                "footer": f"MonitorOps • {timezone.now().strftime('%H:%M UTC')}",
            }]
        }

        # Discord uses 'content' + 'embeds', detect by URL
        if "discord.com" in webhook_url:
            payload = {
                "username": "MonitorOps",
                "embeds": [{
                    "title": f"{emoji} {alert_type} Alert — {server_hostname}",
                    "description": message,
                    "color": int(color.lstrip("#"), 16),
                    "footer": {"text": f"MonitorOps • {timezone.now().strftime('%H:%M UTC')}"},
                }]
            }

        http_requests.post(webhook_url, json=payload, timeout=5)
    except Exception:
        pass


def log_audit(action, description, actor_email="System"):
    """Create an audit log entry silently."""
    try:
        from audit.models import AuditLog
        AuditLog.objects.create(action=action, description=description, actor_email=actor_email)
    except Exception:
        pass


# ── Views ────────────────────────────────────────────────────────────────────

class MetricViewSet(mixins.CreateModelMixin, mixins.ListModelMixin,
                    mixins.RetrieveModelMixin, viewsets.GenericViewSet):
    queryset = Metric.objects.all().select_related('server')
    serializer_class = MetricSerializer
    permission_classes = [IsAuthenticated]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        metric = serializer.save()

        server = metric.server
        server.is_active = True
        server.save()

        # ── Get per-server thresholds (or defaults) ───────────────────────────
        try:
            t = server.threshold
        except AlertThreshold.DoesNotExist:
            t = None

        cpu_warn  = t.cpu_warning  if t else 80
        cpu_crit  = t.cpu_critical if t else 90
        ram_warn  = t.ram_warning  if t else 80
        ram_crit  = t.ram_critical if t else 90
        disk_warn = t.disk_warning if t else 85
        disk_crit = t.disk_critical if t else 95

        # ── Alerting Engine ───────────────────────────────────────────────────
        alerts_to_create = []

        if metric.cpu_usage > cpu_crit:
            msg = f"Critical CPU Usage: {metric.cpu_usage:.1f}% (threshold: {cpu_crit}%)"
            alerts_to_create.append(Alert(server=server, alert_type='Critical', message=msg))
            send_alert_email(server.hostname, 'Critical', msg)
            send_webhook_notification(server.hostname, 'Critical', msg)
        elif metric.cpu_usage > cpu_warn:
            msg = f"High CPU Usage: {metric.cpu_usage:.1f}% (threshold: {cpu_warn}%)"
            alerts_to_create.append(Alert(server=server, alert_type='Warning', message=msg))
            send_webhook_notification(server.hostname, 'Warning', msg)

        if metric.ram_usage > ram_crit:
            msg = f"Critical RAM Usage: {metric.ram_usage:.1f}% (threshold: {ram_crit}%)"
            alerts_to_create.append(Alert(server=server, alert_type='Critical', message=msg))
            send_alert_email(server.hostname, 'Critical', msg)
            send_webhook_notification(server.hostname, 'Critical', msg)
        elif metric.ram_usage > ram_warn:
            msg = f"High RAM Usage: {metric.ram_usage:.1f}% (threshold: {ram_warn}%)"
            alerts_to_create.append(Alert(server=server, alert_type='Warning', message=msg))

        if metric.disk_usage > disk_crit:
            msg = f"Critical Disk Usage: {metric.disk_usage:.1f}% (threshold: {disk_crit}%)"
            alerts_to_create.append(Alert(server=server, alert_type='Critical', message=msg))
            send_alert_email(server.hostname, 'Critical', msg)
            send_webhook_notification(server.hostname, 'Critical', msg)
        elif metric.disk_usage > disk_warn:
            msg = f"High Disk Usage: {metric.disk_usage:.1f}% (threshold: {disk_warn}%)"
            alerts_to_create.append(Alert(server=server, alert_type='Warning', message=msg))

        if alerts_to_create:
            Alert.objects.bulk_create(alerts_to_create)

        headers = self.get_success_headers(serializer.data)
        return Response(serializer.data, status=status.HTTP_201_CREATED, headers=headers)


class DashboardView(views.APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        total_servers = Server.objects.count()
        online_servers = Server.objects.filter(is_active=True).count()
        offline_servers = total_servers - online_servers

        five_mins_ago = timezone.now() - timedelta(minutes=5)
        recent_metrics = Metric.objects.filter(timestamp__gte=five_mins_ago)

        avg_cpu = recent_metrics.aggregate(Avg('cpu_usage'))['cpu_usage__avg'] or 0
        avg_ram = recent_metrics.aggregate(Avg('ram_usage'))['ram_usage__avg'] or 0

        active_alerts = Alert.objects.filter(is_resolved=False).count()

        # Uptime checks summary
        from servers.models import UptimeCheck
        total_checks = UptimeCheck.objects.count()
        up_checks = UptimeCheck.objects.filter(is_up=True).count()

        return Response({
            'total_servers': total_servers,
            'online_servers': online_servers,
            'offline_servers': offline_servers,
            'average_cpu': round(avg_cpu, 2),
            'average_ram': round(avg_ram, 2),
            'active_alerts': active_alerts,
            'uptime_checks': {'total': total_checks, 'up': up_checks},
        })


class AnalyticsView(views.APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, metric_type):
        valid_metrics = ['cpu', 'ram', 'disk']
        if metric_type not in valid_metrics:
            return Response({'error': 'Invalid metric type. Use: cpu, ram, disk'}, status=400)

        field = f'{metric_type}_usage'

        from django.db.models.functions import TruncHour
        trends = (
            Metric.objects
            .filter(timestamp__gte=timezone.now() - timedelta(days=1))
            .annotate(hour=TruncHour('timestamp'))
            .values('hour')
            .annotate(avg_value=Avg(field))
            .order_by('hour')
        )

        data = [
            {'time': t['hour'].strftime('%H:%M'), 'value': round(t['avg_value'], 2)}
            for t in trends if t['avg_value'] is not None
        ]

        return Response(data)


class ExportMetricsView(views.APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        response = HttpResponse(content_type='text/csv')
        response['Content-Disposition'] = 'attachment; filename="metrics_report.csv"'

        writer = csv.writer(response)
        writer.writerow(['Timestamp', 'Server Hostname', 'CPU Usage (%)', 'RAM Usage (%)', 'Disk Usage (%)'])

        seven_days_ago = timezone.now() - timedelta(days=7)
        metrics = Metric.objects.filter(timestamp__gte=seven_days_ago).select_related('server').order_by('-timestamp')

        for metric in metrics:
            writer.writerow([
                metric.timestamp.strftime('%Y-%m-%d %H:%M:%S'),
                metric.server.hostname,
                metric.cpu_usage,
                metric.ram_usage,
                metric.disk_usage
            ])

        return response
