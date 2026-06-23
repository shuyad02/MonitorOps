from rest_framework import serializers
from .models import Alert
from servers.serializers import ServerSerializer

class AlertSerializer(serializers.ModelSerializer):
    server_details = ServerSerializer(source='server', read_only=True)
    class Meta:
        model = Alert
        fields = '__all__'
