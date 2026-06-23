from django.core.management.base import BaseCommand
from django.utils import timezone
from datetime import timedelta
from metrics.models import Metric
from alerts.models import Alert

class Command(BaseCommand):
    help = 'Deletes metrics and resolved alerts older than 7 days to free up database space.'

    def handle(self, *args, **options):
        retention_days = 7
        cutoff_date = timezone.now() - timedelta(days=retention_days)

        # Delete old metrics
        old_metrics = Metric.objects.filter(timestamp__lt=cutoff_date)
        metrics_count = old_metrics.count()
        old_metrics.delete()

        # Delete old resolved alerts (Keep unresolved alerts regardless of age)
        old_alerts = Alert.objects.filter(timestamp__lt=cutoff_date, is_resolved=True)
        alerts_count = old_alerts.count()
        old_alerts.delete()

        self.stdout.write(
            self.style.SUCCESS(f'Successfully deleted {metrics_count} metrics and {alerts_count} resolved alerts older than {retention_days} days.')
        )
