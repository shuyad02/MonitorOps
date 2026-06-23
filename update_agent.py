import os
import sys
import json
import django

# Setup Django
sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from users.models import User
from rest_framework_simplejwt.tokens import RefreshToken

# Get the first admin user
user = User.objects.filter(is_superuser=True).first()
if not user:
    print("No admin user found")
    sys.exit(1)

# Generate new long-lived token
refresh = RefreshToken.for_user(user)
access_token = str(refresh.access_token)

# Update agent config
config_path = os.path.join(os.path.dirname(__file__), 'agent', 'config.json')
with open(config_path, 'r') as f:
    config = json.load(f)

config['token'] = access_token

with open(config_path, 'w') as f:
    json.dump(config, f, indent=4)

print("Updated agent/config.json with a new 1-year token!")
