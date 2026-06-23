from django.db import models
import uuid

class Metric(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    server = models.ForeignKey('servers.Server', on_delete=models.CASCADE, related_name='metrics')
    cpu_usage = models.FloatField()
    ram_usage = models.FloatField()
    disk_usage = models.FloatField()
    network_usage = models.FloatField(default=0.0) # bytes sent/received per second or similar
    uptime = models.FloatField() # in seconds
    timestamp = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-timestamp']

    def __str__(self):
        return f"{self.server.hostname} - {self.timestamp}"
