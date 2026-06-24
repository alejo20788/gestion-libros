import mysql.connector
from mysql.connector import Error

def obtener_conexion():
    try:
        # Aquí configuramos las llaves exactas para abrir tu base de datos
        conexion = mysql.connector.connect(
            host="localhost",
            user="root",
            password="admin8819", # Déjalo en blanco si presionaste Enter sin contraseña
            database="gestion_libros"
        )
        
        if conexion.is_connected():
            print("¡Conexión exitosa a la cocina (MySQL)!")
            return conexion

    except Error as e:
        print(f"Error al conectar con la base de datos: {e}")
        return None