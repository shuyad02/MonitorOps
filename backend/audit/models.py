from django.db import models
import uuid

class AuditLog(models.Model):
    """Tracks all important actions in the system."""
    ACTION_CHOICES = [
        ('server_created', 'Server Created'),
        ('server_updated', 'Server Updated'),
        ('server_deleted', 'Server Deleted'),
        ('alert_resolved', 'Alert Resolved'),
        ('uptime_check_created', 'Uptime Check Created'),
        ('uptime_check_deleted', 'Uptime Check Deleted'),
        ('threshold_updated', 'Threshold Updated'),
        ('user_login', 'User Login'),
        ('user_registered', 'User Registered'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    action = models.CharField(max_length=50, choices=ACTION_CHOICES)
    actor_email = models.CharField(max_length=255, blank=True, default='System')
    description = models.TextField()
    timestamp = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-timestamp']

    def __str__(self):
        return f"[{self.timestamp}] {self.actor_email}: {self.action}"
