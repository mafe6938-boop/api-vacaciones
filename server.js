// server.js
// Punto de entrada de la API

const express = require("express");
require("dotenv").config();

const empleadosRoutes = require("./routes/empleados");
const diasRoutes = require("./routes/dias");

const app = express();
app.use(express.json());

// Dashboard (front) para agregar empleados
app.use(express.static("public"));

// Rutas
app.use("/empleados", empleadosRoutes);
app.use("/dias", diasRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
