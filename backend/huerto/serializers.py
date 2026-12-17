
from rest_framework import serializers
from .models import *
from django.contrib.auth.hashers import make_password


class UsuariosSerializer(serializers.ModelSerializer):
    class Meta:
        model = Usuarios
        fields = [
            "id_usuarios",
            "username",
            "email",
            "password",
            "rol",
            "fecha_registro"
        ]
        extra_kwargs = {
            "password": {"write_only": True}
        }

    def create(self, validated_data):
        validated_data["password"] = make_password(
            validated_data["password"]
        )
        return super().create(validated_data)


class RegistrosRiegoSerializer(serializers.ModelSerializer):
    class Meta:
        model = RegistrosRiego
        fields = "__all__"


class CultivoSerializers(serializers.ModelSerializer):
    registroriego_set = RegistrosRiegoSerializer(
        many=True,
        read_only=True
    )

    class Meta:
        model = Cultivos
        fields = "__all__"


class cosechasSerializer(serializers.ModelSerializer):
    class Meta:
        model = Cosechas
        fields = "__all__"


class gastoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Gasto
        fields = "__all__"
