from django.db import models
import uuid

class Alert(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    server = models.ForeignKey('servers.Server', on_delete=models.CASCADE, related_name='alerts')
    
    ALERT_TYPES = (
        ('Warning', 'Warning'),
        ('Critical', 'Critical'),
    )
    alert_type = models.CharField(max_length=50, choices=ALERT_TYPES)
    message = models.TextField()
    is_resolved = models.BooleanField(default=False)
    timestamp = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-timestamp']

    def __str__(self):
        return f"[{self.alert_type}] {self.server.hostname}: {self.message}"
