const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors());

// Conecta y crea el archivo de base de datos
const db = new sqlite3.Database("./pedidos.db", (err) => {
  if (err) return console.error(err.message);
  console.log("Conectado a la base de datos local de KB HUATES.");
});

// Estructura de la tabla
db.run(`CREATE TABLE IF NOT EXISTS pedidos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    detalle TEXT,
    total REAL,
    ubicacion TEXT,
    fecha DATETIME DEFAULT (datetime('now','localtime'))
)`);

// RUTA: Guardar nuevo pedido (Desde index.html)
app.post("/guardar-pedido", (req, res) => {
  const { detalle, total, ubicacion } = req.body;
  const sql = `INSERT INTO pedidos (detalle, total, ubicacion) VALUES (?, ?, ?)`;
  db.run(sql, [detalle, total, ubicacion], function (err) {
    if (err) return res.status(500).send(err.message);
    res.status(200).send({ id: this.lastID });
  });
});

// RUTA: Ver todos los pedidos (Desde admin.html)
app.get("/api/pedidos", (req, res) => {
  db.all(`SELECT * FROM pedidos ORDER BY fecha DESC`, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// RUTA: Borrar un pedido (Desde admin.html)
app.delete("/api/pedidos/:id", (req, res) => {
  const { id } = req.params;
  db.run(`DELETE FROM pedidos WHERE id = ?`, id, function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Eliminado correctamente" });
  });
});

app.listen(3000, () =>
  console.log("🚀 Servidor KB HUATES corriendo en http://localhost:3000"),
);
