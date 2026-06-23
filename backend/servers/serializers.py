from rest_framework import serializers
from .models import Server, AlertThreshold, UptimeCheck

class AlertThresholdSerializer(serializers.ModelSerializer):
    class Meta:
        model = AlertThreshold
        fields = '__all__'

class UptimeCheckSerializer(serializers.ModelSerializer):
    class Meta:
        model = UptimeCheck
        fields = '__all__'

class ServerSerializer(serializers.ModelSerializer):
    threshold = AlertThresholdSerializer(read_only=True)
    uptime_checks = UptimeCheckSerializer(many=True, read_only=True)

    class Meta:
        model = Server
        fields = '__all__'
