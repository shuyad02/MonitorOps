from django.db import models
import uuid

class Server(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    hostname = models.CharField(max_length=255)
    ip_address = models.GenericIPAddressField()
    os = models.CharField(max_length=100)
    
    ENVIRONMENT_CHOICES = (
        ('Production', 'Production'),
        ('Staging', 'Staging'),
        ('Development', 'Development'),
    )
    environment = models.CharField(max_length=50, choices=ENVIRONMENT_CHOICES, default='Development')
    tags = models.CharField(max_length=255, blank=True, default='')  # comma-separated tags
    
    last_seen = models.DateTimeField(auto_now=True)
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return f"{self.hostname} ({self.ip_address})"


class AlertThreshold(models.Model):
    """Custom alert thresholds per server. If not set, global defaults are used."""
    server = models.OneToOneField(Server, on_delete=models.CASCADE, related_name='threshold')
    cpu_warning = models.FloatField(default=80.0)     # Warn if CPU > this
    cpu_critical = models.FloatField(default=90.0)    # Critical if CPU > this
    ram_warning = models.FloatField(default=80.0)
    ram_critical = models.FloatField(default=90.0)
    disk_warning = models.FloatField(default=85.0)
    disk_critical = models.FloatField(default=95.0)

    def __str__(self):
        return f"Thresholds for {self.server.hostname}"


class UptimeCheck(models.Model):
    """Monitors an HTTP endpoint and tracks uptime."""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    server = models.ForeignKey(Server, on_delete=models.CASCADE, related_name='uptime_checks')
    url = models.URLField(max_length=500)
    name = models.CharField(max_length=255, default='')
    is_up = models.BooleanField(default=True)
    last_checked = models.DateTimeField(auto_now=True)
    last_response_ms = models.IntegerField(null=True, blank=True)  # response time in ms
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} ({self.url})"
