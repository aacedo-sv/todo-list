import express from 'express';
import cors from 'cors';
import db from "./database.js";
const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

app.get("/api/saludo", (req, res) => {
    res.json({ mensaje: "Hola desde el servidor" });
});

app.get("/api/curso", (req, res) => {
    res.json({ "curso": "1º DAW", "alumnos": 18 });
});

/*let tareas = [
    { id: 1, titulo: "Aprender Express", completada: false }
];
let siguienteId = 2;*/

// SQLite guarda los booleanos como 0 y 1.
// Esta función los convierte de nuevo a true/false antes de responder al cliente.
function convertirTarea(fila) {
    return { ...fila, completada: Boolean(fila.completada) };
}

// READ: obtener todas las tareas
app.get("/api/tareas", async (req, res) => {
    try {
        // En SQL esto equivale a: SELECT * FROM tareas;
        const tareas = await db("tareas").select("*");
        res.json(tareas);
    } catch (error) {
        res.status(500).json({ error: "No se pudieron consultar las tareas" });
    }
});

// READ: obtener una tarea por ID
// Equivalente en SQL: SELECT * FROM tareas WHERE id = ?;
app.get("/api/tareas/:id", async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
        return res.status(400).json({ error: "El ID debe ser un número entero" });
    }
    try {
        // .first() devuelve la primera fila como objeto, o undefined si no existe
        const fila = await db("tareas").where("id", id).first();
        if (!fila) {
            return res.status(404).json({ error: "No encontrada" });
        }
        res.json(convertirTarea(fila));
    } catch (error) {
        res.status(500).json({ error: "No se pudo consultar la tarea" });
    }
});

// CREATE: crear una tarea
// Equivalente en SQL: INSERT INTO tareas (titulo, completada) VALUES ('...', false);
app.post("/api/tareas", async (req, res) => {
    const titulo = req.body.titulo;
    if (typeof titulo !== "string" || !titulo.trim()) {
        return res.status(400).json({ error: "El título es obligatorio" });
    }

    try {
        // 1. Insertamos en la base de datos y extraemos el ID generado
        const [id] = await db("tareas").insert({
            titulo: titulo.trim(),
            completada: false
        });

        // 2. Devolvemos el estado 201 y el objeto completo creado
        res.status(201).json({
            id: id,
            titulo: titulo.trim(),
            completada: false
        });
    } catch (error) {
        res.status(500).json({ error: "Error al guardar la tarea" });
    }
});

// DELETE: eliminar una tarea
// Equivalente en SQL: DELETE FROM tareas WHERE id = ?;
app.delete("/api/tareas/:id", async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
        return res.status(400).json({ error: "El ID debe ser un número entero" });
    }
    try {
        // .del() devuelve el número de filas eliminadas: 0 significa que no existía
        const eliminadas = await db("tareas").where("id", id).del();
        if (eliminadas === 0) {
            return res.status(404).json({ error: "No encontrada" });
        }
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ error: "No se pudo eliminar la tarea" });
    }
});

// UPDATE: actualizar el título, el estado o ambos
// Equivalente en SQL: UPDATE tareas SET titulo = ?, completada = ? WHERE id = ?;
async function actualizarTarea(req, res) {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
        return res.status(400).json({ error: "El ID debe ser un número entero" });
    }

    const { titulo, completada } = req.body ?? {};
    if (titulo === undefined && completada === undefined) {
        return res.status(400).json({ error: "Debes enviar titulo o completada" });
    }
    if (titulo !== undefined && (typeof titulo !== "string" || !titulo.trim())) {
        return res.status(400).json({ error: "El título debe ser un texto no vacío" });
    }
    if (completada !== undefined && typeof completada !== "boolean") {
        return res.status(400).json({ error: "completada debe ser un valor booleano" });
    }

    // Construimos el objeto solo con los campos que han llegado
    const cambios = {};
    if (titulo !== undefined) cambios.titulo = titulo.trim();
    if (completada !== undefined) cambios.completada = completada;

    try {
        // .update() devuelve el número de filas modificadas (0 si el id no existe)
        const actualizadas = await db("tareas").where("id", id).update(cambios);
        if (actualizadas === 0) {
            return res.status(404).json({ error: "No encontrada" });
        }

        // update() NO devuelve la fila actualizada, así que la consultamos para responder
        const fila = await db("tareas").where("id", id).first();
        res.json(convertirTarea(fila));
    } catch (error) {
        res.status(500).json({ error: "No se pudo actualizar la tarea" });
    }
}

app.put("/api/tareas/:id", actualizarTarea);
app.patch("/api/tareas/:id", actualizarTarea);

app.listen(3000, () => {
    console.log("Servidor en http://localhost:3000");
});