import { useState, useEffect } from "react";

function App() {
  // --- ESTADOS DE LA MEMORIA ---
  const [libros, setLibros] = useState([]); // Lista original de libros
  const [mostrarModal, setMostrarModal] = useState(false); // Para el formulario
  const [nuevoLibro, setNuevoLibro] = useState({
    titulo: "",
    autor: "",
    estado: "Por leer",
  });
  const [esModoOscuro, setEsModoOscuro] = useState(false); // Interruptor de tema
  const [filtro, setFiltro] = useState("Todos"); // Filtro de estado
  const [busqueda, setBusqueda] = useState(""); // Texto de búsqueda

  // --- CONFIGURACIÓN DE COLORES (Contraste mejorado) ---
  const colores = {
    fondo: esModoOscuro ? "#121212" : "#f4f4f9",
    texto: esModoOscuro ? "#e0e0e0" : "#333333",
    tarjeta: esModoOscuro ? "#1e1e1e" : "#ffffff",
    borde: esModoOscuro ? "#444" : "#ddd",
    titulo: esModoOscuro ? "#ffffff" : "#000000",
    acento: "#007BFF",
  };

  // --- LÓGICA DE DATOS ---
  const cargarLibros = () => {
    fetch("http://localhost:8000/api/libros")
      .then((res) => res.json())
      .then((datos) => setLibros(datos))
      .catch((err) => console.error("Error al cargar:", err));
  };

  useEffect(() => {
    cargarLibros();
  }, []);

  // FILTRADO INTELIGENTE: Combina estado y búsqueda
  const librosFiltrados = libros.filter((libro) => {
    const coincideFiltro = filtro === "Todos" || libro.estado === filtro;
    const coincideBusqueda =
      libro.titulo.toLowerCase().includes(busqueda.toLowerCase()) ||
      libro.autor.toLowerCase().includes(busqueda.toLowerCase());
    return coincideFiltro && coincideBusqueda;
  });

  const guardarLibro = async (e) => {
    e.preventDefault();
    const res = await fetch("http://localhost:8000/api/libros/nuevo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(nuevoLibro),
    });
    if (res.ok) {
      alert("¡Guardado!");
      setMostrarModal(false);
      cargarLibros();
    } else {
      alert("Error: El libro ya existe.");
    }
  };

  const eliminarLibro = async (id) => {
    if (window.confirm("¿Seguro que quieres eliminarlo?")) {
      await fetch(`http://localhost:8000/api/libros/${id}`, {
        method: "DELETE",
      });
      cargarLibros();
    }
  };

  return (
    <div
      style={{
        padding: "20px",
        fontFamily: "sans-serif",
        maxWidth: "800px",
        margin: "0 auto",
        backgroundColor: colores.fondo,
        color: colores.texto,
        minHeight: "100vh",
      }}
    >
      {/* CABECERA CON MODO OSCURO */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "20px",
        }}
      >
        <h1 style={{ color: colores.titulo }}>Mi Biblioteca 📚</h1>
        <button
          onClick={() => setEsModoOscuro(!esModoOscuro)}
          style={{ cursor: "pointer" }}
        >
          {esModoOscuro ? "☀️ Modo Claro" : "🌙 Modo Oscuro"}
        </button>
      </div>

      {/* BARRA DE BÚSQUEDA */}
      <input
        type="text"
        placeholder="🔍 Buscar título o autor..."
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
        style={{
          width: "100%",
          padding: "12px",
          marginBottom: "20px",
          borderRadius: "5px",
          border: `1px solid ${colores.borde}`,
          backgroundColor: colores.tarjeta,
          color: colores.texto,
          boxSizing: "border-box",
        }}
      />

      {/* FILTROS POR ESTADO */}
      <div
        style={{
          display: "flex",
          gap: "10px",
          marginBottom: "20px",
          justifyContent: "center",
        }}
      >
        {["Todos", "Por leer", "Leyendo", "Leído"].map((opcion) => (
          <button
            key={opcion}
            onClick={() => setFiltro(opcion)}
            style={{
              padding: "8px 16px",
              backgroundColor: filtro === opcion ? colores.acento : "#ccc",
              color: "white",
              border: "none",
              borderRadius: "20px",
              cursor: "pointer",
            }}
          >
            {opcion}
          </button>
        ))}
      </div>

      <button
        onClick={() => setMostrarModal(true)}
        style={{
          width: "100%",
          padding: "10px",
          marginBottom: "20px",
          backgroundColor: colores.acento,
          color: "white",
          border: "none",
          borderRadius: "5px",
          cursor: "pointer",
        }}
      >
        + Agregar Libro
      </button>

      {/* TARJETAS DE LIBROS */}
      <div style={{ display: "grid", gap: "15px" }}>
        {librosFiltrados.map((libro) => (
          <div
            key={libro.id_libro}
            style={{
              border: `1px solid ${colores.borde}`,
              padding: "15px",
              borderRadius: "8px",
              backgroundColor: colores.tarjeta,
            }}
          >
            <h2 style={{ color: colores.titulo, margin: "0 0 10px 0" }}>
              {libro.titulo}
            </h2>
            <p>
              <strong>Autor:</strong> {libro.autor}
            </p>
            <p>
              <strong>Estado:</strong> {libro.estado}
            </p>
            <button
              onClick={() => eliminarLibro(libro.id_libro)}
              style={{
                backgroundColor: "#d85461",
                color: "white",
                border: "none",
                padding: "8px 12px",
                borderRadius: "4px",
                cursor: "pointer",
              }}
            >
              🗑️ Eliminar
            </button>
          </div>
        ))}
      </div>

      {/* MODAL (Ventana emergente) */}
      {mostrarModal && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0,0,0,0.5)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <div
            style={{
              backgroundColor: colores.tarjeta,
              padding: "30px",
              borderRadius: "10px",
              width: "400px",
            }}
          >
            <h2 style={{ color: colores.titulo }}>Registrar Libro</h2>
            <form
              onSubmit={guardarLibro}
              style={{ display: "flex", flexDirection: "column", gap: "10px" }}
            >
              <input
                placeholder="Título"
                onChange={(e) =>
                  setNuevoLibro({ ...nuevoLibro, titulo: e.target.value })
                }
                required
              />
              <input
                placeholder="Autor"
                onChange={(e) =>
                  setNuevoLibro({ ...nuevoLibro, autor: e.target.value })
                }
                required
              />
              <select
                onChange={(e) =>
                  setNuevoLibro({ ...nuevoLibro, estado: e.target.value })
                }
              >
                <option value="Por leer">Por leer</option>
                <option value="Leyendo">Leyendo</option>
                <option value="Leído">Leído</option>
              </select>
              <button
                type="submit"
                style={{ backgroundColor: "#28A745", color: "white" }}
              >
                Guardar
              </button>
              <button type="button" onClick={() => setMostrarModal(false)}>
                Cancelar
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
