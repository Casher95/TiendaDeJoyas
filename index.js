const express = require('express');
const cors = require('cors');
const { obtenerJoyas, prepararHATEOAS, obtenerJoyasFiltradas } = require('./consultas');

const app = express();
app.use(cors());
app.use(express.json());

// Requerimiento 3: Middleware para reporte de actividad
app.use((req, res, next) => {
    const fecha = new Date().toISOString();
    console.log(`[${fecha}] Consulta realizada a la ruta: ${req.url}`);
    next();
});

// Requerimiento 1: GET /joyas
app.get("/joyas", async (req, res) => {
    try {
        const queryStrings = req.query;
        const joyas = await obtenerJoyas(queryStrings);
        const hateoas = prepararHATEOAS(joyas);
        res.json(hateoas);
    } catch (error) {
        res.status(500).send({ error: error.message });
    }
});

// Requerimiento 2: GET /joyas/filtros
app.get("/joyas/filtros", async (req, res) => {
    try {
        const queryStrings = req.query;
        const joyas = await obtenerJoyasFiltradas(queryStrings);
        res.json(joyas);
    } catch (error) {
        res.status(500).send({ error: error.message });
    }
});

app.listen(3000, () => console.log("Servidor Joyería encendido en el puerto 3000"));