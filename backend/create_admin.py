import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from django.contrib.auth import get_user_model
User = get_user_model()

if not User.objects.filter(email='admin@test.com').exists():
    User.objects.create_user(username='admin', email='admin@test.com', password='password123', role='Admin', is_superuser=True, is_staff=True)
    print("Admin created: admin@test.com / password123")
else:
    user = User.objects.get(email='admin@test.com')
    user.set_password('password123')
    user.is_superuser = True
    user.is_staff = True
    user.save()
    print("Admin updated: admin@test.com / password123")
