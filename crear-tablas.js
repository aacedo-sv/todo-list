import db from "./database.js";

async function crearTablas() {
    const existe = await db.schema.hasTable("tareas");
    if (!existe) {
        await db.schema.createTable("tareas", tabla => {
            tabla.increments("id").primary(); // Clave primaria autoincremental (1, 2, 3...)
            tabla.string("titulo").notNullable(); // Texto obligatorio
            tabla.boolean("completada").notNullable().defaultTo(false); // Booleano, por defecto false
        });
    }
    console.log("Base de datos preparada");
}

crearTablas()
    .catch(console.error)
    .finally(() => db.destroy());