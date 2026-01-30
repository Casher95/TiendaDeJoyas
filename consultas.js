const { Pool } = require('pg');
const format = require('pg-format');
require('dotenv').config();

const pool = new Pool({
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_DATABASE,
    allowExitOnIdle: true
});

// Requerimiento 1: GET /joyas con HATEOAS, Paginación y Ordenamiento
const obtenerJoyas = async ({ limits = 10, page = 1, order_by = 'id_ASC' }) => {
    const [campo, direccion] = order_by.split('_');
    const offset = (page - 1) * limits;
    
    // pg-format se usa para el order_by (que no admite parámetros $1)
    const query = format('SELECT * FROM inventario ORDER BY %I %s LIMIT %L OFFSET %L', 
        campo, direccion, limits, offset);
    
    const { rows: joyas } = await pool.query(query);
    return joyas;
};

// Función para transformar a estructura HATEOAS (Requerimiento 1.a)
const prepararHATEOAS = (joyas) => {
    const results = joyas.map((j) => ({
        name: j.nombre,
        href: `/joyas/joya/${j.id}`,
    }));
    const totalJoyas = joyas.length;
    const stockTotal = joyas.reduce((acc, cur) => acc + cur.stock, 0);
    return {
        totalJoyas,
        stockTotal,
        results
    };
};

// Requerimiento 2: GET /joyas/filtros con parámetros
const obtenerJoyasFiltradas = async ({ precio_max, precio_min, categoria, metal }) => {
    let filtros = [];
    let valores = [];

    if (precio_max) {
        valores.push(precio_max);
        filtros.push(`precio <= $${valores.length}`);
    }
    if (precio_min) {
        valores.push(precio_min);
        filtros.push(`precio >= $${valores.length}`);
    }
    if (categoria) {
        valores.push(categoria);
        filtros.push(`categoria = $${valores.length}`);
    }
    if (metal) {
        valores.push(metal);
        filtros.push(`metal = $${valores.length}`);
    }

    let consulta = "SELECT * FROM inventario";
    if (filtros.length > 0) {
        consulta += ` WHERE ${filtros.join(" AND ")}`;
    }

    const { rows } = await pool.query(consulta, valores);
    return rows;
};

module.exports = { obtenerJoyas, prepararHATEOAS, obtenerJoyasFiltradas };