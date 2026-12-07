// routes/empleados.js
// Endpoint: Agregar empleados -> inserta un registro en la tabla dias_libres

const express = require("express");
const router = express.Router();
const pool = require("../db");

// POST /empleados
// body esperado: { "email": "correo@ejemplo.com", "vacation_days": 7, "sick_days": 5 }
router.post("/", async (req, res) => {
  const { email, vacation_days, sick_days } = req.body;

  // Validación básica
  if (!email || vacation_days === undefined || sick_days === undefined) {
    return res.status(400).json({
      ok: false,
      message: "Faltan campos requeridos: email, vacation_days, sick_days",
    });
  }

  try {
    // Evitamos duplicar el mismo email
    const existe = await pool.query(
      "SELECT id FROM dias_libres WHERE email = $1",
      [email]
    );

    if (existe.rows.length > 0) {
      return res.status(409).json({
        ok: false,
        message: "Ya existe un empleado registrado con ese email",
      });
    }

    const result = await pool.query(
      `INSERT INTO dias_libres (email, vacation_days, sick_days)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [email, vacation_days, sick_days]
    );

    return res.status(201).json({
      ok: true,
      message: "Empleado agregado correctamente",
      empleado: result.rows[0],
    });
  } catch (error) {
    console.error("Error al agregar empleado:", error);
    return res.status(500).json({
      ok: false,
      message: "Error interno del servidor",
    });
  }
});

module.exports = router;
