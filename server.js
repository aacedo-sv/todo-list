import express from 'express';
import cors from 'cors';
const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

app.get("/api/saludo", (req, res) => {
    res.json({ mensaje: "Hola desde el servidor" });
});

app.listen(3000, () => {
    console.log("Servidor en http://localhost:3000");
});