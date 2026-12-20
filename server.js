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

let tareas = [
    { id: 1, titulo: "Aprender Express", completada: false }
];
let siguienteId = 2;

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
app.get("/api/tareas/:id", (req, res) => {
    const id = Number(req.params.id);
    const tarea = tareas.find(t => t.id === id);

    if (!tarea) {
        return res.status(404).json({ error: "No encontrada" });
    }

    res.json(tarea);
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
app.delete("/api/tareas/:id", (req, res) => {
    const id = Number(req.params.id);
    const existe = tareas.find(t => t.id === id);

    if (!existe) {
        return res.status(404).json({ error: "No encontrada" });
    }

    tareas = tareas.filter(t => t.id !== id);
    res.status(204).send();
});

// UPDATE: actualizar el título, el estado o ambos
app.put("/api/tareas/:id", (req, res) => {
    const id = Number(req.params.id);
    const existe = tareas.find(t => t.id === id);

    if (!existe) {
        return res.status(404).json({ error: "No encontrada" });
    }

    const { titulo, completada } = req.body ?? {};

    if (titulo === undefined && completada === undefined) {
        return res.status(400).json({
            error: "Debes enviar titulo o completada"
        });
    }

    if (titulo !== undefined &&
        (typeof titulo !== "string" || !titulo.trim())) {
        return res.status(400).json({
            error: "El título debe ser un texto no vacío"
        });
    }

    if (completada !== undefined && typeof completada !== "boolean") {
        return res.status(400).json({
            error: "completada debe ser un valor booleano"
        });
    }

    const tareaActualizada = { ...existe };

    if (titulo !== undefined) {
        tareaActualizada.titulo = titulo.trim();
    }

    if (completada !== undefined) {
        tareaActualizada.completada = completada;
    }

    tareas = tareas.map(t =>
        t.id === id ? tareaActualizada : t
    );

    res.json(tareaActualizada);
});

// UPDATE con PATCH: actualizar el título, el estado o ambos
app.patch("/api/tareas/:id", (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id)) {
        return res.status(400).json({ error: "El ID debe ser un número entero" });
    }

    const existe = tareas.find(t => t.id === id);

    if (!existe) {
        return res.status(404).json({ error: "No encontrada" });
    }

    const { titulo, completada } = req.body ?? {};

    if (titulo === undefined && completada === undefined) {
        return res.status(400).json({
            error: "Debes enviar titulo o completada"
        });
    }

    if (titulo !== undefined &&
        (typeof titulo !== "string" || !titulo.trim())) {
        return res.status(400).json({
            error: "El título debe ser un texto no vacío"
        });
    }

    if (completada !== undefined && typeof completada !== "boolean") {
        return res.status(400).json({
            error: "completada debe ser un valor booleano"
        });
    }

    const tareaActualizada = { ...existe };

    if (titulo !== undefined) {
        tareaActualizada.titulo = titulo.trim();
    }

    if (completada !== undefined) {
        tareaActualizada.completada = completada;
    }

    tareas = tareas.map(t =>
        t.id === id ? tareaActualizada : t
    );

    res.json(tareaActualizada);
});

app.listen(3000, () => {
    console.log("Servidor en http://localhost:3000");
});