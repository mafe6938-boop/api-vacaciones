// routes/dias.js
// Endpoints: Consultar días disponibles / Actualizar días (una vez autorizadas)

const express = require("express");
const router = express.Router();
const pool = require("../db");

// GET /dias/:email
// Consultar días disponibles de un empleado por su email
router.get("/:email", async (req, res) => {
  const { email } = req.params;

  try {
    const result = await pool.query(
      "SELECT * FROM dias_libres WHERE email = $1",
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        ok: false,
        message: "No se encontró un empleado con ese email",
      });
    }

    return res.json({
      ok: true,
      empleado: result.rows[0],
    });
  } catch (error) {
    console.error("Error al consultar días disponibles:", error);
    return res.status(500).json({
      ok: false,
      message: "Error interno del servidor",
    });
  }
});

// PUT /dias/actualizar
// Actualizar (restar) los días de vacaciones una vez que RH aprobó la solicitud
// body esperado: { "email": "correo@ejemplo.com", "daysRequested": 7 }
router.put("/actualizar", async (req, res) => {
  const { email, daysRequested } = req.body;

  if (!email || daysRequested === undefined) {
    return res.status(400).json({
      ok: false,
      message: "Faltan campos requeridos: email, daysRequested",
    });
  }

  try {
    const actual = await pool.query(
      "SELECT * FROM dias_libres WHERE email = $1",
      [email]
    );

    if (actual.rows.length === 0) {
      return res.status(404).json({
        ok: false,
        message: "No se encontró un empleado con ese email",
      });
    }

    const empleado = actual.rows[0];
    const nuevosDias = Number(empleado.vacation_days) - Number(daysRequested);

    if (nuevosDias < 0) {
      return res.status(400).json({
        ok: false,
        message: "No tiene suficientes días de vacaciones disponibles",
        vacation_days: empleado.vacation_days,
      });
    }

    const result = await pool.query(
      `UPDATE dias_libres
       SET vacation_days = $1
       WHERE email = $2
       RETURNING *`,
      [nuevosDias, email]
    );

    return res.json({
      ok: true,
      message: "Días de vacaciones actualizados correctamente",
      empleado: result.rows[0],
    });
  } catch (error) {
    console.error("Error al actualizar días de vacaciones:", error);
    return res.status(500).json({
      ok: false,
      message: "Error interno del servidor",
    });
  }
});

module.exports = router;
