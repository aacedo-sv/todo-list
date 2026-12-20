import knex from 'knex';

const db = knex({
    client: "sqlite3",
    connection: {
        filename: "./tareas.db" // Archivo donde se guardarán los datos
    },
    useNullAsDefault: true
});

export default db;