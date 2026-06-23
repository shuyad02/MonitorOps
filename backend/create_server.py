import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

import urllib.request, json
from servers.models import Server

# Create a test server if one doesn't exist
server, created = Server.objects.get_or_create(
    hostname='localhost',
    defaults={
        'ip_address': '127.0.0.1',
        'os': 'Windows',
        'environment': 'Development',
        'is_active': True
    }
)

print(f"Server UUID: {server.id}")
print(f"Created: {created}")

# Update agent config.json with real server UUID
config_path = os.path.join(os.path.dirname(__file__), '..', 'agent', 'config.json')
config_path = os.path.normpath(config_path)

with open(config_path, 'r') as f:
    config = json.load(f)

config['server_id'] = str(server.id)

with open(config_path, 'w') as f:
    json.dump(config, f, indent=4)

print(f"Updated agent/config.json with server_id: {server.id}")
