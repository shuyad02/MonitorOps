from django.contrib import admin
from django.urls import path, include
from metrics.views import DashboardView, AnalyticsView

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/', include('users.urls')),
    path('api/servers/', include('servers.urls')),
    path('api/metrics/', include('metrics.urls')),
    path('api/alerts/', include('alerts.urls')),
    path('api/audit/', include('audit.urls')),
    path('api/dashboard/', DashboardView.as_view(), name='dashboard'),
    path('api/analytics/<str:metric_type>/', AnalyticsView.as_view(), name='analytics'),
]

