from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import ServerViewSet, AlertThresholdView, UptimeCheckViewSet, UptimePingAllView

router = DefaultRouter()
router.register(r'', ServerViewSet, basename='server')

uptime_router = DefaultRouter()
uptime_router.register(r'', UptimeCheckViewSet, basename='uptime')

urlpatterns = [
    path('uptime/', include(uptime_router.urls)),
    path('uptime/ping-all/', UptimePingAllView.as_view(), name='uptime-ping-all'),
    path('<uuid:server_id>/thresholds/', AlertThresholdView.as_view(), name='server-thresholds'),
    path('', include(router.urls)),
]
