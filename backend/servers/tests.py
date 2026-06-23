import pytest
from django.urls import reverse
from .models import Server

@pytest.mark.django_db
def test_create_server_as_admin(admin_client):
    url = reverse('server-list')
    data = {
        'hostname': 'test-server',
        'ip_address': '192.168.1.10',
        'os': 'Linux',
        'environment': 'Development'
    }
    response = admin_client.post(url, data)
    assert response.status_code == 201
    assert Server.objects.count() == 1

@pytest.mark.django_db
def test_create_server_as_viewer_fails(viewer_client):
    url = reverse('server-list')
    data = {
        'hostname': 'test-server',
        'ip_address': '192.168.1.10',
        'os': 'Linux',
        'environment': 'Development'
    }
    response = viewer_client.post(url, data)
    assert response.status_code == 403
    assert Server.objects.count() == 0
