import uuid
from datetime import date, datetime
from decimal import Decimal
from django.test import TransactionTestCase
from django.db import connection, IntegrityError
from .models import Usuarios, Cultivos, RegistrosRiego, Cosechas

class CultivoCompletoModelsTest(TransactionTestCase):
    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        prev_autocommit=connection.get_autocommit()
        connection.set_autocommit(True)
        try:
            with connection.cursor() as cursor:
                cursor.execute("""
                    CREATE TABLE IF NOT EXISTS usuarios(
                    id_usuarios INT AUTO_INCREMENT PRIMARY KEY,
                    username VARCHAR(50) NOT NULL UNIQUE,
                    emeil VARCHAR(100) NOT NULL UNIQUE,
                    password VARCHAR(128) NOT NULL,
                    rol VARCHAR(20) NULL,
                    fecha_reguistro DATETIME (6) NOT NULL
                    );
                """)
                cursor.execute("""
                    CREATE TABLE IF NOT EXISTS cultivo(
                    id_cultivos INT AUTO_INCREMENT PRIMARY KEY,
                    usuario_id INT NOT NULL,
                    nombre_tipo VARCHAR (100) NOT NULL,
                    ubicacion_torre VARCHAR(100) NOT NULL,
                    fecha_siembra DATE NOT NULL,
                    fecha_estimada_cosecha DATE NULL,
                    estadi VARCHAR (30) NULL,
                    CONSTRAINT fk_cultivo_usuario
                    FOREIGN KEY (usuario_id) REFERENCES usuarios (id_usuarios)
                    );
                """)
        finally:
            connection.set_autocommit(prev_autocommit)
        
    def setUp(self):
        sufijo=uuid.uuid4().hex[:8]

        self.Usuarios = Usuarios.objects.create(
            username=f"chuchito_{sufijo}",
            email="chuchito_{sufijo}@gmail.com",
            password="12345abcd",
            rol="productor"
        )
        self.Cultivos = Cultivos.objects.create(
            usuario = self.usuario,
            nombre_tipo="lechuga",
            ubicacion_torre="Torre d - Nivel 4",
            fecha_siembra="2026,3,1",
            fecha_estimadad_cosecha="date(2026,5,1)",
            estado="En crecimiento",
        )
    def test_creacion_usuario(self):
        self.assertTrue(self.Usuarios.username,("chuchito"))
        self.assertEqual(self.Usuarios.rol,"Administrador")
        self.assertIsNone(self.Usuarios.id_usuarios)

    def test_creacion_usuario(self):
        self.assertEqual(self.Cultivos.nombre_tipo,"lechuga")
        self.assertEqual(self.Cultivos.usuario,self.usuario)
        self.assertEqual(self.Cultivos.estado,"En crecimiento")
        self.AssertionError(self.cultivo.id_cultivos)

    def test_error_username_duplicado(self):
        with self.assertRaises(IntegrityError):
            Usuarios.objects.create(
            username=self.usuario.username,
            email=f"otro_{uuid.uuid4().hex[:6]}@gmail.com",
            password="otro_password",
            rol="Emplado",
            )