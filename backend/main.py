
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware # IMPORTACIÓN NUEVA
from pydantic import BaseModel
import mysql.connector
from conexion import obtener_conexion

app = FastAPI()

# NUEVO BLOQUE: Damos permiso a React para entrar a la cocina
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)




from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import mysql.connector
from conexion import obtener_conexion

app = FastAPI()

#Definimos la estructura de los datos que esperamos recibir (nuestro formulario)
class Libro(BaseModel):
    titulo: str
    autor: str
    estado: str = "Por leer"

@app.get("/")
def leer_raiz():
    return {"mensaje": "¡Hola! El backend de gestión-libros está funcionando a la perfección."}

# 2. Creamos la ruta para agregar un nuevo libro
@app.post("/api/libros/nuevo")
def agregar_libro(libro: Libro):
    conexion = obtener_conexion()
    
    if conexion is None:
        raise HTTPException(status_code=500, detail="Error al conectar con la base de datos.")
    
    try:
        cursor = conexion.cursor()
        
        # Preparamos la instrucción SQL para insertar los datos
        sql = "INSERT INTO Libros (titulo, autor, estado) VALUES (%s, %s, %s)"
        valores = (libro.titulo, libro.autor, libro.estado)
        
        # Ejecutamos la instrucción y guardamos los cambios
        cursor.execute(sql, valores)
        conexion.commit() 
        
        return {"mensaje": f"¡Éxito! El libro '{libro.titulo}' se guardó en tu biblioteca."}
        
    except mysql.connector.IntegrityError:
        # Aquí es donde actúa nuestra regla UNIQUE KEY antiduplicados
        raise HTTPException(status_code=400, detail="¡Alerta! Este libro ya existe en tu biblioteca.")
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
        
    finally:
        # Siempre debemos cerrar la puerta de la cocina al salir
        if conexion.is_connected():
            cursor.close()
            conexion.close()


# 3. Creamos la ruta para obtener y leer todos los libros de la biblioteca
@app.get("/api/libros")
def obtener_libros():
    conexion = obtener_conexion()
    
    if conexion is None:
        raise HTTPException(status_code=500, detail="Error al conectar con la base de datos.")
    
    try:
        # El dictionary=True hace que los datos salgan ordenados con sus nombres (id, titulo, autor)
        cursor = conexion.cursor(dictionary=True)
        
        # Instrucción SQL para traer TODO (*) de la tabla Libros
        cursor.execute("SELECT * FROM Libros")
        libros = cursor.fetchall()
        
        return libros
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
        
    finally:
        # Siempre cerramos la conexión al terminar
        if conexion.is_connected():
            cursor.close()
            conexion.close()


# NUEVO BLOQUE: Damos permiso a React para entrar a la cocina (Actualizado)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 4. Creamos la ruta para eliminar un libro
@app.delete("/api/libros/{id_libro}")
def eliminar_libro(id_libro: int):
    conexion = obtener_conexion()
    
    if conexion is None:
        raise HTTPException(status_code=500, detail="Error al conectar con la base de datos.")
    
    try:
        cursor = conexion.cursor()
        
        # Instrucción SQL para borrar el libro específico
        sql = "DELETE FROM Libros WHERE id_libro = %s"
        cursor.execute(sql, (id_libro,))
        conexion.commit() 
        
        return {"mensaje": "¡Libro eliminado con éxito!"}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
        
    finally:
        # Siempre cerramos la puerta de la cocina al salir
        if conexion.is_connected():
            cursor.close()
            conexion.close()