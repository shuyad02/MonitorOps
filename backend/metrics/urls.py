from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import MetricViewSet, ExportMetricsView

router = DefaultRouter()
router.register(r'', MetricViewSet, basename='metric')

urlpatterns = [
    path('export/', ExportMetricsView.as_view(), name='metrics_export'),
    path('', include(router.urls)),
]
